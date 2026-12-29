
import React, { useState, useContext, useEffect, useCallback } from "react";
import DashboardBoxes from "../../Components/DashboardBoxes";
import {
  ResponsiveContainer,
  CartesianGrid,
  Tooltip,
  Legend,
  XAxis,
  YAxis,
  BarChart,
  Bar,
} from "recharts";

import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Rating from "@mui/material/Rating";
import {
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from "@mui/material";

import {
  FaPlus,
  FaAngleDown,
  FaAngleUp,
  FaRegEye,
} from "react-icons/fa";
import { FaBox, FaSearch, FaFilePdf } from "react-icons/fa";
import { FaUsers, FaChartLine } from "react-icons/fa";
import { AiOutlineEdit } from "react-icons/ai";
import { IoMdAdd, IoMdRefresh } from "react-icons/io";
import { GoTrash } from "react-icons/go";
import { MdOutlineShoppingBag, MdOutlineDateRange } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import Pagination from "@mui/material/Pagination";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/blur.css";

import { MyContext } from "../../App";
import {
  deleteData,
  editData,
  fetchDataFromApi,
} from "../../utils/api";

import SearchBox from "../../Components/SearchBox";
import pdfMake from "../../Fonts/pdfFonts.js";
import companyLogo from "../../assets/logo-base64";

const columns = [
  { id: "product", label: "PRODUCT", minWidth: 240 },
  { id: "category", label: "CATEGORY", minWidth: 130 },
  { id: "subcategory", label: "SUB CATEGORY", minWidth: 140 },
  { id: "price", label: "PRICE", minWidth: 110 },
  { id: "sale", label: "SALES", minWidth: 90 },
  { id: "rating", label: "RATING", minWidth: 110 },
  { id: "action", label: "ACTION", minWidth: 130 },
];

const money = (value) =>
  `৳ ${Number(value || 0).toLocaleString("en-BD")}`;

const Dashboard = () => {
  const context = useContext(MyContext);
  const navigate = useNavigate();

  // ==========================================
  // STATES
  // ==========================================

  const [productData, setProductData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [productCat, setProductCat] = useState("");
  const [productsubCat, setProductsubCat] = useState("");
  const [productThirdLevelCat, setProductThirdLevelCat] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [sortedIds, setSortedIds] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [orders, setOrders] = useState([]);
  const [ordersCount, setOrdersCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isOpenOrderProduct, setIsOpenOrderProduct] = useState(null);

  const [users, setUsers] = useState([]);
  const [allReviews, setAllReviews] = useState([]);
  const [allSaleAmount, setAllSaleAmount] = useState(0);
  const [chartData, setChartData] = useState([]);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [openModal, setOpenModal] = useState(false);

  const [openConfirm, setOpenConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteMode, setDeleteMode] = useState("single");

  // ==========================================
  // COMMON FUNCTIONS
  // ==========================================

  const handleProductClick = (productId) => {
    if (productId) navigate(`/product/${productId}`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-red-100 text-red-700";
      case "confirm":
        return "bg-blue-100 text-blue-700";
      case "shipped":
        return "bg-orange-100 text-orange-700";
      case "delivered":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusTimeLeft = (createdAt) => {
    if (!createdAt) return null;

    const orderTime = new Date(createdAt).getTime();
    if (Number.isNaN(orderTime)) return null;

    const remaining = 10 * 60 * 1000 - (Date.now() - orderTime);

    if (remaining <= 0) return null;

    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);

    return `${minutes}m ${seconds}s`;
  };

  // ==========================================
  // ORDER STATUS TIMER
  // ==========================================

  useEffect(() => {
    const interval = setInterval(() => {
      setOrders((previous) =>
        previous.map((order) => ({
          ...order,
          statusTimeLeft: getStatusTimeLeft(order.createdAt),
        }))
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // ==========================================
const handleChange = async (event, id) => {
  const newStatus = event.target.value;

  try {
    const res = await editData(`/order/order-status/${id}`, {
      id,
      order_status: newStatus,
    });

    console.log("STATUS UPDATE RESPONSE:", res);

    if (res?.error === false && res?.success === true) {
      context.openAlertBox("success", res?.message);

      setOrders((previous) =>
        previous.map((order) =>
          order._id === id
            ? { ...order, order_status: newStatus }
            : order
        )
      );

      await fetchOrders(currentPage);

    } else {
      context.openAlertBox(
        "error",
        res?.message || "Status update failed"
      );
    }
  } catch (error) {
    console.log("STATUS UPDATE ERROR:", error);
    context.openAlertBox(
      "error",
      error?.response?.data?.message || "Status update failed"
    );
  }
};



  // ==========================================
  // FETCH ORDERS
  // ==========================================

  const fetchOrders = useCallback(
    async (pageNumber = 1) => {
      const start = startDate
        ? `&startDate=${startDate}`
        : "";

      const end = endDate
        ? `&endDate=${endDate}`
        : "";

      try {
        const res = await fetchDataFromApi(
          `/order/order-list-admin?page=${pageNumber}&limit=8&search=${encodeURIComponent(
            searchQuery
          )}${start}${end}`
        );

        if (res?.error === false) {
          const orderList = Array.isArray(res.data)
            ? res.data
            : [];

          setOrders(orderList);
          setTotalPages(res?.totalPages || 1);

          console.log("Dashboard Orders:", orderList);
        } else {
          console.error("Order API Error:", res);
          setOrders([]);
        }
      } catch (error) {
        console.error("Dashboard order fetch error:", error);
        setOrders([]);
      }
    },
    [searchQuery, startDate, endDate]
  );

  // প্রথমবার এবং পেজ পরিবর্তনে Fetch
  useEffect(() => {
    fetchOrders(currentPage);
  }, [currentPage, fetchOrders]);

  // প্রতি ১৫ সেকেন্ডে অর্ডার Refresh
  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrders(currentPage);
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchOrders, currentPage]);

  // ==========================================
  // ORDER COUNT
  // ==========================================

  const fetchOrderCount = useCallback(async () => {
    try {
      const res = await fetchDataFromApi("/order/count");

      if (res?.error === false) {
        setOrdersCount(Number(res?.ordersCount || 0));
      }
    } catch (error) {
      console.error("Order count error:", error);
    }
  }, []);

  useEffect(() => {
    fetchOrderCount();

    const interval = setInterval(() => {
      fetchOrderCount();
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchOrderCount]);

  // ==========================================
  // FILTER ORDERS
  // ==========================================

  const filteredOrders = (orders || []).filter((order) => {
    const search = String(searchQuery || "").toLowerCase();

    return (
      String(order?.userId?.name || "").toLowerCase().includes(search) ||
      String(order?.orderId || "").toLowerCase().includes(search) ||
      String(order?.updatedAt || "").toLowerCase().includes(search) ||
      String(order?.delivery_address?.mobile || "").includes(search) ||
      String(order?.delivery_address?.address_line || "")
        .toLowerCase()
        .includes(search) ||
      String(order?.delivery_address?.city || "")
        .toLowerCase()
        .includes(search)
    );
  });

  // ==========================================
  // ORDER PAGINATION
  // ==========================================

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
    setIsOpenOrderProduct(null);
  };

  const toggleOrderProduct = (index) => {
    setIsOpenOrderProduct((previous) =>
      previous === index ? null : index
    );
  };



const STATUS_FLOW = {
  pending: ["confirm"],
  confirm: ["shipped"],
  shipped: ["delivered", "return"],
  delivered: [],
  return: [],
};

  // ==========================================
  // PRODUCT FETCH
  // ==========================================

  const getProducts = async () => {
    setLoading(true);

    try {
      const res = await fetchDataFromApi("/product/getAllProduct");

      if (res?.error === false) {
        const products = (res.products || [])
          .map((product) => ({
            ...product,
            checked: false,
          }))
          .reverse();

        setProductData(products);
        setFilteredData(products);
        setSortedIds([]);
      }
    } catch (error) {
      console.error("Product fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();
  }, [context?.isOpenFullScreenPanel]);

  // Product search
  useEffect(() => {
    const search = searchTerm.toLowerCase();

    const filtered = productData.filter((product) => {
      return (
        product.name?.toLowerCase().includes(search) ||
        product.brand?.toLowerCase().includes(search) ||
        product.catName?.toLowerCase().includes(search) ||
        product.subCat?.toLowerCase().includes(search)
      );
    });

    setFilteredData(filtered);
  }, [searchTerm, productData]);

  // ==========================================
  // PRODUCT CATEGORY FILTERS
  // ==========================================

  const fetchByCategory = async (url) => {
    setLoading(true);

    try {
      const res = await fetchDataFromApi(url);

      if (res?.error === false) {
        const products = (res.products || []).map((product) => ({
          ...product,
          checked: false,
        }));

        setProductData(products.reverse());
        setFilteredData(products.reverse());
        setSortedIds([]);
        setSearchTerm("");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeProductCat = async (event) => {
    const value = event.target.value;
    setProductCat(value);
    setProductsubCat("");
    setProductThirdLevelCat("");

    if (value) {
      await fetchByCategory(`/product/getAllProductByCatId/${value}`);
    } else {
      getProducts();
    }
  };

  const handleChangeProductsubCat = async (event) => {
    const value = event.target.value;
    setProductsubCat(value);
    setProductThirdLevelCat("");

    if (value) {
      await fetchByCategory(
        `/product/getAllProductBySubCatId/${value}`
      );
    } else if (productCat) {
      await fetchByCategory(
        `/product/getAllProductByCatId/${productCat}`
      );
    } else {
      getProducts();
    }
  };

  const handleChangeProductThirdLevelCat = async (event) => {
    const value = event.target.value;
    setProductThirdLevelCat(value);

    if (value) {
      await fetchByCategory(
        `/product/getAllProductByThirdCatId/${value}`
      );
    } else if (productsubCat) {
      await fetchByCategory(
        `/product/getAllProductBySubCatId/${productsubCat}`
      );
    } else if (productCat) {
      await fetchByCategory(
        `/product/getAllProductByCatId/${productCat}`
      );
    } else {
      getProducts();
    }
  };

  const handleRefresh = () => {
    setSearchTerm("");
    setProductCat("");
    setProductsubCat("");
    setProductThirdLevelCat("");
    setPage(0);
    getProducts();
  };

  // ==========================================
  // PRODUCT SELECTION
  // ==========================================

  const handleSelectAll = (event) => {
    const checked = event.target.checked;

    const updated = filteredData.map((product) => ({
      ...product,
      checked,
    }));

    setFilteredData(updated);

    setProductData((previous) =>
      previous.map((product) => {
        const selected = updated.find(
          (item) => item._id === product._id
        );

        return selected
          ? { ...product, checked }
          : product;
      })
    );

    setSortedIds(
      checked
        ? [
            ...new Set([
              ...sortedIds,
              ...updated.map((product) => product._id),
            ]),
          ]
        : sortedIds.filter(
            (id) => !updated.some((product) => product._id === id)
          )
    );
  };

  const handleCheckedboxChange = (event, id) => {
    const checked = event.target.checked;

    setFilteredData((previous) =>
      previous.map((product) =>
        product._id === id ? { ...product, checked } : product
      )
    );

    setProductData((previous) =>
      previous.map((product) =>
        product._id === id ? { ...product, checked } : product
      )
    );

    setSortedIds((previous) =>
      checked
        ? [...new Set([...previous, id])]
        : previous.filter((item) => item !== id)
    );
  };

  // ==========================================
  // DELETE PRODUCT
  // ==========================================

  const handleOpenConfirm = (id = null, mode = "single") => {
    setDeleteId(id);
    setDeleteMode(mode);
    setOpenConfirm(true);
  };

  const handleConfirmDelete = async () => {
    try {
      const ids =
        deleteMode === "multiple"
          ? sortedIds
          : deleteId
          ? [deleteId]
          : [];

      if (!ids.length) {
        context.openAlertBox("warning", "No product selected");
        return;
      }

      for (const id of ids) {
        await deleteData(`/product/${id}`);
      }

      context.openAlertBox("success", "Product deleted successfully");

      setSortedIds([]);
      setOpenConfirm(false);
      getProducts();
    } catch (error) {
      console.error(error);
      context.openAlertBox("error", "Product delete failed");
    }
  };

  // ==========================================
  // CHARTS AND DASHBOARD DATA
  // ==========================================

  const getChartData = async () => {
    try {
      const [usersRes, salesRes] = await Promise.all([
        fetchDataFromApi("/order/users"),
        fetchDataFromApi("/order/sales"),
      ]);

      const usersData = usersRes?.totalUsers || [];
      const salesData = salesRes?.monthlySales || [];

      const mergedData = usersData.map((item, index) => ({
        name: item.name,
        TotalUsers: item.totalUsers || 0,
        TotalSales: salesData[index]?.totalSales || 0,
      }));

      setChartData(mergedData);
    } catch (error) {
      console.error("Chart data error:", error);
    }
  };

  useEffect(() => {
    getChartData();

    fetchDataFromApi("/auth/getAllUser").then((res) => {
      if (res?.error === false) setUsers(res?.users || []);
    });

    fetchDataFromApi("/auth/getAllReviews").then((res) => {
      if (res?.error === false) setAllReviews(res?.reviews || []);
    });

    fetchDataFromApi("/order/allSales").then((res) => {
      if (res?.error === false) {
        setAllSaleAmount(res?.totalSales || 0);
      }
    });
  }, []);

  // ==========================================
  // ORDER MODAL
  // ==========================================

  const handleViewOrderDetails = (order) => {
    setSelectedOrder(order);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedOrder(null);
  };

  // ==========================================
  // PDF INVOICE
  // ==========================================

  const exportOrderInvoice = (order) => {
    if (!order) return;

    const docDefinition = {
      pageSize: "A4",
      pageMargins: [40, 60, 40, 60],
      defaultStyle: {
        font: "NotoSansBangla",
        fontSize: 11,
      },
      content: [
        {
          columns: [
            { image: companyLogo, width: 65 },
            {
              stack: [
                { text: "EnaBazar.com", style: "companyName" },
                {
                  text: "IslamPur Road, Feni, 3900",
                  fontSize: 9,
                  color: "#555",
                },
                {
                  text: "ফোন: 0167484746 | EnaBazar@gmail.com",
                  fontSize: 9,
                  color: "#555",
                },
              ],
              margin: [10, 0, 0, 0],
            },
            {
              text: "অর্ডার ইনভয়েস",
              style: "invoiceTitle",
              alignment: "right",
            },
          ],
        },
        {
          canvas: [
            {
              type: "line",
              x1: 0,
              y1: 5,
              x2: 515,
              y2: 5,
              lineWidth: 1,
            },
          ],
        },
        { text: "\n" },
        {
          columns: [
            { text: `অর্ডার আইডি: ${order?.orderId || "--"}`, bold: true },
            {
              text: `তারিখ: ${
                order?.createdAt
                  ? new Date(order.createdAt).toLocaleDateString()
                  : "--"
              }`,
              alignment: "right",
            },
          ],
        },
        { text: "\n" },
        { text: "গ্রাহকের তথ্য", style: "sectionHeader" },
        {
          table: {
            widths: ["25%", "75%"],
            body: [
              ["নাম:", order?.userId?.name || "--"],
              ["ফোন:", order?.delivery_address?.mobile || "--"],
              ["ইমেইল:", order?.userId?.email || "--"],
              [
                "ঠিকানা:",
                `${order?.delivery_address?.address_line || "--"}, ${
                  order?.delivery_address?.city || "--"
                }, ${order?.delivery_address?.state || ""}`,
              ],
              ["স্ট্যাটাস:", order?.order_status || "--"],
              ["পেমেন্ট:", order?.paymentId || "Cash on Delivery"],
            ],
          },
          layout: "noBorders",
          margin: [0, 8, 0, 15],
        },
        { text: "পণ্যের তালিকা", style: "sectionHeader" },
        {
          table: {
            headerRows: 1,
            widths: ["*", "auto", "auto", "auto"],
            body: [
              [
                { text: "প্রোডাক্ট", style: "tableHeader" },
                { text: "পরিমাণ", style: "tableHeader" },
                { text: "মূল্য", style: "tableHeader" },
                { text: "সাবটোটাল", style: "tableHeader" },
              ],
              ...(order?.products || []).map((item) => [
                item?.productTitle || "--",
                item?.quantity || 0,
                Number(item?.price || 0).toFixed(2),
                (
                  (item?.quantity || 0) * (item?.price || 0)
                ).toFixed(2),
              ]),
            ],
          },
          layout: "lightHorizontalLines",
        },
        {
          columns: [
            { text: "" },
            {
              width: "auto",
              table: {
                body: [
                  ["সাবটোটাল:", `${order?.subTotalAmt || 0} ৳`],
                  ["ডেলিভারি চার্জ:", `${order?.delivery_charge || 0} ৳`],
                  [
                    { text: "মোট:", bold: true },
                    { text: `${order?.totalAmt || 0} ৳`, bold: true },
                  ],
                ],
              },
              layout: "noBorders",
            },
          ],
          margin: [0, 15, 0, 20],
        },
        {
          text: "ধন্যবাদ আমাদের সাথে কেনাকাটা করার জন্য!",
          alignment: "center",
          color: "#16834b",
          margin: [0, 30, 0, 0],
        },
      ],
      styles: {
        companyName: {
          fontSize: 14,
          bold: true,
          color: "#172554",
        },
        invoiceTitle: {
          fontSize: 16,
          bold: true,
          color: "#e85d25",
        },
        sectionHeader: {
          fontSize: 13,
          bold: true,
          color: "#1d4ed8",
          margin: [0, 0, 0, 6],
        },
        tableHeader: {
          bold: true,
          fillColor: "#1e40af",
          color: "white",
          alignment: "center",
        },
      },
    };

    pdfMake.createPdf(docDefinition).download(
      `order-${order?._id || "invoice"}.pdf`
    );
  };

  // ==========================================
  // EXPORT ALL ORDERS PDF
  // ==========================================

  const exportAllOrderDetailsPdf = (orderList) => {
    const content = [
      {
        text: `সব অর্ডারের রিপোর্ট (${orderList.length} টি অর্ডার)`,
        fontSize: 16,
        bold: true,
        alignment: "center",
        margin: [0, 0, 0, 20],
      },
    ];

    orderList.forEach((order, index) => {
      content.push(
        {
          text: `অর্ডার #${index + 1}: ${order?.orderId || "--"}`,
          bold: true,
          fontSize: 12,
          color: "#1e40af",
          margin: [0, 12, 0, 6],
        },
        {
          table: {
            widths: ["25%", "75%"],
            body: [
              ["নাম:", order?.userId?.name || "--"],
              ["ফোন:", order?.delivery_address?.mobile || "--"],
              [
                "ঠিকানা:",
                `${order?.delivery_address?.address_line || "--"}, ${
                  order?.delivery_address?.city || ""
                }`,
              ],
              ["স্ট্যাটাস:", order?.order_status || "--"],
              [
                "তারিখ:",
                order?.createdAt
                  ? new Date(order.createdAt).toLocaleDateString()
                  : "--",
              ],
              ["পেমেন্ট:", order?.paymentId || "Cash on Delivery"],
            ],
          },
          layout: "noBorders",
        },
        {
          table: {
            headerRows: 1,
            widths: ["*", "auto", "auto", "auto"],
            body: [
              [
                { text: "প্রোডাক্ট", style: "tableHeader" },
                { text: "পরিমাণ", style: "tableHeader" },
                { text: "দাম", style: "tableHeader" },
                { text: "সাবটোটাল", style: "tableHeader" },
              ],
              ...(order?.products || []).map((product) => [
                product?.productTitle || "--",
                product?.quantity || 0,
                Number(product?.price || 0).toFixed(2),
                (
                  (product?.quantity || 0) *
                  (product?.price || 0)
                ).toFixed(2),
              ]),
            ],
          },
          layout: "lightHorizontalLines",
          margin: [0, 8, 0, 8],
        },
        {
          text: `সাবটোটাল: ${order?.subTotalAmt || 0} ৳     ডেলিভারি: ${
            order?.delivery_charge || 0
          } ৳     মোট: ${order?.totalAmt || 0} ৳`,
          bold: true,
          alignment: "right",
          margin: [0, 4, 0, 12],
        }
      );
    });

    const docDefinition = {
      pageSize: "A4",
      pageMargins: [25, 30, 25, 30],
      defaultStyle: {
        font: "NotoSansBangla",
        fontSize: 9,
      },
      content,
      styles: {
        tableHeader: {
          bold: true,
          fillColor: "#1e40af",
          color: "white",
          alignment: "center",
        },
      },
    };

    pdfMake.createPdf(docDefinition).download("All_Orders_List.pdf");
  };

  // ==========================================
  // DELIVERY LABEL
  // ==========================================

  const exportDeliveryLabel = (order) => {
    if (!order) return;

    const docDefinition = {
      pageSize: { width: 300, height: 230 },
      pageMargins: [15, 15, 15, 15],
      defaultStyle: {
        font: "NotoSansBangla",
        fontSize: 10,
      },
      content: [
        {
          columns: [
            { image: companyLogo, width: 40 },
            {
              stack: [
                { text: "EnaBazar.com", bold: true, fontSize: 12 },
                {
                  text: "IslamPur Road, Feni, 3900",
                  fontSize: 8,
                  color: "#555",
                },
                {
                  text: "ফোন: 0167484746",
                  fontSize: 8,
                  color: "#555",
                },
              ],
              margin: [5, 0, 0, 0],
            },
          ],
        },
        { text: "\n" },
        {
          text: "ডেলিভারি ঠিকানা",
          alignment: "center",
          bold: true,
          fontSize: 12,
          margin: [0, 0, 0, 10],
        },
        {
          table: {
            widths: ["25%", "75%"],
            body: [
              ["নাম:", order?.userId?.name || "--"],
[
  "ফোন:",
  order?.delivery_address?.mobile ||
  order?.userId?.mobile ||
  "--"
],
              [
                "ঠিকানা:",
                `${order?.delivery_address?.address_line || "--"}, ${
                  order?.delivery_address?.city || ""
                }`,
              ],
              ["পেমেন্ট:", order?.paymentId || "Cash on Delivery"],
              ["মোট:", `${order?.totalAmt || 0} ৳`],
            ],
          },
          layout: "noBorders",
        },
        {
          text: "আপনার ক্রয়ের জন্য ধন্যবাদ!",
          fontSize: 8,
          color: "#666",
          alignment: "center",
          margin: [0, 18, 0, 0],
        },
      ],
    };

    pdfMake.createPdf(docDefinition).open();
  };

  // ==========================================
  // PAGINATION
  // ==========================================

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(Number(event.target.value));
    setPage(0);
  };

  const openAddProduct = () => {
    context.setIsOpenFullScreenPanel({
      open: true,
      model: "Add Product",
    });
  };

  // ==========================================
  // UI
  // ==========================================

  return (
<div className="dashboard-premium w-full min-h-screen bg-[#f6f8fc] p-3 sm:p-5 lg:p-7 space-y-7">
      {/* ================= HEADER ================= */}

<div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#172554] via-[#1e40af] to-[#2563eb] p-6 sm:p-9 text-white shadow-[0_15px_40px_rgba(37,99,235,0.16)]">
        <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="absolute right-32 -bottom-24 h-48 w-48 rounded-full bg-white/10" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="mb-2 text-sm font-medium text-blue-100">
              ENABAZAR ADMINISTRATION
            </p>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold">
              স্বাগতম, {context?.userData?.name || "User"}!
            </h1>

          

            <Button
              onClick={openAddProduct}
              variant="contained"
              startIcon={<FaPlus />}
              sx={{
                mt: 3,
                backgroundColor: "#ffffff",
                color: "#17458b",
                fontWeight: 700,
                borderRadius: "10px",
                px: 3,
                py: 1.2,
                "&:hover": {
                  backgroundColor: "#eaf1ff",
                },
              }}
            >
              Add New Product
            </Button>
          </div>

          <div className="hidden md:flex items-center justify-center">
            <img
              src="/logo.png"
              alt="EnaBazar"
              className="w-40 lg:w-52 object-contain drop-shadow-xl"
            />
          </div>
        </div>
      </div>

      {/* ================= STATISTICS ================= */}

      <div className="rounded-2xl">
        <DashboardBoxes
          orders={ordersCount}
          products={productData?.length || 0}
          totalsSalesAmount={allSaleAmount}
          users={users?.length || 0}
          reviews={allReviews?.length || 0}
          category={context?.catData?.length || 0}
        />
      </div>

      {/* ================= PRODUCT SECTION ================= */}

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                <FaBox size={19} />
              </div>
              <h2 className="text-xl font-bold text-gray-800">
                Product Management
              </h2>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              আপনার স্টোরের সকল পণ্য পরিচালনা করুন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={handleRefresh}
              variant="outlined"
              startIcon={<IoMdRefresh />}
              sx={{ borderRadius: "9px", textTransform: "none" }}
            >
              Refresh
            </Button>

            {sortedIds.length > 0 && (
              <Button
                onClick={() => handleOpenConfirm(null, "multiple")}
                color="error"
                variant="outlined"
                startIcon={<GoTrash />}
                sx={{ borderRadius: "9px", textTransform: "none" }}
              >
                Delete ({sortedIds.length})
              </Button>
            )}

            <Button
              onClick={openAddProduct}
              variant="contained"
              startIcon={<IoMdAdd />}
              sx={{
                borderRadius: "9px",
                textTransform: "none",
                backgroundColor: "#2563eb",
              }}
            >
              Add Product
            </Button>
          </div>
        </div>

        {/* PRODUCT FILTERS */}

        <div className="grid grid-cols-1 gap-4 bg-gray-50/70 p-5 sm:grid-cols-2 xl:grid-cols-4">

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">
              Category
            </label>
            <Select
              fullWidth
              size="small"
              value={productCat}
              onChange={handleChangeProductCat}
              displayEmpty
              sx={{ backgroundColor: "white", borderRadius: "9px" }}
            >
              <MenuItem value="">All Categories</MenuItem>
              {context.catData?.map((cat) => (
                <MenuItem key={cat._id} value={cat._id}>
                  {cat.name}
                </MenuItem>
              ))}
            </Select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">
              Sub Category
            </label>
            <Select
              fullWidth
              size="small"
              value={productsubCat}
              onChange={handleChangeProductsubCat}
              displayEmpty
              sx={{ backgroundColor: "white", borderRadius: "9px" }}
            >
              <MenuItem value="">All Sub Categories</MenuItem>
              {context.catData?.flatMap((cat) =>
                cat.children?.map((sub) => (
                  <MenuItem key={sub._id} value={sub._id}>
                    {sub.name}
                  </MenuItem>
                ))
              )}
            </Select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">
              Third Level Category
            </label>
            <Select
              fullWidth
              size="small"
              value={productThirdLevelCat}
              onChange={handleChangeProductThirdLevelCat}
              displayEmpty
              sx={{ backgroundColor: "white", borderRadius: "9px" }}
            >
              <MenuItem value="">All Third Categories</MenuItem>
              {context.catData?.flatMap((cat) =>
                cat.children?.flatMap((sub) =>
                  sub.children?.map((third) => (
                    <MenuItem key={third._id} value={third._id}>
                      {third.name}
                    </MenuItem>
                  ))
                )
              )}
            </Select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">
              Search Product
            </label>
            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search product..."
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setPage(0);
                }}
                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        {/* PRODUCT TABLE */}

        {loading ? (
          <div className="flex justify-center py-16">
            <CircularProgress />
          </div>
        ) : (
          <>
            <TableContainer sx={{ maxHeight: 500 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell
                      sx={{
                        backgroundColor: "#f8fafc",
                        fontWeight: 700,
                      }}
                    >
                      <Checkbox
                        size="small"
                        checked={
                          filteredData.length > 0 &&
                          filteredData.every((item) => item.checked)
                        }
                        indeterminate={
                          filteredData.some((item) => item.checked) &&
                          !filteredData.every((item) => item.checked)
                        }
                        onChange={handleSelectAll}
                      />
                    </TableCell>

                    {columns.map((column) => (
                      <TableCell
                        key={column.id}
                        sx={{
                          minWidth: column.minWidth,
                          backgroundColor: "#f8fafc",
                          fontWeight: 700,
                          color: "#475569",
                          fontSize: "11px",
                          letterSpacing: ".5px",
                        }}
                      >
                        {column.label}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        <div className="py-12 text-gray-400">
                          <FaBox className="mx-auto mb-3 text-4xl" />
                          <p className="font-semibold">No Products Found</p>
                          <p className="mt-1 text-xs">
                            নতুন পণ্য যোগ করুন অথবা সার্চ পরিবর্তন করুন।
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredData
                      .slice(
                        page * rowsPerPage,
                        page * rowsPerPage + rowsPerPage
                      )
                      .map((product) => (
                        <TableRow
                          key={product._id}
                          hover
                          sx={{
                            "&:hover": {
                              backgroundColor: "#f8fbff",
                            },
                          }}
                        >
                          <TableCell>
                            <Checkbox
                              size="small"
                              checked={Boolean(product.checked)}
                              onChange={(event) =>
                                handleCheckedboxChange(
                                  event,
                                  product._id
                                )
                              }
                            />
                          </TableCell>

                          <TableCell>
                            <div className="flex w-[240px] items-center gap-3">
                              <Link
                                to={`/product/${product._id}`}
                                className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50"
                              >
                                <LazyLoadImage
                                  src={
                                    product?.images?.[0] ||
                                    "/placeholder.jpg"
                                  }
                                  alt={product.name}
                                  effect="blur"
                                  className="h-full w-full object-cover"
                                />
                              </Link>

                              <div className="min-w-0">
                                <Link
                                  to={`/product/${product._id}`}
                                  className="line-clamp-2 text-sm font-semibold text-gray-800 hover:text-blue-600"
                                >
                                  {product.name}
                                </Link>
                                <p className="mt-1 text-xs text-gray-400">
                                  {product.brand || "No brand"}
                                </p>
                              </div>
                            </div>
                          </TableCell>

                          <TableCell>
                            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                              {product.catName || "--"}
                            </span>
                          </TableCell>

                          <TableCell className="text-sm text-gray-600">
                            {product.subCat || "--"}
                          </TableCell>

                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <span className="text-xs text-gray-400 line-through">
                                {money(product.price)}
                              </span>
                              <span className="text-sm font-bold text-blue-700">
                                {money(product.oldPrice)}
                              </span>
                            </div>
                          </TableCell>

                          <TableCell>
                            <span className="text-sm font-semibold text-gray-700">
                              {product.sale || 0}
                            </span>
                            <span className="ml-1 text-xs text-gray-400">
                              sales
                            </span>
                          </TableCell>

                          <TableCell>
                            <Rating
                              size="small"
                              value={Number(product.Rating || 0)}
                              readOnly
                            />
                          </TableCell>

                          <TableCell>
                            <div className="flex items-center gap-1">
                              <button
                                title="Edit Product"
                                onClick={() =>
                                  context.setIsOpenFullScreenPanel({
                                    open: true,
                                    model: "Edit Product",
                                    id: product._id,
                                  })
                                }
                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-600 hover:text-white"
                              >
                                <AiOutlineEdit size={17} />
                              </button>

                              <Link
                                title="View Product"
                                to={`/product/${product._id}`}
                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-600 transition hover:bg-green-600 hover:text-white"
                              >
                                <FaRegEye size={15} />
                              </Link>

                              <button
                                title="Delete Product"
                                onClick={() =>
                                  handleOpenConfirm(
                                    product._id,
                                    "single"
                                  )
                                }
                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-500 transition hover:bg-red-500 hover:text-white"
                              >
                                <GoTrash size={16} />
                              </button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50, 100]}
              component="div"
              count={filteredData.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </section>

      {/* ================= RECENT ORDERS ================= */}

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-orange-50 p-2.5 text-orange-600">
                <MdOutlineShoppingBag size={22} />
              </div>
              <h2 className="text-xl font-bold text-gray-800">
                Recent Orders
              </h2>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              এই পৃষ্ঠায় মোট{" "}
              <span className="font-bold text-blue-600">
                {filteredOrders.length}
              </span>{" "}
              টি অর্ডার রয়েছে।
            </p>
          </div>

          <div className="w-full xl:w-80">
            <SearchBox
              searchQuery={searchQuery}
              setSearchQuery={(value) => {
                setSearchQuery(value);
                setCurrentPage(1);
              }}
              resetPage={(value) => setCurrentPage(value)}
            />
          </div>
        </div>

        {/* ORDER FILTERS */}

        <div className="flex flex-col gap-3 bg-gray-50/70 p-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <label className="mb-2 flex items-center gap-1 text-xs font-semibold text-gray-500">
                <MdOutlineDateRange />
                START DATE
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(event) => {
                  setStartDate(event.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-1 text-xs font-semibold text-gray-500">
                <MdOutlineDateRange />
                END DATE
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(event) => {
                  setEndDate(event.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <Button
              variant="outlined"
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setCurrentPage(1);
              }}
              sx={{
                height: "40px",
                borderRadius: "9px",
                textTransform: "none",
              }}
            >
              Clear Filters
            </Button>
          </div>

          <Button
            variant="contained"
            startIcon={<FaFilePdf />}
            onClick={() => exportAllOrderDetailsPdf(orders)}
            sx={{
              height: "40px",
              borderRadius: "9px",
              backgroundColor: "#dc2626",
              textTransform: "none",
            }}
          >
            Export Orders PDF
          </Button>
        </div>

        {/* ORDER TABLE */}

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-[#f8fafc] text-[11px] uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-4">Details</th>
                <th className="px-4 py-4">Order ID</th>
                <th className="px-4 py-4">Payment</th>
                <th className="px-4 py-4">Customer</th>
                <th className="px-4 py-4">Phone</th>
                <th className="px-4 py-4">Subtotal</th>
                <th className="px-4 py-4">Delivery</th>
                <th className="px-4 py-4">Total</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Date</th>
                <th className="px-4 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan="11"
                    className="py-14 text-center text-gray-400"
                  >
                    <MdOutlineShoppingBag className="mx-auto mb-3 text-4xl" />
                    কোনো অর্ডার পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                
                filteredOrders.map((order, index) => (
                  <React.Fragment key={order?._id || order?.orderId}>
                    <tr className="transition hover:bg-blue-50/40">
                      <td className="px-4 py-4">
                        <button
                          onClick={() => toggleOrderProduct(index)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition hover:bg-blue-600 hover:text-white"
                        >
                          {isOpenOrderProduct === index ? (
                            <FaAngleUp />
                          ) : (
                            <FaAngleDown />
                          )}
                        </button>
                      </td>

                      <td className="px-4 py-4 font-bold text-blue-600">
                        {order?.orderId || "--"}
                      </td>

                      <td className="px-4 py-4 text-xs text-gray-600">
                        {order?.paymentId || "Cash on Delivery"}
                      </td>

                      <td className="px-4 py-4 font-semibold text-gray-800">
                        {order?.userId?.name || "--"}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {order?.delivery_address?.mobile ||
                          order?.userId?.mobile ||
                          "--"}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {money(order?.subTotalAmt)}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {money(order?.delivery_charge)}
                      </td>

                      <td className="px-4 py-4 font-bold text-gray-900">
                        {money(order?.totalAmt)}
                      </td>

                      <td className="px-4 py-4">
                        <div className="min-w-[125px]">
                          {order.statusTimeLeft && (
                            <p className="mb-1 text-[10px] font-semibold text-red-500">
                              Change after {order.statusTimeLeft}
                            </p>
                          )}

                          <Select
                            size="small"
                            fullWidth
                            value={order?.order_status || "pending"}
                            onChange={(event) =>
                              handleChange(event, order?._id)
                            }
                     disabled={
  ["delivered", "return"].includes(order?.order_status) ||
  Date.now() -
    new Date(order?.createdAt).getTime() <
    10 * 60 * 1000
}
                            sx={{
                              fontSize: "11px",
                              borderRadius: "8px",
                              backgroundColor:
                                order?.order_status === "pending"
                                  ? "#fef2f2"
                                  : order?.order_status === "confirm"
                                  ? "#eff6ff"
                                  : order?.order_status === "shipped"
                                  ? "#fff7ed"
                                  : "#f0fdf4",
                              "& fieldset": {
                                border: "none",
                              },
                            }}
                          >
                 <MenuItem value={order?.order_status || "pending"} disabled>
  {(order?.order_status || "pending").charAt(0).toUpperCase() +
    (order?.order_status || "pending").slice(1)}
</MenuItem>

{(STATUS_FLOW[order?.order_status] || []).map((status) => (
  <MenuItem key={status} value={status}>
    {status.charAt(0).toUpperCase() + status.slice(1)}
  </MenuItem>
))}
                          </Select>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-500">
                        {order?.createdAt
                          ? new Date(order.createdAt).toLocaleDateString()
                          : "--"}
                      </td>

                      <td className="px-4 py-4">
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleViewOrderDetails(order)}
                          sx={{
                            borderRadius: "8px",
                            textTransform: "none",
                          }}
                        >
                          View
                        </Button>
                      </td>
                    </tr>

                    {/* EXPANDED PRODUCTS */}

                    {isOpenOrderProduct === index && (
                      <tr>
                        <td colSpan="11" className="bg-slate-50 p-4">
                          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
                            <table className="w-full min-w-[700px] text-left text-xs">
                              <thead className="bg-gray-100 text-gray-600">
                                <tr>
                                  <th className="px-4 py-3">Product ID</th>
                                  <th className="px-4 py-3">Product</th>
                                  <th className="px-4 py-3">Image</th>
                                  <th className="px-4 py-3">Quantity</th>
                                  <th className="px-4 py-3">Price</th>
                                  <th className="px-4 py-3">Subtotal</th>
                                </tr>
                              </thead>

                              <tbody className="divide-y divide-gray-100">
                                {(order?.products || []).map(
                                  (item, itemIndex) => (
                                    <tr key={item?._id || itemIndex}>
                                      <td className="px-4 py-3 text-blue-600">
                                        {String(
                                          item?.productId?._id ||
                                            item?.productId ||
                                            "--"
                                        )}
                                      </td>

                                      <td
                                        className="cursor-pointer px-4 py-3 font-semibold text-gray-700 hover:text-blue-600"
                                        onClick={() =>
                                          handleProductClick(
                                            item?.productId?._id ||
                                              item?.productId
                                          )
                                        }
                                      >
                                        {item?.productTitle || "--"}
                                      </td>

                                      <td className="px-4 py-3">
                                        <img
                                          src={
                                            item?.image || "/no-image.png"
                                          }
                                          alt={item?.productTitle || "Product"}
                                          className="h-12 w-12 cursor-pointer rounded-lg border object-cover"
                                          onClick={() =>
                                            handleProductClick(
                                              item?.productId?._id ||
                                                item?.productId
                                            )
                                          }
                                        />
                                      </td>

                                      <td className="px-4 py-3">
                                        {item?.quantity || 0}
                                      </td>

                                      <td className="px-4 py-3">
                                        {money(item?.price)}
                                      </td>

                                      <td className="px-4 py-3 font-bold">
                                        {money(
                                          (item?.quantity || 0) *
                                            (item?.price || 0)
                                        )}
                                      </td>
                                    </tr>
                                  )
                                )}
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end border-t border-gray-100 p-4">
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={handlePageChange}
            color="primary"
            size="medium"
          />
        </div>
      </section>

      {/* ================= ORDER DETAILS MODAL ================= */}

      <Dialog
        open={openModal}
        onClose={handleCloseModal}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "18px",
            overflow: "hidden",
          },
        }}
      >
        <DialogTitle className="!bg-slate-50 !font-bold">
          <div className="flex items-center justify-between">
            <span>অর্ডারের বিস্তারিত</span>
            <span className="text-sm font-semibold text-blue-600">
              {selectedOrder?.orderId || ""}
            </span>
          </div>
        </DialogTitle>

        <DialogContent dividers>
          {selectedOrder && (
            <div className="space-y-5 py-2 text-sm">

              <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-400">CUSTOMER NAME</p>
                  <p className="mt-1 font-bold text-gray-800">
                    {selectedOrder?.userId?.name || "--"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">PHONE</p>
                  <p className="mt-1 font-bold text-gray-800">
                  {selectedOrder?.delivery_address?.mobile ||
 selectedOrder?.userId?.mobile ||
 "--"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">DELIVERY ADDRESS</p>
                  <p className="mt-1 font-semibold text-gray-800">
                    {selectedOrder?.delivery_address?.address_line || "--"},{" "}
                    {selectedOrder?.delivery_address?.city || ""}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">ORDER STATUS</p>
                  <span
                    className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold ${getStatusColor(
                      selectedOrder?.order_status
                    )}`}
                  >
                    {selectedOrder?.order_status || "--"}
                  </span>
                </div>

                <div>
                  <p className="text-xs text-gray-400">PAYMENT</p>
                  <p className="mt-1 font-semibold">
                    {selectedOrder?.paymentId || "Cash on Delivery"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">ORDER DATE</p>
                  <p className="mt-1 font-semibold">
                    {selectedOrder?.createdAt
                      ? new Date(
                          selectedOrder.createdAt
                        ).toLocaleString()
                      : "--"}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-bold text-gray-800">
                  অর্ডারকৃত পণ্য
                </h3>
{/* Product Information */}
<div className="overflow-x-auto rounded-xl border">
  <table className="w-full min-w-[650px] text-left text-xs">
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
                Object.values(item.selectedOptions || {})
                  .filter(Boolean)
                  .join(", ") ||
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
            {money(
              Number(item.quantity || 0) *
              Number(item.price || 0)
            )}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
             
              </div>

              <div className="ml-auto max-w-xs space-y-2 rounded-xl bg-slate-50 p-4">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>{money(selectedOrder?.subTotalAmt)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Delivery Charge</span>
                  <span>{money(selectedOrder?.delivery_charge)}</span>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold text-blue-700">
                  <span>Total</span>
                  <span>{money(selectedOrder?.totalAmt)}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>

        <DialogActions className="!flex-wrap !gap-2 !p-4">
          <Button onClick={handleCloseModal} color="inherit">
            বন্ধ করুন
          </Button>

          <Button
            variant="outlined"
            onClick={() => exportDeliveryLabel(selectedOrder)}
          >
            ডেলিভারি লেবেল
          </Button>

          <Button
            variant="contained"
            onClick={() => {
              exportOrderInvoice(selectedOrder);
              handleCloseModal();
            }}
          >
            ডাউনলোড ইনভয়েস
          </Button>
        </DialogActions>
      </Dialog>

      {/* ================= ANALYTICS ================= */}

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="border-b border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <FaChartLine size={20} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-800">
                Store Analytics
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Monthly users and sales performance
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 xl:grid-cols-2">

          {/* USERS CHART */}

          <div className="rounded-xl border border-gray-100 p-4">
            <div className="mb-5 flex items-center gap-2">
              <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                <FaUsers />
              </div>
              <div>
                <h3 className="font-bold text-gray-800">
                  Total Users
                </h3>
                <p className="text-xs text-gray-400">
                  Monthly user statistics
                </p>
              </div>
            </div>

            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={chartData}
                  margin={{
                    top: 5,
                    right: 10,
                    left: -15,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e9eef5"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="TotalUsers"
                    name="Users"
                    fill="#2563eb"
                    radius={[5, 5, 0, 0]}
                    barSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[260px] items-center justify-center text-sm text-gray-400">
                No users data available
              </div>
            )}
          </div>

          {/* SALES CHART */}

          <div className="rounded-xl border border-gray-100 p-4">
            <div className="mb-5 flex items-center gap-2">
              <div className="rounded-lg bg-green-50 p-2 text-green-600">
                <FaChartLine />
              </div>
              <div>
                <h3 className="font-bold text-gray-800">
                  Total Sales
                </h3>
                <p className="text-xs text-gray-400">
                  Monthly sales performance
                </p>
              </div>
            </div>

            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={chartData}
                  margin={{
                    top: 5,
                    right: 10,
                    left: -15,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e9eef5"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="TotalSales"
                    name="Sales"
                    fill="#16a34a"
                    radius={[5, 5, 0, 0]}
                    barSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[260px] items-center justify-center text-sm text-gray-400">
                No sales data available
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= DELETE CONFIRMATION ================= */}

      <Dialog
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
        PaperProps={{
          sx: {
            borderRadius: "16px",
            maxWidth: "400px",
          },
        }}
      >
        <DialogTitle className="!font-bold">
          Confirm Delete
        </DialogTitle>

        <DialogContent>
          <DialogContentText className="!text-sm">
            আপনি কি নিশ্চিত যে{" "}
            {deleteMode === "multiple"
              ? "নির্বাচিত সব প্রোডাক্ট"
              : "এই প্রোডাক্ট"}{" "}
            ডিলিট করতে চান? এই কাজটি আর ফিরিয়ে আনা যাবে না।
          </DialogContentText>
        </DialogContent>

        <DialogActions className="!p-4">
          <Button
            onClick={() => setOpenConfirm(false)}
            color="inherit"
          >
            Cancel
          </Button>

          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            sx={{ borderRadius: "8px" }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

    </div>
  );
};

export default Dashboard;
