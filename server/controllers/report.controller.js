import ordermodel from "../models/order.model.js";
import productmodel from "../models/product.model.js";

// Bangladesh timezone: UTC +6
const BD_OFFSET = 6 * 60 * 60 * 1000;

// Get current Bangladesh calendar date
const getBangladeshDate = () => {
  const now = new Date(Date.now() + BD_OFFSET);

  return {
    year: now.getUTCFullYear(),
    month: now.getUTCMonth() + 1,
    day: now.getUTCDate(),
  };
};

// Convert Bangladesh date to UTC Date
const getBDDateUTC = (year, month, day) => {
  return new Date(
    Date.UTC(year, month - 1, day) - BD_OFFSET
  );
};

// Add days to a calendar date
const addCalendarDays = (year, month, day, amount) => {
  const date = new Date(
    Date.UTC(year, month - 1, day + amount)
  );

  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
};

// Validate YYYY-MM-DD
const isValidDateString = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() + 1 === month &&
    date.getUTCDate() === day
  );
};

// Get report date range
const getReportDateRange = (filter, startDate, endDate) => {
  // Custom date range
  if (startDate || endDate) {
    if (
      !startDate ||
      !endDate ||
      !isValidDateString(startDate) ||
      !isValidDateString(endDate)
    ) {
      throw new Error("Please provide valid start date and end date");
    }

    if (startDate > endDate) {
      throw new Error("Start date cannot be after end date");
    }

    const [sy, sm, sd] = startDate.split("-").map(Number);
    const [ey, em, ed] = endDate.split("-").map(Number);

    const nextEndDate = addCalendarDays(ey, em, ed, 1);

    return {
      $gte: getBDDateUTC(sy, sm, sd),
      $lt: getBDDateUTC(
        nextEndDate.year,
        nextEndDate.month,
        nextEndDate.day
      ),
    };
  }

  const today = getBangladeshDate();

  let start;
  let end;

  if (filter === "today") {
    start = today;
    end = addCalendarDays(
      today.year,
      today.month,
      today.day,
      1
    );
  } else if (filter === "week") {
    const currentDate = new Date(
      Date.UTC(today.year, today.month - 1, today.day)
    );

    const dayOfWeek = currentDate.getUTCDay();
    const daysFromMonday = (dayOfWeek + 6) % 7;

    start = addCalendarDays(
      today.year,
      today.month,
      today.day,
      -daysFromMonday
    );

    end = addCalendarDays(
      start.year,
      start.month,
      start.day,
      7
    );
  } else if (filter === "month") {
    start = {
      year: today.year,
      month: today.month,
      day: 1,
    };

    end =
      today.month === 12
        ? { year: today.year + 1, month: 1, day: 1 }
        : { year: today.year, month: today.month + 1, day: 1 };
  } else if (filter === "year") {
    start = {
      year: today.year,
      month: 1,
      day: 1,
    };

    end = {
      year: today.year + 1,
      month: 1,
      day: 1,
    };
  } else {
    throw new Error("Invalid sales filter");
  }

  return {
    $gte: getBDDateUTC(start.year, start.month, start.day),
    $lt: getBDDateUTC(end.year, end.month, end.day),
  };
};

// ========================================
// DELIVERED ECOMMERCE SALES REPORT
// ========================================


const buildSalesRows = (orders, dateField) => {
  const rows = [];

  for (const order of orders) {
    for (const product of order.products || []) {
      const quantity = Number(product.quantity || 0);
      const salePrice = Number(product.price || 0);
      const purchasePrice = Number(product.purchasePrice || 0);

      rows.push({
        _id: `${order._id}_${product._id}`,
        orderId:
          order.orderId ||
          order._id.toString().slice(-6).toUpperCase(),

        date: order[dateField],

        customerName: order.userId?.name || "",
        mobile: order.userId?.mobile || "",

        city: order.delivery_address?.city || "",
        address: order.delivery_address?.address_line || "",

        productName: product.productTitle || "",
        quantity,
        salePrice,
        purchasePrice,

        saleAmount: salePrice * quantity,
        purchaseAmount: purchasePrice * quantity,
        profit: (salePrice - purchasePrice) * quantity,
      });
    }
  }

  return rows;
};

// ========================================
// DELIVERED + RETURNED SALES REPORT
// ========================================

