import mongoose from "mongoose";
import ordermodel from "../models/order.model.js";
import productmodel from "../models/product.model.js";
import usermodel from "../models/User.js";
import sendSMSorder from "../utils/sendSMSorder.js";
import AddressModel from "../models/address.model.js";
import deliverySettingsModel from "../models/deliverySettings.model.js";
// Create Order Controller
// ------------------------




export async function createOrderController(request, response) {
  const stockUpdates = [];
  const completedStockUpdates = [];

  try {
   
    const userId = request.userId;

    if (!userId) {
      return response.status(401).json({
        success: false,
        error: true,
        message: "Unauthorized user",
      });
    }

    const {
      products,
      delivery_address,
      paymentId,
      payment_status,
    } = request.body;

    if (!Array.isArray(products) || products.length === 0) {
      return response.status(400).json({
        success: false,
        error: true,
        message: "Your cart is empty",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(delivery_address)) {
      return response.status(400).json({
        success: false,
        error: true,
        message: "Invalid delivery address",
      });
    }

    const address = await AddressModel.findOne({
      _id: delivery_address,
      userId,
    });

    if (!address) {
      return response.status(400).json({
        success: false,
        error: true,
        message: "Invalid delivery address",
      });
    }

    // Get Product IDs
    const productIds = [
      ...new Set(products.map((item) => String(item.productId))),
    ];

    if (productIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
      return response.status(400).json({
        success: false,
        error: true,
        message: "Invalid product ID",
      });
    }

    // Fetch Products from Database
    const dbProducts = await productmodel.find({
      _id: { $in: productIds },
    });

    const productMap = new Map(
      dbProducts.map((item) => [item._id.toString(), item])
    );

    if (productMap.size !== productIds.length) {
      return response.status(400).json({
        success: false,
        error: true,
        message: "One or more products are unavailable",
      });
    }

    let subTotalAmt = 0;
    let hasFreeDeliveryProduct = false;

    const verifiedProducts = [];
    const usedVariants = new Set();

    // Verify Every Cart Product
    for (const item of products) {
      const dbProduct = productMap.get(String(item.productId));




console.log("========== PRODUCT VARIANT CHECK ==========");
console.log("Product Name:", dbProduct.name);
console.log("Product ID:", dbProduct._id);
console.log("Cart Variant ID:", item.variantId);
console.log("Selected Options:", item.selectedOptions);
console.log("New Variants:", JSON.stringify(dbProduct.variants, null, 2));
console.log("Old Variant Prices:", JSON.stringify(dbProduct.variantPrices, null, 2));
console.log("Enabled Variants:", dbProduct.enabledVariants);
console.log("Variant Type:", dbProduct.variantType);
console.log("Product Weight:", dbProduct.productWeight);
console.log("============================================");



      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity <= 0) {
        return response.status(400).json({
          success: false,
          error: true,
          message: "Invalid product quantity",
        });
      }

      let price = Number(dbProduct.price);
      let stock = Number(dbProduct.countInStock);
      let image = dbProduct.images?.[0] || "";
let purchasePrice = Number(dbProduct.purchasePrice || 0);

      let variantStockId = null;
      let variantValue = "";

      // =================================
      // NEW VARIANT SYSTEM
      // =================================

      if (dbProduct.variants?.length > 0) {
        const variant = dbProduct.variants.find(
          (v) =>
            v._id.toString() === String(item.variantId) &&
            v.isActive !== false
        );

        if (!variant) {
          return response.status(400).json({
            success: false,
            error: true,
            message: `${dbProduct.name}: Invalid product variant`,
          });
        }

        // Verify Selected Options
        if (variant.attributes?.length > 0) {
          const optionsMatch = variant.attributes.every((attribute) => {
            const selectedValue =
              item.selectedOptions?.[attribute.name];

            return (
              String(selectedValue || "").trim().toLowerCase() ===
              String(attribute.value).trim().toLowerCase()
            );
          });

          if (!optionsMatch) {
            return response.status(400).json({
              success: false,
              error: true,
              message: "Product variant selection mismatch",
            });
          }
        }

        price = Number(variant.price);
        stock = Number(variant.stock);
        image = variant.images?.[0] || image;
purchasePrice = Number(variant.purchasePrice || 0);
        variantStockId = variant._id.toString();

        variantValue =
          variant.value ||
          variant.attributes
            ?.map((attribute) => attribute.value)
            .join(", ") ||
          "";
      }

      // =================================
      // OLD VARIANT SYSTEM
      // =================================

      else if (dbProduct.variantPrices?.length > 0) {
        const variantType =
          dbProduct.enabledVariants?.length === 1
            ? dbProduct.enabledVariants[0]
            : dbProduct.variantType;

        const selectedValue =
          item.selectedOptions?.[variantType];

        const oldVariant = dbProduct.variantPrices.find(
          (v) =>
            String(v.value).trim().toLowerCase() ===
            String(selectedValue || "").trim().toLowerCase()
        );

        if (!oldVariant) {
          return response.status(400).json({
            success: false,
            error: true,
            message: "Invalid product option",
          });
        }

        price = Number(oldVariant.price);

        variantValue =
          oldVariant.value || String(selectedValue || "");
      }

      // Validate Price
      if (!Number.isFinite(price) || price < 0) {
        return response.status(400).json({
          success: false,
          error: true,
          message: "Invalid product price",
        });
      }

      // Validate Stock
      if (!Number.isFinite(stock) || stock < quantity) {
        return response.status(400).json({
          success: false,
          error: true,
          message: `${dbProduct.name} is out of stock`,
        });
      }

      // Prevent Duplicate Variant
      const stockKey =
        `${dbProduct._id}-${variantStockId || "main"}`;

      if (usedVariants.has(stockKey)) {
        return response.status(400).json({
          success: false,
          error: true,
          message: "Duplicate product variant in cart",
        });
      }

      usedVariants.add(stockKey);

      const subTotal = price * quantity;

      subTotalAmt += subTotal;

      // Product Free Delivery Check
      if (dbProduct.isFreeDelivery === true) {
        hasFreeDeliveryProduct = true;
      }

verifiedProducts.push({
  productId: dbProduct._id,
  productTitle: dbProduct.name,
  quantity,
  price,

  // Purchase Price Snapshot
  purchasePrice,

  image,
  subTotal,

  // Variant Information
  variantId: variantStockId,
  variantValue,
  selectedOptions: item.selectedOptions || {},
});

      // Prepare Stock Update
      stockUpdates.push({
        productId: dbProduct._id,
        variantStockId,
        quantity,
      });
    }

    // =================================
    // DELIVERY SETTINGS
    // =================================

    const settings = await deliverySettingsModel.findOne({
      key: "main",
    });

    let isFreeDelivery = false;
    let freeDeliveryReason = "";

    // Priority 1: Global Free Delivery
    if (settings?.globalFreeDelivery?.enabled === true) {
      isFreeDelivery = true;
      freeDeliveryReason = "global";
    }

    // Priority 2: Product-wise Free Delivery
    else if (hasFreeDeliveryProduct) {
      isFreeDelivery = true;
      freeDeliveryReason = "product";
    }

    // Priority 3: Minimum Order Free Delivery
    else if (
      settings?.minimumOrderFreeDelivery?.enabled === true &&
      subTotalAmt >=
        Number(settings.minimumOrderFreeDelivery.minimumAmount || 0)
    ) {
      isFreeDelivery = true;
      freeDeliveryReason = "minimum-order";
    }

    // Priority 4: Special Day Free Delivery
    else if (settings?.specialDay?.enabled === true) {
      const now = Date.now();

      const startDate = settings.specialDay.startDate
        ? new Date(settings.specialDay.startDate).getTime()
        : null;

      const endDate = settings.specialDay.endDate
        ? new Date(settings.specialDay.endDate).getTime()
        : null;

      const campaignActive =
        startDate !== null &&
        endDate !== null &&
        Number.isFinite(startDate) &&
        Number.isFinite(endDate) &&
        now >= startDate &&
        now <= endDate;

      const minimumAmount = Number(
        settings.specialDay.minimumAmount || 0
      );

      if (campaignActive && subTotalAmt >= minimumAmount) {
        isFreeDelivery = true;
        freeDeliveryReason = "special-day";
      }
    }

    // =================================
    // DELIVERY CHARGE
    // =================================

    const normalDeliveryCharge = Number(address.deliverylocation);

    if (
      !isFreeDelivery &&
      (!Number.isFinite(normalDeliveryCharge) ||
        normalDeliveryCharge < 0)
    ) {
      return response.status(400).json({
        success: false,
        error: true,
        message: "Invalid delivery charge",
      });
    }

    const deliveryCharge = isFreeDelivery
      ? 0
      : normalDeliveryCharge;

    const totalAmt = subTotalAmt + deliveryCharge;

    // =================================
    // STOCK UPDATE
    // =================================

    for (const item of stockUpdates) {
      let updatedProduct;

      if (item.variantStockId) {
        updatedProduct = await productmodel.findOneAndUpdate(
          {
            _id: item.productId,
            variants: {
              $elemMatch: {
                _id: item.variantStockId,
                stock: { $gte: item.quantity },
                isActive: { $ne: false },
              },
            },
          },
          {
            $inc: {
              "variants.$.stock": -item.quantity,
            },
          },
          { new: true }
        );
      } else {
        updatedProduct = await productmodel.findOneAndUpdate(
          {
            _id: item.productId,
            countInStock: { $gte: item.quantity },
          },
          {
            $inc: {
              countInStock: -item.quantity,
            },
          },
          { new: true }
        );
      }

      if (!updatedProduct) {
        throw new Error(
          "Product stock changed. Please try again."
        );
      }

      // Track Only Successfully Updated Stock
      completedStockUpdates.push(item);
    }

    // =================================
    // CREATE ORDER
    // =======


    let order = new ordermodel({
      userId: new mongoose.Types.ObjectId(userId),

      products: verifiedProducts,

      paymentId: paymentId || "",
      payment_status: payment_status || "Cash On Delivery",

      delivery_address: address._id,

      subTotalAmt,

      delivery_charge: String(deliveryCharge),

      // Delivery Information
      delivery_type: isFreeDelivery
        ? "Free Delivery"
        : "Regular Delivery",

      isFreeDelivery,

      totalAmt,
    });


    order = await order.save();


    order.orderId = order._id.toString().slice(-6).toUpperCase();

    await order.save();

    // Populate Order Information
    order = await ordermodel
      .findById(order._id)
      .populate("userId", "name mobile email")
      .populate("delivery_address");

    return response.status(200).json({
      error: false,
      success: true,
      message: "Order Placed Successfully",
      order,

      deliveryInfo: {
        isFreeDelivery,
        freeDeliveryReason,
        deliveryCharge,
        subTotalAmt,
        totalAmt,
      },
    });

  } catch (error) {
    console.error("Create Order Error:", error);

    // =================================
    // STOCK ROLLBACK
    // =================================

    for (const previous of [...completedStockUpdates].reverse()) {
      try {
        if (previous.variantStockId) {
          await productmodel.updateOne(
            {
              _id: previous.productId,
              "variants._id": previous.variantStockId,
            },
            {
              $inc: {
                "variants.$.stock": previous.quantity,
              },
            }
          );
        } else {
          await productmodel.updateOne(
            { _id: previous.productId },
            {
              $inc: {
                countInStock: previous.quantity,
              },
            }
          );
        }
      } catch (rollbackError) {
        console.error(
          "Stock Rollback Error:",
          rollbackError
        );
      }
    }

    return response.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
}




// Get Order Details (User Specific with Pagination)
// ------------------------
export async function getOrderDetailsController(request, response) {
  try {
    const userId = request.userId;

    let { page = 1, limit = 10 } = request.query;
    page = parseInt(page);
    limit = parseInt(limit);

    const skip = (page - 1) * limit;

    const orderlist = await ordermodel
      .find({ userId: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("delivery_address")
      .populate("userId", "name mobile");

    const totalOrders = await ordermodel.countDocuments({ userId: userId });

    return response.status(200).json({
      error: false,
      success: true,
      message: "Order list fetched",
      data: orderlist,
      totalOrders,
      currentPage: page,
      totalPages: Math.ceil(totalOrders / limit),
    });
  } catch (error) {
    return response.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
}


// Get OrderBy User Details (User Specific with Pagination)
// --
export async function getOrdersByUserIdController(req, res) {
  try {
    const { userId } = req.params;

    const orders = await ordermodel
      .find({ userId })
      .sort({ createdAt: -1 })
      .populate("userId", "name mobile email")
      .populate("delivery_address")
      .populate("products.productId");

    return res.status(200).json({
      success: true,
      orders,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch user orders",
    });
  }
}


// Get Order Count 
// ------------------------
export async function getTotalOrdersCountController(request, response) {
  try {


    const ordersCount = await ordermodel.countDocuments();

    return response.status(200).json({
      error: false,
      success: true,
      message: "Order list fetched",
      ordersCount: ordersCount,
    });
  } catch (error) {
    return response.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
}

// ------------------------
// Get All Orders (Admin with Pagination)
// ------------------------
export async function getAllOrdersForAdminController(request, response) {
  try {
    let { page = 1, limit = 10, startDate, endDate, search = "" } = request.query;
    page = parseInt(page);
    limit = parseInt(limit);

    const skip = (page - 1) * limit;

    const query = {};

    // — যদি search দেওয়া থাকে, কিছু সার্চ লজিক (optional)
    if (search) {
      const regex = new RegExp(search, "i");
      query.$or = [
        { _id: regex },
        { paymentId: regex },
        { "userId.name": regex },  // যদি populate-তে user name আসে
        // … অন্য ক্ষেত্র
      ];
    }

    // — Date Range Filter
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      // set end to end-of-day
      end.setHours(23, 59, 59, 999);

      query.createdAt = {
        $gte: start,
        $lte: end
      };
    } else if (startDate) {
      // শুধু startDate আছে
      query.createdAt = { $gte: new Date(startDate) };
    } else if (endDate) {
      query.createdAt = { $lte: new Date(endDate).setHours(23,59,59,999) };
    }

    const orderlist = await ordermodel
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("delivery_address")
      .populate("userId", "name mobile avatar");

    const totalOrders = await ordermodel.countDocuments(query);

    return response.status(200).json({
      error: false,
      success: true,
      message: "Orders fetched successfully",
      data: orderlist,
      totalOrders,
      currentPage: page,
      totalPages: Math.ceil(totalOrders / limit),
    });
  } catch (error) {
    return response.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
}




export async function updateOrderController(request, response) {
  const session = await mongoose.startSession();

  try {
    const { id, order_status } = request.body;

    if (!id || !order_status) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "Order ID and status are required",
      });
    }

    let updatedOrder;

    await session.withTransaction(async () => {
      const existingOrder = await ordermodel
        .findById(id)
        .session(session);

      if (!existingOrder) {
        throw new Error("ORDER_NOT_FOUND");
      }

      const user = await usermodel
        .findById(existingOrder.userId)
        .session(session);

      if (!user) {
        throw new Error("USER_NOT_FOUND");
      }

      const previousStatus = existingOrder.order_status;

      // Validate status flow
      const STATUS_FLOW = {
        pending: ["confirm"],
        confirm: ["shipped"],
        shipped: ["delivered", "return"],
        delivered: [],
        return: [],
      };

      if (!STATUS_FLOW[previousStatus]?.includes(order_status)) {
        throw new Error("INVALID_STATUS_CHANGE");
      }

      // Blocked user confirmation check
      if (order_status === "confirm" && user.isBlocked) {
        throw new Error("USER_BLOCKED");
      }

      // Return processing
      if (order_status === "return") {
        for (const item of existingOrder.products) {
          if (item.variantId) {
            const result = await productmodel.updateOne(
              {
                _id: item.productId,
                "variants._id": item.variantId,
              },
              {
                $inc: {
                  "variants.$.stock": item.quantity,
                },
              },
              { session }
            );

            if (result.matchedCount !== 1) {
              throw new Error("VARIANT_NOT_FOUND");
            }
          } else {
            const result = await productmodel.updateOne(
              { _id: item.productId },
              {
                $inc: {
                  countInStock: item.quantity,
                },
              },
              { session }
            );

            if (result.matchedCount !== 1) {
              throw new Error("PRODUCT_NOT_FOUND");
            }
          }
        }

        user.returnCount = (user.returnCount || 0) + 1;

        if (user.returnCount >= 3) {
          user.isBlocked = true;
        }

        await user.save({ session });

        existingOrder.returnedAt = new Date();
      }

      // Delivery date
      if (order_status === "delivered" && !existingOrder.deliveredAt) {
        existingOrder.deliveredAt = new Date();
      }

      existingOrder.order_status = order_status;

      await existingOrder.save({ session });

      updatedOrder = existingOrder;
    });

    // Transaction completed successfully
    const finalOrder = await ordermodel
      .findById(id)
      .populate("userId", "name mobile returnCount isBlocked")
      .populate("products.productId");

    if (!finalOrder) {
      throw new Error("ORDER_NOT_FOUND_AFTER_UPDATE");
    }

    const mobile = finalOrder.userId?.mobile;
    const name = finalOrder.userId?.name;

    let productList = "";

    finalOrder.products.forEach((item, i) => {
      if (item.productId) {
        productList += `${i + 1}. ${item.productTitle} x${item.quantity}\n`;
      }
    });

    let message = "";

    if (order_status === "confirm") {
      message = `হ্যালো ${name}
অর্ডার নং: ${finalOrder._id}
${productList}
আপনার অর্ডার Confirm হয়েছে`;
    }

    if (order_status === "shipped") {
      message = `হ্যালো ${name}
অর্ডার নং: ${finalOrder._id}
${productList}
আপনার অর্ডারটি কুরিয়ারে পাঠানো হয়েছে`;
    }

    if (order_status === "delivered") {
      message = `হ্যালো ${name}
অর্ডার নং: ${finalOrder._id}
${productList}
আপনার অর্ডার Delivered হয়েছে`;
    }

    if (order_status === "return") {
      message = `হ্যালো ${name}
অর্ডার নং: ${finalOrder._id}
${productList}
আপনি অর্ডারটি Return করেছেন।
যদি যথাযথ কারণ থাকে, আগামীতে মানসম্মত পণ্য প্রাধান্য দেওয়া হবে। ধন্যবাদ।`;
    }

    if (message && mobile) {
      try {
        await sendSMSorder(mobile, message);
      } catch (smsError) {
        console.error("Order SMS Error:", smsError);
      }
    }

    return response.status(200).json({
      error: false,
      success: true,
      message: "Order updated successfully",
      data: finalOrder,
    });

  } catch (error) {
    console.error("Update Order Error:", error);

    const errorMessages = {
      ORDER_NOT_FOUND: [404, "Order not found"],
      USER_NOT_FOUND: [404, "Order user not found"],
      INVALID_STATUS_CHANGE: [400, "Invalid order status change"],
      USER_BLOCKED: [
        403,
        "আপনি 3 বার return করেছেন, তাই নতুন order confirm করা যাবে না।",
      ],
      PRODUCT_NOT_FOUND: [400, "Product not found during stock restore"],
      VARIANT_NOT_FOUND: [400, "Product variant not found during stock restore"],
    };

    const errorInfo = errorMessages[error.message];

    return response.status(errorInfo?.[0] || 500).json({
      message: errorInfo?.[1] || error.message || "Internal server error",
      error: true,
      success: false,
    });

  } finally {
    await session.endSession();
  }
}



// TOtal Sales Status
// ------------------------
export async function totalSalesController(request, response) {
  try {
    const currentYear = new Date().getFullYear();
    const orderList = await ordermodel.find();

    let totalSales = 0;

    let monthlySales = [
      { name: "JAN", totalSales: 0 },
      { name: "FEB", totalSales: 0 },
      { name: "MAR", totalSales: 0 },
      { name: "APR", totalSales: 0 },
      { name: "MAY", totalSales: 0 },
      { name: "JUN", totalSales: 0 },
      { name: "JUL", totalSales: 0 },
      { name: "AUG", totalSales: 0 },
      { name: "SEP", totalSales: 0 },
      { name: "OCT", totalSales: 0 },
      { name: "NOV", totalSales: 0 },
      { name: "DEC", totalSales: 0 },
    ];

    for (let i = 0; i < orderList.length; i++) {
      const createdAt = new Date(orderList[i].createdAt);
      const year = createdAt.getFullYear();
      const month = createdAt.getMonth(); // 0-based (0=Jan, 11=Dec)

      if (year === currentYear) {
        totalSales += parseInt(orderList[i].totalAmt) || 0;

        monthlySales[month].totalSales += parseInt(orderList[i].totalAmt) || 0;
      }
    }

    return response.status(200).json({
      error: false,
      success: true,
      totalSales: totalSales,
      monthlySales: monthlySales,
    });
  } catch (error) {
    return response.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
}

export async function totalAllSalesAmountController(req, res) {
  try {
    const orderList = await ordermodel.find();
    let totalSales = 0;

    orderList.forEach(order => {
      totalSales += parseInt(order.totalAmt) || 0;
    });

    return res.status(200).json({
      error: false,
      success: true,
      totalSales
    });
  } catch (error) {
    return res.status(500).json({
      error: true,
      success: false,
      message: error.message || error
    });
  }
}

// Total Users Controller
// ------------------------
export async function totalUsersController(request, response) {
  try {
    const currentYear = new Date().getFullYear();

    const users = await usermodel.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(`${currentYear}-01-01`),
            $lt: new Date(`${currentYear + 1}-01-01`)
          }
        }
      },
      {
        $group: {
          _id: { month: { $month: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.month": 1 } }
    ]);

    let monthlyUsers = [
      { name: "JAN", totalUsers: 0 },
      { name: "FEB", totalUsers: 0 },
      { name: "MAR", totalUsers: 0 },
      { name: "APR", totalUsers: 0 },
      { name: "MAY", totalUsers: 0 },
      { name: "JUN", totalUsers: 0 },
      { name: "JUL", totalUsers: 0 },
      { name: "AUG", totalUsers: 0 },
      { name: "SEP", totalUsers: 0 },
      { name: "OCT", totalUsers: 0 },
      { name: "NOV", totalUsers: 0 },
      { name: "DEC", totalUsers: 0 }
    ];

    for (let i = 0; i < users.length; i++) {
      const month = users[i]._id.month; // 1=Jan, 12=Dec
      monthlyUsers[month - 1].totalUsers = users[i].count;
    }

    return response.status(200).json({
      error: false,
      success: true,
      totalUsers: monthlyUsers
    });
  } catch (error) {
    return response.status(500).json({
      message: error.message || error,
      error: true,
      success: false
    });
  }
}

// Get Unread Order Notifications Count
// ------------------------
export async function getUnreadOrdersCountController(req, res) {
  try {
    const count = await ordermodel.countDocuments({ isRead: false });

    return res.status(200).json({
      error: false,
      success: true,
      message: "Unread order notifications count fetched",
      unreadOrders: count
    });
  } catch (error) {
    return res.status(500).json({
      error: true,
      success: false,
      message: error.message || error
    });
  }
}

// Cancel Order Controller
export async function cancelOrderController(req, res) {
  try {
    const { orderId } = req.body;
    const userId = req.userId;

    if (!orderId) {
      return res.status(400).json({
        error: true,
        success: false,
        message: "Order ID is required",
      });
    }

    // Find order
    const order = await ordermodel.findOne({ _id: orderId, userId });
    if (!order) {
      return res.status(404).json({
        error: true,
        success: false,
        message: "Order not found",
      });
    }

    // Optional: 7 hour cancel limit
    const diff = new Date() - new Date(order.createdAt);
    const limit = 10 * 60 * 1000; // 10 min in ms
    if (diff > limit) {
      return res.status(400).json({
        error: true,
        success: false,
        message: "Cancel time limit exceeded",
      });
    }

    // Stock back update
    for (let item of order.products) {
      await productmodel.findByIdAndUpdate(item.productId, {
        $inc: { countInStock: item.quantity },
      });
    }

    // Delete order completely
    await order.deleteOne(); // ✅ use deleteOne instead of remove

    return res.status(200).json({
      error: false,
      success: true,
      message: "Order removed from database successfully",
    });
  } catch (error) {
    console.error("Cancel order error:", error);
    return res.status(500).json({
      error: true,
      success: false,
      message: error.message || "Internal server error",
    });
  }
}
// Mark orders as read
export async function markOrdersReadController(req, res) {
  try {
    const userId = req.userId; // auth middleware দিয়ে attach
    const result = await ordermodel.updateMany(
      { userId, isRead: false }, // unread orders
      { $set: { isRead: true } }
    );

    console.log("Modified:", result.modifiedCount);
    return res.status(200).json({
      error: false,
      success: true,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    return res.status(500).json({ error: true, message: error.message });
  }
}







