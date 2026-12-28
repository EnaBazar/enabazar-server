import React, { useContext, useEffect, useMemo, useState } from "react";
import {
  FaAngleDown,
  FaAngleUp,
  FaPhone,
  FaWhatsapp,
  FaCopy,
  FaEye,
  FaFilePdf,
  FaTruck,
  FaChartBar,
  FaSearch,
  FaTimes,
} from "react-icons/fa";
import Button from "@mui/material/Button";
import Pagination from "@mui/material/Pagination";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import pdfMake from "../../Fonts/pdfFonts.js";
import companyLogo from "../../assets/logo-base64";
import sendSMSCustomer from "../../../../server/utils/sendSMSCustomer.js";
import JsBarcode from "jsbarcode";
import { useNavigate } from "react-router-dom";
import { MyContext } from "../../App";
import { editData, fetchDataFromApi } from "../../utils/api";

const STATUS_FLOW = {
  pending: ["confirm"],
  confirm: ["shipped"],
  shipped: ["delivered", "return"],
  delivered: [],
  return: [],
};

const STATUS_STYLE = {
  pending: "bg-amber-100 text-amber-800 ring-amber-200",
  confirm: "bg-sky-100 text-sky-800 ring-sky-200",
  shipped: "bg-violet-100 text-violet-800 ring-violet-200",
  delivered: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  return: "bg-rose-100 text-rose-800 ring-rose-200",
};

const money = (value) => `৳${Number(value || 0).toLocaleString("en-BD")}`;

