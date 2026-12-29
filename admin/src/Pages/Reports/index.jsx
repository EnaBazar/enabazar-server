
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { fetchDataFromApi } from "../../utils/api";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

import {
  MdOutlineTrendingUp,
  MdInventory2,
  MdWarningAmber,
  MdOutlineAnalytics,
  MdOutlineShoppingCart,
  MdOutlineRefresh,
  MdErrorOutline,
} from "react-icons/md";

const FILTERS = [
  { label: "Today", value: "today" },
  { label: "This Week", value: "week" },
  { label: "This Month", value: "month" },
  { label: "This Year", value: "year" },
];

const formatCurrency = (value) =>
  `৳ ${Number(value || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;
const normalizeTopProducts = (products) => {
  if (!Array.isArray(products)) return [];

  return products
    .map((item) => ({
      name: item?.name || "Unknown Product",
      quantity: Number(item?.quantity || 0),
      sales: Number(item?.sales || 0),
      profit: Number(item?.profit || 0),
    }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5);
};


const Reports = () => {
  const [data, setData] = useState({});
  const [filter, setFilter] = useState("month");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetchDataFromApi(
        `/rpt/report?filter=${filter}`
      );

      // Handle common API response structures
   const reportData = res?.data?.data || res?.data || res || {};

console.log("REPORT API RESPONSE:", res);
console.log("REPORT DATA:", reportData);

      if (res?.success === false || reportData?.success === false) {
        throw new Error(
          res?.message ||
          reportData?.message ||
          "Report data could not be loaded."
        );
      }

      setData(reportData);
    } catch (err) {
      console.error("Report loading error:", err);

      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Report loading failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const topProducts = useMemo(
    () => normalizeTopProducts(data?.topProducts),
    [data?.topProducts]
  );

  const lowStock = Array.isArray(data?.lowStock)
    ? data.lowStock
    : [];

 
const chartData = useMemo(() => {
  if (!Array.isArray(data?.dailyReport)) return [];

  return data.dailyReport.map((item) => ({
    ...item,
    name: item.date,
    sales: Number(item.sales) || 0,
    profit: Number(item.profit) || 0,
  }));
}, [data?.dailyReport]);
  const cards = [
    {
      title: "Total Sales",
      value: formatCurrency(data?.totalSales),
      icon: <MdOutlineShoppingCart />,
      color: "blue",
      subtitle: "Total sales amount",
    },
    {
      title: "Total Profit",
      value: formatCurrency(data?.totalProfit),
      icon: <MdOutlineTrendingUp />,
      color: "green",
      subtitle: "Total earned profit",
    },
    {
      title: "Top Products",
      value: topProducts.length,
      icon: <MdInventory2 />,
      color: "purple",
      subtitle: "Best selling products",
    },
    {
      title: "Low Stock",
      value: lowStock.length,
      icon: <MdWarningAmber />,
      color: "red",
      subtitle: "Products needing attention",
    },
  ];

  const cardColors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 p-4 md:p-6 pb-10">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-11 h-11 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
              <MdOutlineAnalytics size={24} />
            </div>

            <h2 className="text-xl md:text-2xl font-bold text-gray-800">
              Profit Dashboard
            </h2>
          </div>

          <p className="text-sm text-gray-500 mt-2">
            Monitor your sales, profit and inventory performance.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition disabled:opacity-50"
        >
          <MdOutlineRefresh
            size={19}
            className={loading ? "animate-spin" : ""}
          />
          {loading ? "Refreshing..." : "Refresh Report"}
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-xl border border-red-200 bg-red-50 text-red-700">
          <MdErrorOutline size={22} className="shrink-0 mt-0.5" />

          <div className="flex-1">
            <p className="font-semibold text-sm">
              Report Loading Error
            </p>

            <p className="text-sm mt-1">
              {error}
            </p>

            <button
              onClick={loadData}
              className="mt-2 text-sm font-bold underline"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* FILTER */}
      <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-3 md:p-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-gray-800">
              Report Overview
            </h3>

            <p className="text-xs text-gray-400 mt-1">
              Select a period to view your report
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                disabled={loading}
                className={`px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all disabled:opacity-60 ${
                  filter === item.value
                    ? "bg-orange-500 text-white shadow-sm"
                    : "bg-gray-50 text-gray-500 hover:bg-orange-50 hover:text-orange-600"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* STATISTICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
        {cards.map((card, index) => (
          <div
            key={index}
            className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-5">
              <span className="text-sm font-semibold text-gray-500">
                {card.title}
              </span>

              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl ${cardColors[card.color]}`}
              >
                {card.icon}
              </div>
            </div>

            <h3 className="text-xl md:text-2xl font-bold text-gray-800 break-words">
              {loading ? "..." : card.value}
            </h3>

            <p className="text-xs text-gray-400 mt-2">
              {card.subtitle}
            </p>
          </div>
        ))}
      </div>

      {/* SALES & PROFIT CHART */}
      <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4 md:p-6 mb-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h3 className="text-base md:text-lg font-bold text-gray-800">
         Daily Sales & Profit Analysis
            </h3>

            <p className="text-xs text-gray-400 mt-1">
              Comparison of total sales and profit
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
            Amount (৳)
          </div>
        </div>

        <div className="w-full h-[280px] md:h-[350px]">
          {loading ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">
              Loading chart...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{
                  top: 10,
                  right: 10,
                  left: 5,
                  bottom: 5,
                }}
                barSize={55}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f0f0f0"
                />

          <XAxis
  dataKey="date"
  axisLine={false}
  tickLine={false}
  interval="preserveStartEnd"
  tick={{
    fill: "#6b7280",
    fontSize: 11,
  }}
  tickFormatter={(value) => {
    const date = new Date(`${value}T00:00:00`);
    return `${date.getDate()}/${date.getMonth() + 1}`;
  }}
/>

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#9ca3af",
                    fontSize: 11,
                  }}
                  tickFormatter={(value) =>
                    Number(value).toLocaleString("en-BD")
                  }
                />

         <Tooltip
  labelFormatter={(value) => `Date: ${value}`}
  formatter={(value, name) => [
    formatCurrency(value),
    name === "sales" ? "Net Sales" : "Net Profit",
  ]}
  contentStyle={{
    borderRadius: "10px",
    border: "1px solid #eee",
    boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
  }}
/>

                <Legend />

                <Bar
                  dataKey="sales"
                  name="Sales"
                  fill="#f97316"
                  radius={[7, 7, 0, 0]}
                />

                <Bar
                  dataKey="profit"
                  name="Profit"
                  fill="#16a34a"
                  radius={[7, 7, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* TOP PRODUCTS & LOW STOCK */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* TOP PRODUCTS */}
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-800">
                Top Selling Products
              </h3>

              <p className="text-xs text-gray-400 mt-1">
                Your best performing products
              </p>
            </div>

            <div className="w-10 h-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
              <MdOutlineTrendingUp size={22} />
            </div>
          </div>

          <div className="p-4">
            {loading ? (
              <div className="py-10 text-center text-sm text-gray-400">
                Loading products...
              </div>
            ) : topProducts.length > 0 ? (
              <div className="space-y-1">
                {topProducts.map((product, index) => (
                  <div
                    key={`${product.name}-${index}`}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg hover:bg-gray-50 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 shrink-0 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center text-xs font-bold">
                        #{index + 1}
                      </div>

                      <span className="text-sm font-medium text-gray-700 truncate">
                        {product.name}
                      </span>
                    </div>

                  <div className="text-right shrink-0">
  <p className="text-sm font-bold text-gray-800">
    {product.quantity} Sold
  </p>

  <p className="text-xs text-gray-500">
    Sales: {formatCurrency(product.sales)}
  </p>

  <p className="text-xs text-green-600">
    Profit: {formatCurrency(product.profit)}
  </p>
</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center">
                <MdInventory2 className="text-4xl text-gray-300 mx-auto mb-2" />

                <p className="text-sm text-gray-400">
                  No top selling products found.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* LOW STOCK */}
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-800">
                Low Stock Alert
              </h3>

              <p className="text-xs text-gray-400 mt-1">
                Products that need restocking
              </p>
            </div>

            <div className="w-10 h-10 rounded-lg bg-red-50 text-red-500 flex items-center justify-center">
              <MdWarningAmber size={22} />
            </div>
          </div>

          <div className="p-4">
            {loading ? (
              <div className="py-10 text-center text-sm text-gray-400">
                Loading stock...
              </div>
            ) : lowStock.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-xs text-gray-400 border-b border-gray-100">
                      <th className="font-semibold py-3 px-2">
                        Product
                      </th>

                      <th className="font-semibold py-3 px-2 text-right">
                        Available Stock
                      </th>

                      <th className="font-semibold py-3 px-2 text-right">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {lowStock.map((product, index) => (
                      <tr
                        key={product?._id || index}
                        className="border-b border-gray-50 last:border-0 hover:bg-gray-50"
                      >
                        <td className="py-3 px-2 text-sm font-medium text-gray-700">
                          {product?.name || "Unknown Product"}
                        </td>

                        <td className="py-3 px-2 text-sm text-right font-bold text-gray-700">
                          {product?.countInStock ?? 0}
                        </td>

                        <td className="py-3 px-2 text-right">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full">
                            <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                            LOW STOCK
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-10 text-center">
                <MdInventory2 className="text-4xl text-green-400 mx-auto mb-2" />

                <p className="text-sm text-gray-500 font-medium">
                  No low stock products.
                </p>

                <p className="text-xs text-gray-400 mt-1">
                  Your inventory looks good!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