export const getDeliveredSalesList = async (request, response) => {
  try {
    const { filter = "today", startDate, endDate } = request.query;

    const dateRange = getReportDateRange(
      filter,
      startDate,
      endDate
    );

    // Delivered orders
    const deliveredOrders = await ordermodel
      .find({
        order_status: "delivered",
        deliveredAt: dateRange,
      })
      .populate("userId", "name mobile")
      .populate("delivery_address")
      .sort({ deliveredAt: -1 });

    // Returned orders
    const returnedOrders = await ordermodel
      .find({
        order_status: "return",
        returnedAt: dateRange,
      })
      .populate("userId", "name mobile")
      .populate("delivery_address")
      .sort({ returnedAt: -1 });

    const sales = buildSalesRows(deliveredOrders, "deliveredAt");
    const returnedSales = buildSalesRows(returnedOrders, "returnedAt");

    // Delivered totals
    const grossSales = sales.reduce(
      (total, item) => total + item.saleAmount,
      0
    );

    const grossProfit = sales.reduce(
      (total, item) => total + item.profit,
      0
    );

    // Returned totals
    const returnedAmount = returnedSales.reduce(
      (total, item) => total + item.saleAmount,
      0
    );

    const returnedProfit = returnedSales.reduce(
      (total, item) => total + item.profit,
      0
    );

    // Net totals
    const netSales = grossSales - returnedAmount;
    const netProfit = grossProfit - returnedProfit;

// ========================================
// DAILY SALES & PROFIT CHART DATA
// ========================================

const dailyMap = {};

// Create daily data from delivered orders
const addDailyData = (orders, dateField, isReturn = false) => {
  for (const order of orders) {
    if (!order[dateField]) continue;

    const dateKey = new Date(
      new Date(order[dateField]).getTime() + BD_OFFSET
    )
      .toISOString()
      .slice(0, 10);

    if (!dailyMap[dateKey]) {
      dailyMap[dateKey] = {
        date: dateKey,
        grossSales: 0,
        returnedSales: 0,
        grossProfit: 0,
        returnedProfit: 0,
      };
    }

    for (const product of order.products || []) {
      const quantity = Number(product.quantity || 0);
      const salePrice = Number(product.price || 0);
      const purchasePrice = Number(product.purchasePrice || 0);

      const saleAmount = salePrice * quantity;
      const profit = (salePrice - purchasePrice) * quantity;

      if (isReturn) {
        dailyMap[dateKey].returnedSales += saleAmount;
        dailyMap[dateKey].returnedProfit += profit;
      } else {
        dailyMap[dateKey].grossSales += saleAmount;
        dailyMap[dateKey].grossProfit += profit;
      }
    }
  }
};

addDailyData(deliveredOrders, "deliveredAt");
addDailyData(returnedOrders, "returnedAt");

// Fill dates with zero values too
const dailyReport = [];

const startDateBD = new Date(
  dateRange.$gte.getTime() + BD_OFFSET
);

const endDateBD = new Date(
  dateRange.$lt.getTime() + BD_OFFSET
);

const currentDate = new Date(
  Date.UTC(
    startDateBD.getUTCFullYear(),
    startDateBD.getUTCMonth(),
    startDateBD.getUTCDate()
  )
);

const lastDate = new Date(
  Date.UTC(
    endDateBD.getUTCFullYear(),
    endDateBD.getUTCMonth(),
    endDateBD.getUTCDate()
  )
);

while (currentDate < lastDate) {
  const dateKey = currentDate.toISOString().slice(0, 10);

  const item = dailyMap[dateKey] || {
    date: dateKey,
    grossSales: 0,
    returnedSales: 0,
    grossProfit: 0,
    returnedProfit: 0,
  };

  dailyReport.push({
    date: item.date,
    sales: item.grossSales - item.returnedSales,
    profit: item.grossProfit - item.returnedProfit,
    grossSales: item.grossSales,
    returnedSales: item.returnedSales,
    grossProfit: item.grossProfit,
    returnedProfit: item.returnedProfit,
  });

  currentDate.setUTCDate(currentDate.getUTCDate() + 1);
}

    return response.status(200).json({
      success: true,
      error: false,

      totalRecords: sales.length,
      data: sales,

      returnedRecords: returnedSales.length,
      returnedData: returnedSales,

      summary: {
        grossSales,
        returnedSales: returnedAmount,
        netSales,

        grossProfit,
        returnedProfit,
        netProfit,

        totalOrders: deliveredOrders.length,
        returnedOrders: returnedOrders.length,
      },
    });
  } catch (error) {
    console.error("Delivered Sales Report Error:", error);

    return response.status(400).json({
      success: false,
      error: true,
      message: error.message || "Failed to load sales report",
      data: [],
      returnedData: [],
    });
  }
};
// ========================================
// DASHBOARD REPORT
// ========================================

