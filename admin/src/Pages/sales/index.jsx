
import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import {
  FiShoppingBag,
  FiPackage,
  FiTrendingUp,
  FiDollarSign,
  FiSearch,
  FiPrinter,
  FiCalendar,
  FiChevronDown,
  FiChevronUp,
  FiUser,
  FiMapPin,
  FiPhone,
  FiX,
  FiFilter,
  FiRefreshCw,
} from "react-icons/fi";
import { fetchDataFromApi } from "../../utils/api";

dayjs.extend(utc);
dayjs.extend(timezone);

const SalesList = () => {
  const [sales, setSales] = useState([]);
  const [returnedSales, setReturnedSales] = useState([]);
const [reportSummary, setReportSummary] = useState({});
  const [filter, setFilter] = useState("today");
  const [search, setSearch] = useState("");
  const [selectedSale, setSelectedSale] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchSales = async () => {
    try {
      setLoading(true);

      let url = `/rpt/saleslist?filter=${filter}`;

      if (startDate && endDate) {
        url = `/rpt/saleslist?startDate=${startDate}&endDate=${endDate}`;
      }

const res = await fetchDataFromApi(url);

console.log("SALES API URL:", url);
console.log("SALES API RESPONSE:", res);

if (res?.success === true) {
  setSales(Array.isArray(res.data) ? res.data : []);

  setReturnedSales(
    Array.isArray(res.returnedData) ? res.returnedData : []
  );

  setReportSummary(res.summary || {});
} else {
  setSales([]);
  setReturnedSales([]);
  setReportSummary({});
  console.log("Sales API Error:", res);
}


    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, [filter, startDate, endDate]);

  const filteredSales = Array.isArray(sales)
    ? sales.filter((item) => {
        const query = search.toLowerCase();

        return (
          item?.productName?.toLowerCase().includes(query) ||
          item?.customerName?.toLowerCase().includes(query) ||
          item?.city?.toLowerCase().includes(query) ||
          item?.orderId?.toLowerCase().includes(query) ||
          item?.mobile?.includes(search)
        );
      })
    : [];

  const formatBDTime = (date) => {
    if (!date) return "-";
    return dayjs(date).tz("Asia/Dhaka").format("DD MMM YYYY • hh:mm A");
  };

  const money = (amount) =>
    Number(amount || 0).toLocaleString("en-BD");

const totalOrders = Number(reportSummary.totalOrders || 0);

const totalQty = sales.reduce(
  (sum, item) => sum + Number(item.quantity || 0),
  0
);

const totalSales = Number(reportSummary.grossSales || 0);
const returnedAmount = Number(reportSummary.returnedSales || 0);
const netSales = Number(reportSummary.netSales || 0);

const totalProfit = Number(reportSummary.grossProfit || 0);
const returnedProfit = Number(reportSummary.returnedProfit || 0);
const netProfit = Number(reportSummary.netProfit || 0);

const returnedOrders = Number(reportSummary.returnedOrders || 0);

 const summaryCards = [
  {
    title: "Gross Sales",
    value: `৳${money(totalSales)}`,
    icon: <FiTrendingUp />,
    color: "indigo",
    subtitle: "Total delivered sales",
  },
  {
    title: "Returned Sales",
    value: `৳${money(returnedAmount)}`,
    icon: <FiRefreshCw />,
    color: "purple",
    subtitle: `${returnedOrders} returned orders`,
  },
  {
    title: "Net Sales",
    value: `৳${money(netSales)}`,
    icon: <FiShoppingBag />,
    color: "blue",
    subtitle: "After returns",
  },
  {
    title: "Gross Profit",
    value: `৳${money(totalProfit)}`,
    icon: <FiDollarSign />,
    color: "green",
    subtitle: "Before returns",
  },
  {
    title: "Returned Profit",
    value: `৳${money(returnedProfit)}`,
    icon: <FiRefreshCw />,
    color: "purple",
    subtitle: "Profit reversed",
  },
  {
    title: "Net Profit",
    value: `৳${money(netProfit)}`,
    icon: <FiTrendingUp />,
    color: "green",
    subtitle: "After returns",
  },
  {
    title: "Total Orders",
    value: totalOrders,
    icon: <FiShoppingBag />,
    color: "blue",
    subtitle: "Delivered orders",
  },
  {
    title: "Total Quantity",
    value: totalQty,
    icon: <FiPackage />,
    color: "indigo",
    subtitle: "Products delivered",
  },
];

  const clearFilters = () => {
    setFilter("today");
    setStartDate("");
    setEndDate("");
    setSearch("");
    setSelectedSale(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-3 sm:p-5 lg:p-7 space-y-5">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

        <div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center text-xl">
              <FiTrendingUp />
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                Sales Overview
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Monitor your business sales and profit
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="print:hidden flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition"
        >
          <FiPrinter />
          Print Report
        </button>

      </div>

      {/* SUMMARY CARDS */}
   <div className="grid grid-cols-2 xl:grid-cols-4 2xl:grid-cols-4 gap-3">

        {summaryCards.map((card, index) => (
          <div
            key={index}
            className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-5 shadow-sm hover:shadow-md transition"
          >
            <div className="flex items-center justify-between gap-2">

              <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-lg
                ${card.color === "blue" ? "bg-blue-100 text-blue-600" : ""}
                ${card.color === "purple" ? "bg-purple-100 text-purple-600" : ""}
                ${card.color === "indigo" ? "bg-indigo-100 text-indigo-600" : ""}
                ${card.color === "green" ? "bg-green-100 text-green-600" : ""}
              `}>
                {card.icon}
              </div>

              <span className="hidden sm:block text-[10px] text-slate-400">
                InaBazar
              </span>

            </div>

            <p className="text-[11px] sm:text-xs text-slate-500 mt-3">
              {card.title}
            </p>

            <h2 className="text-base sm:text-2xl font-bold text-slate-800 mt-1 break-all">
              {card.value}
            </h2>

            <p className="text-[10px] text-slate-400 mt-1">
              {card.subtitle}
            </p>
          </div>
        ))}

      </div>

      {/* FILTER SECTION */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 sm:p-5 print:hidden">

        <div className="flex items-center gap-2 mb-4">
          <FiFilter className="text-orange-500" />
          <h2 className="font-semibold text-slate-800 text-sm">
            Sales Filters
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">

          {/* PERIOD */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              Select Period
            </label>

            <select
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setStartDate("");
                setEndDate("");
              }}
              className="w-full h-11 border border-slate-200 rounded-xl px-3 text-sm outline-none focus:border-orange-400 bg-white"
            >
              <option value="today">Today</option>
              <option value="week">Weekly</option>
              <option value="month">Monthly</option>
              <option value="year">Yearly</option>
            </select>
          </div>

          {/* START DATE */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              Start Date
            </label>

            <div className="relative">
              <FiCalendar className="absolute left-3 top-3.5 text-slate-400" />

              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-11 border border-slate-200 rounded-xl pl-9 pr-2 text-xs outline-none focus:border-orange-400"
              />
            </div>
          </div>

          {/* END DATE */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              End Date
            </label>

            <div className="relative">
              <FiCalendar className="absolute left-3 top-3.5 text-slate-400" />

              <input
                type="date"
                min={startDate || undefined}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-11 border border-slate-200 rounded-xl pl-9 pr-2 text-xs outline-none focus:border-orange-400"
              />
            </div>
          </div>

          {/* SEARCH */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              Search Sales
            </label>

            <div className="relative">
              <FiSearch className="absolute left-3 top-3.5 text-slate-400" />

              <input
                type="text"
                placeholder="Product, customer, city, order..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-11 border border-slate-200 rounded-xl pl-10 pr-3 text-sm outline-none focus:border-orange-400"
              />
            </div>
          </div>

        </div>

        <div className="flex justify-end mt-3">
          <button
            onClick={clearFilters}
            className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-orange-600"
          >
            <FiRefreshCw />
            Reset Filters
          </button>
        </div>

      </div>

      {/* SELECTED SALE DETAILS */}
      {selectedSale && (
        <div className="bg-white border border-orange-100 rounded-2xl shadow-sm overflow-hidden">

          <button
            type="button"
            onClick={() =>
              setSelectedSale((prev) => ({
                ...prev,
                open: !prev.open,
              }))
            }
            className="w-full flex items-center justify-between p-4 bg-orange-50/70 text-left"
          >
            <div>
              <p className="text-xs text-orange-600 font-medium">
                SELECTED SALE DETAILS
              </p>

              <h3 className="font-bold text-slate-800 mt-1">
                Order #{selectedSale.orderId}
              </h3>
            </div>

            {selectedSale.open !== false ? (
              <FiChevronUp className="text-orange-600 text-xl" />
            ) : (
              <FiChevronDown className="text-orange-600 text-xl" />
            )}
          </button>

          {selectedSale.open !== false && (
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">

              {[
                ["Product", selectedSale.productName],
                ["Quantity", selectedSale.quantity],
                ["Sale Price", `৳${money(selectedSale.salePrice)}`],
                ["Purchase Price", `৳${money(selectedSale.purchasePrice)}`],
                ["Profit", `৳${money(selectedSale.profit)}`],
                ["Customer", selectedSale.customerName],
                ["Mobile", selectedSale.mobile],
                ["City", selectedSale.city || "-"],
                ["Address", selectedSale.address || "-"],
                ["Date", formatBDTime(selectedSale.date)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="bg-slate-50 rounded-xl p-3 border border-slate-100"
                >
                  <p className="text-[11px] text-slate-400 mb-1">
                    {label}
                  </p>

                  <p className={`text-sm font-semibold break-words ${
                    label === "Profit"
                      ? selectedSale.profit > 0
                        ? "text-green-600"
                        : "text-red-600"
                      : "text-slate-700"
                  }`}>
                    {value ?? "-"}
                  </p>
                </div>
              ))}

              <div className="sm:col-span-2 xl:col-span-4 flex justify-end">
                <button
                  onClick={() => setSelectedSale(null)}
                  className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700"
                >
                  <FiX />
                  Close Details
                </button>
              </div>

            </div>
          )}

        </div>
      )}






      {/* SALES TABLE */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden printable-table">

        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">

          <div>
            <h2 className="font-bold text-slate-800">
              Sales Transactions
            </h2>

            <p className="text-[11px] text-slate-400 mt-1">
              Showing {filteredSales.length} sales records
            </p>
          </div>

          <div className="text-xs text-slate-500">
            Total: <span className="font-bold text-slate-800">
              ৳{money(totalSales)}
            </span>
          </div>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[950px] text-xs">

            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-4 text-left font-semibold">Order ID</th>
                <th className="px-4 py-4 text-left font-semibold">Date</th>
                <th className="px-4 py-4 text-left font-semibold">Customer</th>
                <th className="px-4 py-4 text-left font-semibold">City</th>
                <th className="px-4 py-4 text-left font-semibold">Product</th>
                <th className="px-4 py-4 text-center font-semibold">Qty</th>
                <th className="px-4 py-4 text-right font-semibold">Sale Price</th>
                <th className="px-4 py-4 text-right font-semibold">Purchase</th>
                <th className="px-4 py-4 text-right font-semibold">Profit</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td colSpan="9" className="text-center py-16 text-slate-400">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-7 h-7 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                      Loading sales...
                    </div>
                  </td>
                </tr>
              ) : filteredSales.length > 0 ? (
                filteredSales.map((item, index) => (
                  <tr
                    key={item._id || index}
                    onClick={() => setSelectedSale({ ...item, open: true })}
                    className={`cursor-pointer transition hover:bg-orange-50/50 ${
                      selectedSale === item ? "bg-orange-50" : ""
                    }`}
                  >

                    <td className="px-4 py-4">
                      <span className="font-semibold text-orange-600">
                        {item.orderId || "-"}
                      </span>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-slate-500">
                      {formatBDTime(item.date)}
                    </td>

                    <td className="px-4 py-4">
                      <div className="font-medium text-slate-700">
                        {item.customerName || "-"}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {item.mobile || ""}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {item.city || "-"}
                    </td>

                    <td className="px-4 py-4 max-w-[230px]">
                      <p className="font-medium text-slate-700 truncate">
                        {item.productName || "-"}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-center">
                      <span className="bg-slate-100 rounded-lg px-3 py-1 font-semibold">
                        {item.quantity || 0}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-right font-semibold text-blue-600">
                      ৳{money(item.salePrice)}
                    </td>

                    <td className="px-4 py-4 text-right text-slate-600">
                      ৳{money(item.purchasePrice)}
                    </td>

                    <td className="px-4 py-4 text-right">
                      <span className={`font-bold ${
                        item.profit > 0
                          ? "text-green-600"
                          : "text-red-500"
                      }`}>
                        ৳{money(item.profit)}
                      </span>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="py-16 text-center">

                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 text-xl">
                        <FiShoppingBag />
                      </div>

                      <p className="font-semibold text-slate-600">
                        No Sales Found
                      </p>

                      <p className="text-xs text-slate-400">
                        Try changing the date or search filters.
                      </p>
                    </div>

                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

        {/* TABLE FOOTER */}
        <div className="border-t border-slate-100 p-4 flex flex-col sm:flex-row justify-between gap-2 text-xs">

          <span className="text-slate-400">
            Total {filteredSales.length} records
          </span>

          <div className="flex gap-4">
            <span className="text-slate-500">
              Quantity: <b className="text-slate-800">{totalQty}</b>
            </span>

            <span className="text-green-600">
              Profit: <b>৳{money(totalProfit)}</b>
            </span>
          </div>

        </div>

      </div>
{/* RETURNED ORDERS TABLE */}
<div className="bg-white border border-red-200 rounded-2xl shadow-sm overflow-hidden">

  <div className="p-4 sm:p-5 border-b border-red-100 flex justify-between items-center">
    <div>
      <h2 className="font-bold text-slate-800">
        Returned Orders
      </h2>
      <p className="text-[11px] text-slate-400 mt-1">
        Showing {returnedSales.length} returned product records
      </p>
    </div>

    <span className="text-sm font-bold text-red-600">
      ৳{money(returnedAmount)}
    </span>
  </div>

  <div className="overflow-x-auto">
    <table className="w-full min-w-[950px] text-xs">
      <thead className="bg-red-50 text-slate-500">
        <tr>
          <th className="px-4 py-4 text-left">Order ID</th>
          <th className="px-4 py-4 text-left">Return Date</th>
          <th className="px-4 py-4 text-left">Customer</th>
          <th className="px-4 py-4 text-left">Product</th>
          <th className="px-4 py-4 text-center">Qty</th>
          <th className="px-4 py-4 text-right">Sale Amount</th>
          <th className="px-4 py-4 text-right">Purchase Amount</th>
          <th className="px-4 py-4 text-right">Returned Profit</th>
        </tr>
      </thead>

      <tbody className="divide-y divide-slate-100">
        {returnedSales.length > 0 ? (
          returnedSales.map((item, index) => (
            <tr key={item._id || index} className="hover:bg-red-50/50">
              <td className="px-4 py-4 font-semibold text-red-600">
                {item.orderId || "-"}
              </td>

              <td className="px-4 py-4 whitespace-nowrap text-slate-500">
                {formatBDTime(item.date)}
              </td>

              <td className="px-4 py-4">
                <div className="font-medium text-slate-700">
                  {item.customerName || "-"}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  {item.mobile || ""}
                </div>
              </td>

              <td className="px-4 py-4 max-w-[230px]">
                <p className="font-medium text-slate-700 truncate">
                  {item.productName || "-"}
                </p>
              </td>

              <td className="px-4 py-4 text-center">
                {item.quantity || 0}
              </td>

              <td className="px-4 py-4 text-right font-semibold">
                ৳{money(item.saleAmount)}
              </td>

              <td className="px-4 py-4 text-right text-slate-600">
                ৳{money(item.purchaseAmount)}
              </td>

              <td className="px-4 py-4 text-right font-bold text-red-600">
                ৳{money(item.profit)}
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="8" className="py-12 text-center text-slate-400">
              No Returned Orders Found
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
</div>


      {/* PRINT STYLE */}
      <style>{`
        @media print {
          body {
            background: white !important;
          }

          body * {
            visibility: hidden;
          }

          .printable-table,
          .printable-table * {
            visibility: visible;
          }

          .printable-table {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none !important;
            box-shadow: none !important;
            overflow: visible !important;
          }

          .printable-table table {
            min-width: 100% !important;
            font-size: 10px !important;
          }

          .printable-table th,
          .printable-table td {
            padding: 8px !important;
          }

          @page {
            size: landscape;
            margin: 10mm;
          }
        }
      `}</style>

    </div>
  );
};

export default SalesList;