const Orders = () => {
  const context = useContext(MyContext);
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [contactOrder, setContactOrder] = useState(null);
  const [smsMessage, setSmsMessage] = useState("");
  const [sendingSms, setSendingSms] = useState(false);
  const [showCityBox, setShowCityBox] = useState(false);
  const [showStatusBox, setShowStatusBox] = useState(false);
  const [activeCity, setActiveCity] = useState("");
  const [clock, setClock] = useState(Date.now());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchOrders = async (page = 1) => {
    setLoading(true);
    try {
      const start = startDate ? `&startDate=${encodeURIComponent(startDate)}` : "";
      const end = endDate ? `&endDate=${encodeURIComponent(endDate)}` : "";
      const search = encodeURIComponent(searchQuery.trim());
      const res = await fetchDataFromApi(
        `/order/order-list-admin?page=${page}&limit=8&search=${search}${start}${end}`
      );

      if (res?.error === false) {
        setOrders(Array.isArray(res.data) ? res.data : []);
        setTotalPages(Number(res.totalPages || 1));
        setCurrentPage(Number(res.currentPage || page));
      } else {
        setOrders([]);
      }
    } catch (error) {
      console.error("Fetch orders error:", error);
      context.openAlertBox("error", "অর্ডার লোড করা যায়নি");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(currentPage);
    // fetchOrders is intentionally triggered by these filters/page values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, searchQuery, startDate, endDate]);

  const getTimeLeft = (createdAt) => {
    if (!createdAt) return null;
    const remaining = 10 * 60 * 1000 - (clock - new Date(createdAt).getTime());
    if (remaining <= 0) return null;
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  const isTimeLocked = (order) =>
    order?.createdAt &&
    clock - new Date(order.createdAt).getTime() < 10 * 60 * 1000;

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return orders;
    return orders.filter((order) => {
      const fields = [
        order?.userId?.name,
        order?.orderId,
        order?.delivery_address?.mobile,
        order?.userId?.mobile,
        order?.delivery_address?.city,
        order?.delivery_address?.upazila,
      ];
      return fields.some((field) => String(field || "").toLowerCase().includes(query));
    });
  }, [orders, searchQuery]);

  const stats = useMemo(() => {
    const result = { total: filteredOrders.length, pending: 0, confirm: 0, shipped: 0, delivered: 0, return: 0 };
    filteredOrders.forEach((order) => {
      const status = order?.order_status || "pending";
      if (result[status] !== undefined) result[status] += 1;
    });
    return result;
  }, [filteredOrders]);

  const cityStats = useMemo(() => {
    const result = {};
    filteredOrders.forEach((order) => {
      const city = order?.delivery_address?.city || "Unknown";
      const upazila = order?.delivery_address?.upazila || "Unknown";
      const status = order?.order_status || "pending";
      if (!result[city]) result[city] = {};
      if (!result[city][upazila]) {
        result[city][upazila] = {
          total: 0, pending: 0, confirm: 0, shipped: 0, delivered: 0, return: 0,
        };
      }
      result[city][upazila].total += 1;
      if (result[city][upazila][status] !== undefined) result[city][upazila][status] += 1;
    });
    return result;
  }, [filteredOrders]);

  const activeCityRows = activeCity ? Object.entries(cityStats[activeCity] || {}) : [];

  const copyPhone = async (phone) => {
    if (!phone) return context.openAlertBox("error", "ফোন নম্বর পাওয়া যায়নি");
    try {
      await navigator.clipboard.writeText(String(phone));
      context.openAlertBox("success", "ফোন নম্বর কপি হয়েছে");
    } catch {
      context.openAlertBox("error", "কপি করা যায়নি");
    }
  };

  const handleSendSms = async () => {
    const phone = contactOrder?.delivery_address?.mobile || contactOrder?.userId?.mobile;
    if (!smsMessage.trim()) return context.openAlertBox("error", "SMS লিখুন");
    if (!phone) return context.openAlertBox("error", "গ্রাহকের ফোন নম্বর পাওয়া যায়নি");

    setSendingSms(true);
    try {
      // Keep your existing SMS utility integration.
      await sendSMSCustomer(phone, smsMessage.trim());
      context.openAlertBox("success", "SMS পাঠানো হয়েছে");
      setSmsMessage("");
    } catch (error) {
      console.error("SMS error:", error);
      context.openAlertBox("error", "SMS পাঠানো যায়নি");
    } finally {
      setSendingSms(false);
    }
  };


const changeOrderStatus = async (order, newStatus) => {
  if (!order?._id || !newStatus) return;

  if (isTimeLocked(order)) {
    context.openAlertBox("error", "অর্ডার তৈরির ১০ মিনিট পূর্ণ হয়নি");
    return;
  }

  if (!(STATUS_FLOW[order.order_status] || []).includes(newStatus)) {
    context.openAlertBox("error", "এই Status পরিবর্তন করা যাবে না");
    return;
  }

  if (newStatus === "confirm" && order?.userId?.isBlocked) {
    context.openAlertBox("error", "এই গ্রাহকের অ্যাকাউন্ট Block করা");
    return;
  }

  try {
    const res = await editData(`/order/order-status/${order._id}`, {
      id: order._id,
      order_status: newStatus,
    });

    // API response সরাসরি পরীক্ষা
    if (res?.error === false && res?.success === true) {
      // সঙ্গে সঙ্গে UI আপডেট
      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          item._id === order._id
            ? { ...item, order_status: newStatus }
            : item
        )
      );

      context.openAlertBox("success", "Order status updated successfully");

      const phone =
        order?.delivery_address?.mobile || order?.userId?.mobile;

      if (phone) {
        try {
          await sendSMSCustomer(
            phone,
            `Your InaBazar order ${order.orderId} status changed to ${newStatus}.`
          );
        } catch (smsError) {
          console.error("SMS Error:", smsError);
        }
      }
    } else {
      context.openAlertBox(
        "error",
        res?.message || "Status update হয়নি"
      );
    }
  } catch (error) {
    console.error("Status update error:", error);
    context.openAlertBox("error", "Status update করা যায়নি");
  }
};


  const handleProductClick = (productId) => {
    if (productId) navigate(`/product/${productId}`);
  };

  const generateBarcode = (value) => {
    const canvas = document.createElement("canvas");
    JsBarcode(canvas, String(value || ""), {
      format: "CODE128",
      width: 2,
      height: 42,
      displayValue: false,
      margin: 0,
    });
    return canvas.toDataURL("image/png");
  };

  const exportOrderInvoice = (order) => {
    if (!order) return;
    const products = (order.products || []).map((item) => [
      item?.productTitle || "--",
      item?.quantity || 0,
      Number(item?.price || 0).toFixed(2),
      (Number(item?.quantity || 0) * Number(item?.price || 0)).toFixed(2),
    ]);

    const docDefinition = {
      pageSize: "A4",
      pageMargins: [35, 45, 35, 45],
      defaultStyle: { font: "NotoSansBangla", fontSize: 10 },
      content: [
        {
          columns: [
            { image: companyLogo, width: 65 },
            {
              stack: [
                { text: "InaBazar.com", bold: true, fontSize: 16 },
                { text: "IslamPur Road, Feni, Bangladesh", fontSize: 9, color: "#666" },
                { text: "Phone: 0167484746", fontSize: 9, color: "#666" },
              ],
              margin: [8, 4, 0, 0],
            },
            { text: "অর্ডার ইনভয়েস", alignment: "right", bold: true, fontSize: 15, color: "#e65b25" },
          ],
        },
        { canvas: [{ type: "line", x1: 0, y1: 12, x2: 525, y2: 12, lineWidth: 1, lineColor: "#ddd" }] },
        { text: `অর্ডার আইডি: ${order.orderId || "--"}`, bold: true, margin: [0, 18, 0, 6] },
        { text: `তারিখ: ${order.createdAt ? new Date(order.createdAt).toLocaleString() : "--"}`, margin: [0, 0, 0, 12] },
        { text: "গ্রাহকের তথ্য", bold: true, fontSize: 12, color: "#e65b25", margin: [0, 0, 0, 6] },
        {
          table: {
            widths: ["25%", "75%"],
            body: [
              ["নাম:", order?.userId?.name || "--"],
              ["ফোন:", order?.delivery_address?.mobile || order?.userId?.mobile || "--"],
              ["ঠিকানা:", `${order?.delivery_address?.address_line || "--"}, ${order?.delivery_address?.upazila || ""}, ${order?.delivery_address?.city || ""}`],
              ["স্ট্যাটাস:", order?.order_status || "--"],
              ["পেমেন্ট:", order?.paymentId || "Cash on Delivery"],
            ],
          },
          layout: "noBorders",
          margin: [0, 0, 0, 15],
        },
        { text: "পণ্যের তালিকা", bold: true, fontSize: 12, color: "#e65b25", margin: [0, 0, 0, 6] },
        {
          table: {
            headerRows: 1,
            widths: ["*", "auto", "auto", "auto"],
            body: [
              [
                { text: "প্রোডাক্ট", bold: true, color: "white", fillColor: "#333" },
                { text: "পরিমাণ", bold: true, color: "white", fillColor: "#333" },
                { text: "দাম", bold: true, color: "white", fillColor: "#333" },
                { text: "সাবটোটাল", bold: true, color: "white", fillColor: "#333" },
              ],
              ...products,
            ],
          },
          layout: "lightHorizontalLines",
        },
        {
          columns: [
            { text: "" },
            {
              width: 190,
              table: {
                widths: ["*", "auto"],
                body: [
                  ["Subtotal:", money(order.subTotalAmt)],
                  ["Delivery Charge:", money(order.delivery_charge)],
                  [{ text: "Total:", bold: true }, { text: money(order.totalAmt), bold: true }],
                ],
              },
              layout: "noBorders",
              margin: [0, 12, 0, 0],
            },
          ],
        },
        { text: "ধন্যবাদ আমাদের সাথে কেনাকাটা করার জন্য!", alignment: "center", margin: [0, 35, 0, 0], color: "#238653" },
      ],
    };
    pdfMake.createPdf(docDefinition).download(`order-${order.orderId || order._id}.pdf`);
  };

  const exportDeliveryLabel = (order) => {
    if (!order) return;
    const barcode = generateBarcode(order.orderId);
    const docDefinition = {
      pageSize: { width: 300, height: 270 },
      pageMargins: [14, 14, 14, 14],
      defaultStyle: { font: "NotoSansBangla", fontSize: 8 },
      content: [
        {
          columns: [
            { image: companyLogo, width: 38 },
            {
              stack: [
                { text: "InaBazar.com", bold: true, fontSize: 11 },
                { text: "IslamPur Road, Feni", fontSize: 7, color: "#555" },
                { text: "Phone: 0167484746", fontSize: 7, color: "#555" },
              ],
              margin: [5, 0, 0, 0],
            },
          ],
        },
        { text: "DELIVERY ADDRESS", bold: true, alignment: "center", margin: [0, 12, 0, 8] },
        {
          table: {
            widths: ["28%", "72%"],
            body: [
              ["Order ID:", order.orderId || "--"],
              ["Name:", order?.userId?.name || "--"],
              ["Phone:", order?.delivery_address?.mobile || order?.userId?.mobile || "--"],
              ["Address:", `${order?.delivery_address?.address_line || "--"}, ${order?.delivery_address?.upazila || ""}, ${order?.delivery_address?.city || ""}`],
              ["Payment:", order.paymentId || "Cash on Delivery"],
              ["Total:", money(order.totalAmt)],
            ],
          },
          layout: "noBorders",
        },
        { image: barcode, width: 205, alignment: "center", margin: [0, 12, 0, 4] },
        { text: order.orderId || "", alignment: "center", bold: true, fontSize: 8 },
        { text: "Thank you for shopping with InaBazar", alignment: "center", fontSize: 6, color: "#666", margin: [0, 12, 0, 0] },
      ],
    };
    pdfMake.createPdf(docDefinition).open();
  };

  const openOrderDetails = (order) => {
    setSelectedOrder(order);
    setOpenModal(true);
  };

  const closeOrderDetails = () => {
    setOpenModal(false);
    setSelectedOrder(null);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  };

  const statusCard = (status, title, color) => {
    const items = filteredOrders.filter((order) => order.order_status === status).slice(0, 10);
    return (
      <section className={`rounded-2xl border ${color} p-4`}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-bold">{title}</h3>
          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold">{filteredOrders.filter((o) => o.order_status === status).length}</span>
        </div>
        <div className="max-h-64 space-y-2 overflow-y-auto">
          {items.length === 0 ? (
            <p className="text-xs text-gray-500">কোনো অর্ডার নেই</p>
          ) : items.map((order) => (
            <div key={order._id} className="rounded-xl border bg-white p-3 text-xs shadow-sm">
              <p className="font-bold text-gray-800">{order.orderId}</p>
              <p className="mt-1">{order?.userId?.name || "--"} · {order?.userId?.mobile || "--"}</p>
              <p className="text-gray-500">{order?.delivery_address?.city || "--"}</p>
              {getTimeLeft(order.createdAt) && <p className="mt-1 text-amber-700">পরিবর্তন করা যাবে: {getTimeLeft(order.createdAt)} পরে</p>}
              <div className="mt-2 flex flex-wrap gap-2">
                {(STATUS_FLOW[status] || []).map((next) => (
                  <button
                    key={next}
                    disabled={isTimeLocked(order) || (next === "confirm" && order?.userId?.isBlocked)}
                    onClick={() => changeOrderStatus(order, next)}
                    className="rounded-lg bg-gray-900 px-3 py-1.5 text-white disabled:cursor-not-allowed disabled:bg-gray-300"
                  >
                    {next === "confirm" ? "Confirm" : next === "shipped" ? "Ship" : next === "delivered" ? "Deliver" : "Return"}
                  </button>
                ))}
                <button onClick={() => openOrderDetails(order)} className="rounded-lg border px-3 py-1.5">View</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <main className="min-h-screen bg-slate-50 p-3 sm:p-5 lg:p-6">
      <div className="mx-auto max-w-[1600px] space-y-5">
        {/* Page heading */}
        <header className="flex flex-col gap-3 rounded-2xl bg-gradient-to-r from-orange-600 to-orange-400 p-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-100">InaBazar Admin</p>
            <h1 className="mt-1 text-2xl font-bold">Orders Management</h1>
            <p className="mt-1 text-sm text-orange-50">সব অর্ডার এক জায়গা থেকে পরিচালনা করুন</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="contained" onClick={() => exportOrderInvoice(selectedOrder)} disabled={!selectedOrder} sx={{ bgcolor: "white", color: "#c2410c", "&:hover": { bgcolor: "#fff7ed" } }}>
              <FaFilePdf className="mr-2" /> Invoice
            </Button>
            <Button variant="contained" onClick={() => fetchOrders(currentPage)} sx={{ bgcolor: "#9a3412", "&:hover": { bgcolor: "#7c2d12" } }}>
              Refresh
            </Button>
          </div>
        </header>

        {/* Summary cards */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {[
            ["Total Orders", stats.total, "bg-white text-slate-800"],
            ["Pending", stats.pending, "bg-amber-50 text-amber-800"],
            ["Confirmed", stats.confirm, "bg-sky-50 text-sky-800"],
            ["Shipped", stats.shipped, "bg-violet-50 text-violet-800"],
            ["Delivered", stats.delivered, "bg-emerald-50 text-emerald-800"],
            ["Return", stats.return, "bg-rose-50 text-rose-800"],
          ].map(([label, value, style]) => (
            <div key={label} className={`rounded-2xl border border-white p-4 shadow-sm ${style}`}>
              <p className="text-xs font-medium opacity-75">{label}</p>
              <p className="mt-2 text-2xl font-extrabold">{value}</p>
            </div>
          ))}
        </section>

        {/* Search and filters */}
        <section className="rounded-2xl border bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold text-slate-800">অর্ডার খুঁজুন</h2>
            <span className="text-xs text-gray-500">এই পেজে {filteredOrders.length} টি</span>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_auto_auto]">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                placeholder="নাম, Order ID, ফোন, City..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              />
            </div>
            <input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setCurrentPage(1); }} className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-orange-400" />
            <input type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setCurrentPage(1); }} className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-orange-400" />
            <Button variant="contained" onClick={() => fetchOrders(1)}>Apply</Button>
            <Button variant="outlined" color="inherit" onClick={clearFilters}><FaTimes className="mr-1" /> Clear</Button>
          </div>
        </section>

        {/* Optional analytics / status panels */}
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setShowCityBox((v) => !v)} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">
            <FaChartBar /> {showCityBox ? "Hide City Analytics" : "City & Upazila Analytics"}
          </button>
          <button onClick={() => setShowStatusBox((v) => !v)} className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700">
            <FaTruck /> {showStatusBox ? "Hide Status Board" : "Show Status Board"}
          </button>
          <Button variant="outlined" onClick={() => exportOrderInvoice(selectedOrder)} disabled={!selectedOrder}>Selected Invoice PDF</Button>
        </div>

        {showCityBox && (
          <section className="rounded-2xl border bg-white p-4 shadow-sm">
            <h2 className="mb-4 font-bold">City & Upazila Analytics</h2>
            <div className="grid gap-4 md:grid-cols-[240px_1fr]">
              <div className="max-h-72 space-y-2 overflow-y-auto rounded-xl bg-slate-50 p-2">
                {Object.entries(cityStats).map(([city, upazilas]) => {
                  const total = Object.values(upazilas).reduce((sum, row) => sum + row.total, 0);
                  return (
                    <button key={city} onClick={() => setActiveCity(city)} className={`flex w-full justify-between rounded-lg border px-3 py-2 text-left text-sm ${activeCity === city ? "border-orange-300 bg-orange-50 text-orange-800" : "bg-white"}`}>
                      <span>{city}</span><b>{total}</b>
                    </button>
                  );
                })}
              </div>
              <div className="rounded-xl border p-3">
                {!activeCity ? <p className="text-sm text-gray-500">একটি City নির্বাচন করুন</p> : (
                  <>
                    <h3 className="mb-3 font-semibold">{activeCity} — Upazila Wise</h3>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {activeCityRows.map(([upazila, row]) => (
                        <div key={upazila} className="rounded-xl bg-slate-50 p-3">
                          <p className="mb-2 font-semibold">{upazila}</p>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <span>মোট: <b>{row.total}</b></span>
                            <span>Pending: <b>{row.pending}</b></span>
                            <span>Confirm: <b>{row.confirm}</b></span>
                            <span>Shipped: <b>{row.shipped}</b></span>
                            <span>Delivered: <b>{row.delivered}</b></span>
                            <span>Return: <b>{row.return}</b></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        {showStatusBox && (
          <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-5">
            {statusCard("pending", "Pending Orders", "border-amber-200 bg-amber-50")}
            {statusCard("confirm", "Confirmed Orders", "border-sky-200 bg-sky-50")}
            {statusCard("shipped", "Shipped Orders", "border-violet-200 bg-violet-50")}
            {statusCard("delivered", "Delivered Orders", "border-emerald-200 bg-emerald-50")}
            {statusCard("return", "Returned Orders", "border-rose-200 bg-rose-50")}
          </section>
        )}

        {/* Contact / SMS panel */}
        {contactOrder && (
          <section className="rounded-2xl border bg-white p-4 shadow-sm">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <h3 className="font-bold text-slate-800">{contactOrder?.userId?.name || "--"}</h3>
                <p className="text-sm text-gray-600">{contactOrder?.delivery_address?.mobile || contactOrder?.userId?.mobile || "--"}</p>
                <p className="text-sm text-gray-500">{contactOrder?.delivery_address?.address_line}, {contactOrder?.delivery_address?.upazila}, {contactOrder?.delivery_address?.city}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a href={`tel:${contactOrder?.delivery_address?.mobile || contactOrder?.userId?.mobile || ""}`} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm text-white"><FaPhone className="mr-1 inline" /> Call</a>
                <a href={`https://wa.me/${String(contactOrder?.delivery_address?.mobile || contactOrder?.userId?.mobile || "").replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="rounded-lg bg-green-600 px-3 py-2 text-sm text-white"><FaWhatsapp className="mr-1 inline" /> WhatsApp</a>
                <button onClick={() => copyPhone(contactOrder?.delivery_address?.mobile || contactOrder?.userId?.mobile)} className="rounded-lg bg-slate-700 px-3 py-2 text-sm text-white"><FaCopy className="mr-1 inline" /> Copy</button>
                <button onClick={() => setContactOrder(null)} className="rounded-lg bg-rose-600 px-3 py-2 text-sm text-white">Close</button>
              </div>
            </div>
            <div className="mt-4 border-t pt-4">
              <label className="mb-2 block text-sm font-semibold">Customer SMS</label>
              <textarea value={smsMessage} onChange={(e) => setSmsMessage(e.target.value)} rows={3} placeholder="গ্রাহককে SMS লিখুন..." className="w-full rounded-xl border p-3 text-sm outline-none focus:border-orange-400" />
              <button onClick={handleSendSms} disabled={sendingSms} className="mt-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white disabled:bg-gray-400">{sendingSms ? "Sending..." : "Send SMS"}</button>
            </div>
          </section>
        )}

        {/* Orders table */}
        <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b p-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-slate-800">Recent Orders</h2>
              <p className="text-xs text-gray-500">প্রতি পেজে ৮টি অর্ডার</p>
            </div>
            {loading && <span className="text-sm text-orange-600">Loading orders...</span>}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-xs">
              <thead className="bg-slate-100 text-[11px] uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-3">Details</th>
                  <th className="px-3 py-3">Order ID</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Phone</th>
                  <th className="px-3 py-3">Address</th>
                  <th className="px-3 py-3">Subtotal</th>
                  <th className="px-3 py-3">Delivery</th>
                  <th className="px-3 py-3">Total</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => {
                  const isExpanded = expandedOrder === order._id;
                  const locked = isTimeLocked(order);
                  const phone = order?.delivery_address?.mobile || order?.userId?.mobile;
                  return (
                    <React.Fragment key={order._id}>
                      <tr className="hover:bg-orange-50/40">
                        <td className="px-3 py-3">
                          <button onClick={() => setExpandedOrder(isExpanded ? null : order._id)} className="rounded-full bg-slate-100 p-2 hover:bg-slate-200">
                            {isExpanded ? <FaAngleUp /> : <FaAngleDown />}
                          </button>
                        </td>
                        <td className="px-3 py-3 font-bold text-orange-700">{order.orderId || "--"}</td>
                        <td className="px-3 py-3 font-medium">{order?.userId?.name || "--"}</td>
                        <td className="px-3 py-3">{phone || "--"}</td>
                        <td className="max-w-[220px] px-3 py-3">{order?.delivery_address?.address_line || "--"}, {order?.delivery_address?.upazila || ""}, {order?.delivery_address?.city || ""}</td>
                        <td className="px-3 py-3">{money(order.subTotalAmt)}</td>
                        <td className="px-3 py-3">{Number(order.delivery_charge || 0) === 0 ? <span className="font-semibold text-emerald-600">FREE</span> : money(order.delivery_charge)}</td>
                        <td className="px-3 py-3 font-bold">{money(order.totalAmt)}</td>
                        <td className="px-3 py-3">
                          <div className="min-w-[145px]">
                            {getTimeLeft(order.createdAt) && <p className="mb-1 text-[10px] text-amber-700">{getTimeLeft(order.createdAt)} left</p>}
                            <Select
                              size="small"
                              fullWidth
                              value={order.order_status || "pending"}
                              disabled={locked || ["delivered", "return"].includes(order.order_status) || order?.userId?.isBlocked}
                              onChange={(e) => changeOrderStatus(order, e.target.value)}
                              sx={{ fontSize: 12, borderRadius: 2, backgroundColor: "white" }}
                            >
                              <MenuItem value={order.order_status}>{order.order_status}</MenuItem>
                              {(STATUS_FLOW[order.order_status] || []).map((status) => (
                                <MenuItem key={status} value={status} disabled={status === "confirm" && order?.userId?.isBlocked}>{status}</MenuItem>
                              ))}
                            </Select>
                            <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${STATUS_STYLE[order.order_status] || "bg-gray-100 text-gray-700 ring-gray-200"}`}>{order.order_status || "pending"}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "--"}</td>
                        <td className="px-3 py-3">
                          <div className="flex gap-1">
                            <button title="View order" onClick={() => openOrderDetails(order)} className="rounded-lg bg-slate-800 p-2 text-white hover:bg-slate-700"><FaEye /></button>
                            <button title="Contact customer" onClick={() => setContactOrder(contactOrder?._id === order._id ? null : order)} className="rounded-lg bg-emerald-600 p-2 text-white hover:bg-emerald-700"><FaPhone /></button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr>
                          <td colSpan={11} className="bg-slate-50 px-4 py-4">
                            <div className="overflow-x-auto rounded-xl border bg-white">
                              <table className="w-full min-w-[650px] text-xs">
                                <thead className="bg-slate-100 text-slate-600">
                                  <tr>
                                    <th className="px-3 py-2">Product ID</th>
                                    <th className="px-3 py-2">Product</th>
                                    <th className="px-3 py-2">Image</th>
                                    <th className="px-3 py-2">Qty</th>
                                    <th className="px-3 py-2">Price</th>
                                    <th className="px-3 py-2">Subtotal</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y">
                                  {(order.products || []).map((item, index) => (
                                    <tr key={`${item.productId}-${index}`}>
                                      <td className="px-3 py-2 text-orange-700">{item.productId}</td>
                                      <td className="px-3 py-2 font-medium text-blue-700">
                                        <button onClick={() => handleProductClick(item.productId)} className="text-left hover:underline">{item.productTitle}</button>
                                      </td>
                                      <td className="px-3 py-2"><img src={item.image || "/no-image.png"} alt={item.productTitle || "Product"} onClick={() => handleProductClick(item.productId)} className="h-12 w-12 cursor-pointer rounded-lg object-cover" /></td>
                                      <td className="px-3 py-2">{item.quantity}</td>
                                      <td className="px-3 py-2">{money(item.price)}</td>
                                      <td className="px-3 py-2 font-semibold">{money(Number(item.quantity || 0) * Number(item.price || 0))}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
                {!loading && filteredOrders.length === 0 && (
                  <tr><td colSpan={11} className="px-4 py-12 text-center text-gray-500">কোনো অর্ডার পাওয়া যায়নি</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col items-center justify-between gap-3 border-t p-4 sm:flex-row">
            <p className="text-xs text-gray-500">Page {currentPage} of {totalPages}</p>
            <Pagination count={totalPages} page={currentPage} onChange={(_, page) => { setCurrentPage(page); setExpandedOrder(null); }} color="primary" size="small" />
          </div>
        </section>
      </div>

  
{/* Order details dialog */}
<Dialog open={openModal} onClose={closeOrderDetails} maxWidth="md" fullWidth>
  <DialogTitle className="!font-bold">
    অর্ডারের বিস্তারিত
  </DialogTitle>

  <DialogContent dividers>
    {selectedOrder && (
      <div className="space-y-4 text-sm">

        {/* Customer Information */}
        <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
          <p><b>Order ID:</b> {selectedOrder.orderId}</p>

          <p>
            <b>তারিখ:</b>{" "}
            {selectedOrder.createdAt
              ? new Date(selectedOrder.createdAt).toLocaleString()
              : "--"}
          </p>

          <p><b>নাম:</b> {selectedOrder?.userId?.name || "--"}</p>

          <p>
            <b>ফোন:</b>{" "}
            {selectedOrder?.delivery_address?.mobile ||
              selectedOrder?.userId?.mobile || "--"}
          </p>

          <p className="sm:col-span-2">
            <b>ঠিকানা:</b>{" "}
            {selectedOrder?.delivery_address?.address_line || "--"},
            {selectedOrder?.delivery_address?.upazila || ""},
            {selectedOrder?.delivery_address?.city || ""}
          </p>

          <p><b>স্ট্যাটাস:</b> {selectedOrder.order_status}</p>

          <p>
            <b>পেমেন্ট:</b>{" "}
            {selectedOrder.payment_status || selectedOrder.paymentId || "Cash on Delivery"}
          </p>

          <p>
            <b>Delivery Type:</b>{" "}
            <span className={selectedOrder.isFreeDelivery
              ? "font-bold text-emerald-600"
              : "font-bold text-orange-600"}>
              {selectedOrder.delivery_type || "Regular Delivery"}
            </span>
          </p>
        </div>

        {/* Product Information */}
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="bg-slate-100">
              <tr>
                <th className="p-3">প্রোডাক্ট</th>
                <th className="p-3">Variant</th>
                <th className="p-3">পরিমাণ</th>
                <th className="p-3">দাম</th>
                <th className="p-3">সাবটোটাল</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {(selectedOrder.products || []).map((item, index) => (
                <tr key={index}>
                  <td className="p-3">
                    <div className="font-semibold">
                      {item.productTitle || "--"}
                    </div>
                  </td>

                  <td className="p-3">
                    <div className="font-semibold text-orange-700">
                      {item.variantValue ||
                        Object.values(item.selectedOptions || {}).filter(Boolean).join(", ") ||
                        "--"}
                    </div>

                    {Object.entries(item.selectedOptions || {}).map(
                      ([key, value]) => (
                        <div key={key} className="mt-1 text-gray-500">
                          {key}: {String(value)}
                        </div>
                      )
                    )}
                  </td>

                  <td className="p-3">{item.quantity || 0}</td>

                  <td className="p-3">{money(item.price)}</td>

                  <td className="p-3 font-semibold">
                    {money(Number(item.quantity || 0) * Number(item.price || 0))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Order Total */}
        <div className="ml-auto max-w-xs space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <b>{money(selectedOrder.subTotalAmt)}</b>
          </div>

          <div className="flex justify-between">
            <span>Delivery</span>
            <b>
              {Number(selectedOrder.delivery_charge || 0) === 0
                ? "FREE"
                : money(selectedOrder.delivery_charge)}
            </b>
          </div>

          <div className="flex justify-between border-t pt-2 text-base">
            <span>Total</span>
            <b>{money(selectedOrder.totalAmt)}</b>
          </div>
        </div>

      </div>
    )}
  </DialogContent>

  <DialogActions className="!flex-wrap !p-4">
    <Button onClick={closeOrderDetails} color="inherit">
      বন্ধ করুন
    </Button>

    <Button
      variant="contained"
      onClick={() => exportDeliveryLabel(selectedOrder)}
    >
      <FaTruck className="mr-2" /> ডেলিভারি লেবেল
    </Button>

    <Button
      variant="contained"
      color="secondary"
      onClick={() => exportOrderInvoice(selectedOrder)}
    >
      <FaFilePdf className="mr-2" /> ইনভয়েস PDF
    </Button>
  </DialogActions>
</Dialog>

    </main>
  );
};

export default Orders;