export const getDashboardReport = async (request, response) => {
  try {
    const { filter = "today", startDate, endDate } = request.query;

    const dateRange = getReportDateRange(filter, startDate, endDate);

    // Delivered orders
    const deliveredOrders = await ordermodel.find({
      order_status: "delivered",
      deliveredAt: dateRange,
    });

    // Returned orders
    const returnedOrders = await ordermodel.find({
      order_status: "return",
      returnedAt: dateRange,
    });

    let grossSales = 0;
    let grossProfit = 0;
    let returnedAmount = 0;
    let returnedProfit = 0;

    const productSales = {};

    const calculateOrder = (orders, isReturn = false) => {
      for (const order of orders) {
        for (const product of order.products || []) {
          const quantity = Number(product.quantity || 0);
          const salePrice = Number(product.price || 0);
          const purchasePrice = Number(product.purchasePrice || 0);

          const saleAmount = salePrice * quantity;
          const profit = (salePrice - purchasePrice) * quantity;

          if (isReturn) {
            returnedAmount += saleAmount;
            returnedProfit += profit;
          } else {
            grossSales += saleAmount;
            grossProfit += profit;

            const name = product.productTitle || "Unknown Product";

            if (!productSales[name]) {
              productSales[name] = {
                name,
                quantity: 0,
                sales: 0,
                profit: 0,
              };
            }

            productSales[name].quantity += quantity;
            productSales[name].sales += saleAmount;
            productSales[name].profit += profit;
          }
        }
      }
    };

    calculateOrder(deliveredOrders);
    calculateOrder(returnedOrders, true);

    const netSales = grossSales - returnedAmount;
    const netProfit = grossProfit - returnedProfit;

    // Top 5 products
    const topProducts = Object.values(productSales)
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);

    // Low stock products (stock <= 5)
    const products = await productmodel.find()
      .select("name countInStock variants");

    const lowStock = [];

    for (const product of products) {
      if (product.variants?.length > 0) {
        for (const variant of product.variants) {
          if (Number(variant.stock || 0) <= 5) {
            const variantName =
              variant.attributes?.map((item) => item.value).join(" / ") ||
              variant.colorName ||
              variant.value ||
              "Variant";

            lowStock.push({
              _id: `${product._id}_${variant._id}`,
              name: `${product.name} - ${variantName}`,
              countInStock: Number(variant.stock || 0),
            });
          }
        }
      } else if (Number(product.countInStock || 0) <= 5) {
        lowStock.push({
          _id: product._id,
          name: product.name,
          countInStock: Number(product.countInStock || 0),
        });
      }
    }

    // ========================================
    // DAILY SALES & PROFIT CHART
    // ========================================

    const dailyMap = {};

    const addDailyData = (orders, dateField, isReturn = false) => {
      for (const order of orders) {
        if (!order[dateField]) continue;

        const dateKey = new Date(
          new Date(order[dateField]).getTime() + BD_OFFSET
        ).toISOString().slice(0, 10);

        if (!dailyMap[dateKey]) {
          dailyMap[dateKey] = {
            date: dateKey,
            grossSales: 0,
            returnedSales: 0,
            grossProfit: 0,
            returnedProfit: 0,
          };
        }

        for (const product of order.products || []) {
          const quantity = Number(product.quantity || 0);
          const salePrice = Number(product.price || 0);
          const purchasePrice = Number(product.purchasePrice || 0);

          const saleAmount = salePrice * quantity;
          const profit = (salePrice - purchasePrice) * quantity;

          if (isReturn) {
            dailyMap[dateKey].returnedSales += saleAmount;
            dailyMap[dateKey].returnedProfit += profit;
          } else {
            dailyMap[dateKey].grossSales += saleAmount;
            dailyMap[dateKey].grossProfit += profit;
          }
        }
      }
    };

    addDailyData(deliveredOrders, "deliveredAt");
    addDailyData(returnedOrders, "returnedAt", true);

    const dailyReport = [];

    const startDateBD = new Date(
      dateRange.$gte.getTime() + BD_OFFSET
    );

    const endDateBD = new Date(
      dateRange.$lt.getTime() + BD_OFFSET
    );

    const currentDate = new Date(Date.UTC(
      startDateBD.getUTCFullYear(),
      startDateBD.getUTCMonth(),
      startDateBD.getUTCDate()
    ));

    const lastDate = new Date(Date.UTC(
      endDateBD.getUTCFullYear(),
      endDateBD.getUTCMonth(),
      endDateBD.getUTCDate()
    ));

    while (currentDate < lastDate) {
      const dateKey = currentDate.toISOString().slice(0, 10);

      const item = dailyMap[dateKey] || {
        grossSales: 0,
        returnedSales: 0,
        grossProfit: 0,
        returnedProfit: 0,
      };

      dailyReport.push({
        date: dateKey,
        sales: item.grossSales - item.returnedSales,
        profit: item.grossProfit - item.returnedProfit,
        grossSales: item.grossSales,
        returnedSales: item.returnedSales,
        grossProfit: item.grossProfit,
        returnedProfit: item.returnedProfit,
      });

      currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    }

    return response.status(200).json({
      success: true,
      error: false,

      data: {
        totalSales: netSales,
        totalProfit: netProfit,
        topProducts,
        lowStock,
        dailyReport,

        grossSales,
        returnedSales: returnedAmount,
        grossProfit,
        returnedProfit,
        totalOrders: deliveredOrders.length,
        returnedOrders: returnedOrders.length,
      },
    });

  } catch (error) {
    console.error("Dashboard Report Error:", error);

    return response.status(500).json({
      success: false,
      error: true,
      message: error.message || "Failed to load dashboard report",
    });
  }
};
