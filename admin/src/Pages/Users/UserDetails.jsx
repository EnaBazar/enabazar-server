
import React, { useContext, useEffect, useState, useMemo } from "react";
import Button from "@mui/material/Button";
import TablePagination from "@mui/material/TablePagination";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import CircularProgress from "@mui/material/CircularProgress";
import { Box, Typography } from "@mui/material";

import {
  FiUsers,
  FiUserCheck,
  FiUserX,
  FiSearch,
  FiMapPin,
  FiChevronDown,
  FiChevronUp,
  FiMessageSquare,
  FiSend,
  FiPhone,
  FiMail,
  FiCalendar,
  FiShoppingBag,
  FiPrinter,
  FiX,
} from "react-icons/fi";

import { GoTrash } from "react-icons/go";
import { MyContext } from "../../App";
import { fetchDataFromApi, deleteData } from "../../utils/api";

const UserDetails = () => {
  const { openAlertBox } = useContext(MyContext);

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [blockedPage, setBlockedPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);

  const [selectedCities, setSelectedCities] = useState([]);
  const [expandedCities, setExpandedCities] = useState([]);
  const [customMessage, setCustomMessage] = useState("");
  const [sendingSMS, setSendingSMS] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch Users
  const getUsers = async () => {
    try {
      setLoading(true);

      const res = await fetchDataFromApi("/auth/getAllUser");

      if (res?.success) {
        setUsers(Array.isArray(res.users) ? res.users : []);
      } else {
        setUsers([]);
      }
    } catch (error) {
      openAlertBox("error", "Users fetch করতে সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUsers();
  }, []);

  // Search
  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return users;

    return users.filter((user) => {
      const name = user.name || "";
      const email = user.email || "";
      const mobile = String(user.mobile || "");

      const addrString =
        user.address_details
          ?.map((a) => `${a.city || ""} ${a.upazila || ""}`)
          .join(" ") || "";

      return (
        name.toLowerCase().includes(term) ||
        email.toLowerCase().includes(term) ||
        mobile.includes(term) ||
        addrString.toLowerCase().includes(term)
      );
    });
  }, [users, search]);

  // Active / Blocked
  const activeUsers = useMemo(
    () => filteredUsers.filter((u) => !u.isBlocked),
    [filteredUsers]
  );

  const blockedUsers = useMemo(
    () => filteredUsers.filter((u) => u.isBlocked),
    [filteredUsers]
  );

  // City Statistics
  const cityStats = useMemo(() => {
    const stats = {};

    filteredUsers.forEach((user) => {
      user.address_details?.forEach((addr) => {
        const city = addr.city || "Unknown";
        const upazila = addr.upazila || "Unknown";

        if (!stats[city]) stats[city] = {};
        if (!stats[city][upazila]) stats[city][upazila] = 0;

        stats[city][upazila] += 1;
      });
    });

    return stats;
  }, [filteredUsers]);

  const selectedCustomerCount = useMemo(() => {
    const mobiles = new Set();

    filteredUsers.forEach((user) => {
      user.address_details?.forEach((addr) => {
        if (selectedCities.includes(addr.city) && user.mobile) {
          mobiles.add(user.mobile);
        }
      });
    });

    return mobiles.size;
  }, [filteredUsers, selectedCities]);

  // City Selection
  const toggleCitySelection = (city) => {
    setSelectedCities((prev) =>
      prev.includes(city)
        ? prev.filter((c) => c !== city)
        : [...prev, city]
    );
  };

  const toggleCityExpansion = (city) => {
    setExpandedCities((prev) =>
      prev.includes(city)
        ? prev.filter((c) => c !== city)
        : [...prev, city]
    );
  };

  // Send SMS
  const sendCustomSMS = async () => {
    if (!customMessage.trim()) {
      openAlertBox("error", "Please enter a message before sending.");
      return;
    }

    if (selectedCities.length === 0) {
      openAlertBox("error", "Please select at least one city.");
      return;
    }

    let smsList = [];

    filteredUsers.forEach((user) => {
      user.address_details?.forEach((addr) => {
        if (selectedCities.includes(addr.city) && user.mobile) {
          smsList.push({
            mobile: user.mobile,
            message: `Dear ${user.name || "Customer"}, ${customMessage}`,
          });
        }
      });
    });

    const uniqueMap = new Map();

    smsList.forEach((item) => {
      if (!uniqueMap.has(item.mobile)) {
        uniqueMap.set(item.mobile, item);
      }
    });

    smsList = Array.from(uniqueMap.values());

    if (smsList.length === 0) {
      openAlertBox("error", "No users found.");
      return;
    }

    try {
      setSendingSMS(true);

      const res = await fetch(
        "https://api.inabazar.com/promosms/sendBulkSMS",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ smsList }),
        }
      );

      const data = await res.json();

      if (data.success) {
        openAlertBox(
          "success",
          data.message || `SMS sent successfully (${smsList.length})`
        );

        setCustomMessage("");
      } else {
        openAlertBox("error", data.message || "SMS failed");
      }
    } catch (error) {
      openAlertBox("error", "Network error. Please try again.");
    } finally {
      setSendingSMS(false);
    }
  };

  // Delete Confirmation
  const handleDelete = (id) => {
    setDeleteUserId(id);
    setDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!deleteUserId) return;

    try {
      setDeleting(true);

      await deleteData(`/auth/${deleteUserId}`);

      setUsers((prev) =>
        prev.filter((user) => user._id !== deleteUserId)
      );

      if (selectedUser?._id === deleteUserId) {
        setSelectedUser(null);
      }

      openAlertBox("success", "User Deleted Successfully");

      setDeleteDialog(false);
      setDeleteUserId(null);
    } catch (error) {
      openAlertBox("error", "Delete করতে সমস্যা হয়েছে");
    } finally {
      setDeleting(false);
    }
  };

  // Pagination
  const handleChangePage = (event, newPage) => setPage(newPage);

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
    setBlockedPage(0);
  };

  // User Details Modal
  const handleOpenModal = async (user) => {
    setLoadingOrders(true);

    setSelectedUser({
      ...user,
      orders: [],
    });

    try {
      const res = await fetchDataFromApi(`/order/user-orders/${user._id}`);

      setSelectedUser((prev) =>
        prev?._id === user._id
          ? { ...prev, orders: res?.orders || [] }
          : prev
      );
    } catch (error) {
      openAlertBox("error", "Orders load করতে সমস্যা হয়েছে");
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleCloseModal = () => setSelectedUser(null);

  // Print
  const handlePrint = () => {
    window.print();
  };

  const formatDate = (date) => {
    if (!date) return "--";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getOrderStatus = (status) => {
    const styles = {
      pending: "bg-amber-50 text-amber-700",
      confirm: "bg-blue-50 text-blue-700",
      shipped: "bg-purple-50 text-purple-700",
      delivered: "bg-green-50 text-green-700",
      return: "bg-red-50 text-red-700",
    };

    const labels = {
      pending: "Pending",
      confirm: "Confirmed",
      shipped: "Shipped",
      delivered: "Delivered",
      return: "Returned",
    };

    return (
      <span
        className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold ${
          styles[status] || "bg-gray-100 text-gray-600"
        }`}
      >
        {labels[status] || status || "Unknown"}
      </span>
    );
  };

  const totalOrders = selectedUser?.orders?.length || 0;

  const totalOrderAmount =
    selectedUser?.orders?.reduce(
      (sum, order) => sum + Number(order.totalAmt || 0),
      0
    ) || 0;

  return (
    <section className="w-full py-6 px-2 sm:px-5 lg:px-7 bg-[#f8fafc] min-h-screen text-sm">

      <div className="max-w-[1600px] mx-auto flex flex-col gap-6">

        {/* PAGE HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Customer Management
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Manage customers, locations and promotional campaigns.
            </p>
          </div>

          <div className="text-xs text-gray-500 bg-white border rounded-xl px-4 py-3">
            <span className="font-semibold text-gray-800">
              InaBazar
            </span>
            <span className="mx-2">/</span>
            Customer Management
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

          <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <FiUsers size={23} />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Total Customers</p>
              <h2 className="text-2xl font-bold text-gray-800">
                {filteredUsers.length}
              </h2>
            </div>
          </div>

          <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <FiUserCheck size={23} />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Active Customers</p>
              <h2 className="text-2xl font-bold text-green-600">
                {activeUsers.length}
              </h2>
            </div>
          </div>

          <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <FiUserX size={23} />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Blocked Customers</p>
              <h2 className="text-2xl font-bold text-red-600">
                {blockedUsers.length}
              </h2>
            </div>
          </div>

        </div>

        {/* CITY STATISTICS + SMS */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

          {/* CITY STATISTICS */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

            <div className="px-5 py-4 border-b flex items-center justify-between">
              <div>
                <h2 className="font-bold text-gray-800 flex items-center gap-2">
                  <FiMapPin className="text-orange-500" />
                  Customer Locations
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  Select cities for promotional SMS
                </p>
              </div>

              <span className="bg-orange-50 text-orange-600 px-3 py-1.5 rounded-full text-xs font-bold">
                {Object.keys(cityStats).length} Cities
              </span>
            </div>

            <div className="p-4">
              {Object.keys(cityStats).length === 0 ? (
                <p className="text-center py-8 text-gray-400">
                  No location data available
                </p>
              ) : (
                <div className="flex flex-col gap-2 max-h-[350px] overflow-y-auto pr-1">

                  {Object.entries(cityStats)
                    .sort((a, b) => a[0].localeCompare(b[0]))
                    .map(([city, upazilas]) => {
                      const total = Object.values(upazilas).reduce(
                        (a, b) => a + b,
                        0
                      );

                      const expanded = expandedCities.includes(city);
                      const selected = selectedCities.includes(city);

                      return (
                        <div
                          key={city}
                          className={`border rounded-xl overflow-hidden transition ${
                            selected
                              ? "border-orange-300 bg-orange-50/40"
                              : "border-gray-100"
                          }`}
                        >
                          <div className="flex items-center justify-between px-3 py-3">

                            <label className="flex items-center gap-3 cursor-pointer flex-1">
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={() => toggleCitySelection(city)}
                                className="w-4 h-4 accent-orange-500"
                              />

                              <span className="font-semibold text-gray-700">
                                {city}
                              </span>

                              <span className="text-[11px] bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                                {total} Customers
                              </span>
                            </label>

                            <button
                              type="button"
                              onClick={() => toggleCityExpansion(city)}
                              className="w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-500 flex items-center justify-center"
                            >
                              {expanded ? (
                                <FiChevronUp />
                              ) : (
                                <FiChevronDown />
                              )}
                            </button>
                          </div>

                          {expanded && (
                            <div className="px-4 pb-3 pt-1 border-t border-gray-100">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {Object.entries(upazilas).map(
                                  ([upazila, count]) => (
                                    <div
                                      key={upazila}
                                      className="flex justify-between bg-white border border-gray-100 rounded-lg px-3 py-2 text-xs"
                                    >
                                      <span className="text-gray-600">
                                        {upazila}
                                      </span>
                                      <span className="font-bold text-gray-800">
                                        {count}
                                      </span>
                                    </div>
                                  )
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t bg-gray-50 flex justify-between items-center">
              <span className="text-xs text-gray-500">
                {selectedCities.length} cities selected
              </span>

              <button
                type="button"
                onClick={() => setSelectedCities([])}
                className="text-xs text-orange-600 font-semibold hover:underline"
              >
                Clear Selection
              </button>
            </div>

          </div>

          {/* SMS CAMPAIGN */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

            <div className="px-5 py-4 border-b">
              <h2 className="font-bold text-gray-800 flex items-center gap-2">
                <FiMessageSquare className="text-orange-500" />
                Promotional SMS Campaign
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                Send promotional messages to selected cities.
              </p>
            </div>

            <div className="p-5 flex flex-col gap-4">

              <div className="flex items-center justify-between p-4 bg-orange-50 rounded-xl border border-orange-100">
                <div>
                  <p className="text-xs text-gray-500">Selected Recipients</p>
                  <h3 className="text-2xl font-bold text-orange-600">
                    {selectedCustomerCount}
                  </h3>
                </div>

                <div className="w-11 h-11 rounded-xl bg-white text-orange-500 flex items-center justify-center">
                  <FiUsers size={22} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Message Content
                  </label>
                  <span className="text-xs text-gray-400">
                    {customMessage.length} characters
                  </span>
                </div>

                <textarea
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="Write your promotional message here..."
                  rows={6}
                  className="w-full border border-gray-200 rounded-xl p-4 text-sm outline-none resize-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition"
                />
              </div>

              <Button
                variant="contained"
                disabled={sendingSMS}
                onClick={sendCustomSMS}
                startIcon={
                  sendingSMS ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <FiSend />
                  )
                }
                sx={{
                  py: 1.3,
                  borderRadius: "11px",
                  backgroundColor: "#f97316",
                  textTransform: "none",
                  fontWeight: 700,
                  boxShadow: "none",
                  "&:hover": {
                    backgroundColor: "#ea580c",
                    boxShadow: "none",
                  },
                }}
              >
                {sendingSMS ? "Sending SMS..." : "Send Promotional SMS"}
              </Button>

              <p className="text-[11px] text-gray-400 text-center">
                SMS will be sent to unique mobile numbers from selected cities.
              </p>

            </div>
          </div>

        </div>

        {/* SEARCH */}
        <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-gray-800">
              Customer Directory
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Search customers by name, mobile, email or location.
            </p>
          </div>

          <div className="relative w-full md:w-[320px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
                setBlockedPage(0);
              }}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 text-sm"
            />
          </div>
        </div>

        {/* ACTIVE USERS */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

          <div className="p-5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-gray-800 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                Active Customers
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                {activeUsers.length} active customers found
              </p>
            </div>

            <span className="bg-green-50 text-green-700 px-3 py-1.5 rounded-full text-xs font-bold">
              {activeUsers.length} Active
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-sm">

              <thead className="bg-gray-50 text-gray-500 uppercase text-[11px]">
                <tr>
                  <th className="px-5 py-4 text-left">Customer</th>
                  <th className="px-5 py-4 text-left">Mobile</th>
                  <th className="px-5 py-4 text-left">Upazila</th>
                  <th className="px-5 py-4 text-left">City</th>
                  <th className="px-5 py-4 text-left">Status</th>
                  <th className="px-5 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center">
                      <CircularProgress size={28} />
                      <p className="text-xs text-gray-400 mt-3">
                        Loading customers...
                      </p>
                    </td>
                  </tr>
                ) : activeUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-400">
                      No active customers found.
                    </td>
                  </tr>
                ) : (
                  activeUsers
                    .slice(
                      page * rowsPerPage,
                      page * rowsPerPage + rowsPerPage
                    )
                    .map((user) => (
                      <tr
                        key={user._id}
                        className="hover:bg-orange-50/40 transition cursor-pointer"
                        onClick={() => handleOpenModal(user)}
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={user.avatar || "/user.png"}
                              alt={user.name || "Customer"}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = "/user.png";
                              }}
                              className="w-10 h-10 rounded-full object-cover border border-gray-200"
                            />

                            <div>
                              <p className="font-semibold text-gray-800">
                                {user.name || "Unknown"}
                              </p>
                              <p className="text-[11px] text-gray-400">
                                {user.email || "No email"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3 text-gray-600">
                          <span className="flex items-center gap-2">
                            <FiPhone className="text-orange-500" />
                            {user.mobile || "--"}
                          </span>
                        </td>

                        <td className="px-5 py-3 text-gray-600">
                          {user.address_details?.[0]?.upazila || "--"}
                        </td>

                        <td className="px-5 py-3 text-gray-600">
                          {user.address_details?.[0]?.city || "--"}
                        </td>

                        <td className="px-5 py-3">
                          <span className="bg-green-50 text-green-700 px-3 py-1.5 rounded-full text-[11px] font-semibold">
                            Active
                          </span>
                        </td>

                        <td className="px-5 py-3 text-center">
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(user._id);
                            }}
                            sx={{
                              minWidth: 35,
                              width: 35,
                              height: 35,
                              borderRadius: "9px",
                              background: "#fff1f2",
                              color: "#e11d48",
                              "&:hover": {
                                background: "#ffe4e6",
                              },
                            }}
                          >
                            <GoTrash />
                          </Button>
                        </td>
                      </tr>
                    ))
                )}

              </tbody>
            </table>
          </div>

          <div className="border-t border-gray-100">
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={activeUsers.length}
              rowsPerPage={rowsPerPage}
              page={Math.min(
                page,
                Math.max(0, Math.ceil(activeUsers.length / rowsPerPage) - 1)
              )}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </div>
        </div>

        {/* BLOCKED USERS */}
        <div className="bg-white rounded-2xl border border-red-100 shadow-sm overflow-hidden">

          <div className="p-5 border-b border-red-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-gray-800 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                Blocked Customers
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                Customers who are currently blocked.
              </p>
            </div>

            <span className="bg-red-50 text-red-600 px-3 py-1.5 rounded-full text-xs font-bold">
              {blockedUsers.length} Blocked
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-sm">

              <thead className="bg-red-50/60 text-gray-500 uppercase text-[11px]">
                <tr>
                  <th className="px-5 py-4 text-left">Customer</th>
                  <th className="px-5 py-4 text-left">Mobile</th>
                  <th className="px-5 py-4 text-left">Upazila</th>
                  <th className="px-5 py-4 text-left">City</th>
                  <th className="px-5 py-4 text-left">Status</th>
                  <th className="px-5 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {blockedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-gray-400">
                      No blocked customers found.
                    </td>
                  </tr>
                ) : (
                  blockedUsers
                    .slice(
                      blockedPage * rowsPerPage,
                      blockedPage * rowsPerPage + rowsPerPage
                    )
                    .map((user) => (
                      <tr
                        key={user._id}
                        className="hover:bg-red-50/50 transition cursor-pointer"
                        onClick={() => handleOpenModal(user)}
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={user.avatar || "/user.png"}
                              alt={user.name || "Customer"}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = "/user.png";
                              }}
                              className="w-10 h-10 rounded-full object-cover border border-gray-200"
                            />

                            <div>
                              <p className="font-semibold text-gray-800">
                                {user.name || "Unknown"}
                              </p>
                              <p className="text-[11px] text-gray-400">
                                {user.email || "No email"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3 text-gray-600">
                          {user.mobile || "--"}
                        </td>

                        <td className="px-5 py-3 text-gray-600">
                          {user.address_details?.[0]?.upazila || "--"}
                        </td>

                        <td className="px-5 py-3 text-gray-600">
                          {user.address_details?.[0]?.city || "--"}
                        </td>

                        <td className="px-5 py-3">
                          <span className="bg-red-50 text-red-600 px-3 py-1.5 rounded-full text-[11px] font-semibold">
                            Blocked
                          </span>
                        </td>

                        <td className="px-5 py-3 text-center">
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(user._id);
                            }}
                            sx={{
                              minWidth: 35,
                              width: 35,
                              height: 35,
                              borderRadius: "9px",
                              background: "#fff1f2",
                              color: "#e11d48",
                              "&:hover": {
                                background: "#ffe4e6",
                              },
                            }}
                          >
                            <GoTrash />
                          </Button>
                        </td>
                      </tr>
                    ))
                )}

              </tbody>
            </table>
          </div>

          <div className="border-t border-gray-100">
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={blockedUsers.length}
              rowsPerPage={rowsPerPage}
              page={Math.min(
                blockedPage,
                Math.max(0, Math.ceil(blockedUsers.length / rowsPerPage) - 1)
              )}
              onPageChange={(event, newPage) => setBlockedPage(newPage)}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </div>
        </div>

      </div>

      {/* USER DETAILS MODAL */}
      <Dialog
        open={!!selectedUser}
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
        <DialogTitle className="!bg-gray-50 !border-b !border-gray-100 !flex !items-center !justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Customer Profile
            </h2>
            <p className="text-xs text-gray-400 font-normal mt-1">
              Customer information and order history
            </p>
          </div>

          <button
            onClick={handleCloseModal}
            className="w-9 h-9 rounded-lg hover:bg-gray-200 flex items-center justify-center text-gray-500"
          >
            <FiX size={19} />
          </button>
        </DialogTitle>

        <DialogContent dividers sx={{ p: { xs: 2, sm: 3 } }}>
          {selectedUser && (
            <Box
              className="print-area"
              display="flex"
              flexDirection="column"
              gap={3}
            >

              {/* PRINT HEADER */}
              <div className="print-only text-center border-b pb-4">
                <h1 className="text-2xl font-bold">InaBazar</h1>
                <p className="text-sm text-gray-500">
                  Customer Profile & Order Statement
                </p>
              </div>

              {/* PROFILE */}
              <div className="rounded-2xl border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-orange-500 to-orange-400 h-24" />

                <div className="px-5 pb-5">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-10">
                    <img
                      src={selectedUser.avatar || "/user.png"}
                      alt={selectedUser.name || "Customer"}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/user.png";
                      }}
                      className="w-20 h-20 rounded-2xl border-4 border-white object-cover bg-white"
                    />

                    <div className="pb-1">
                      <h2 className="text-xl font-bold text-gray-800">
                        {selectedUser.name || "Unknown Customer"}
                      </h2>
                      <p className="text-xs text-gray-400">
                        Customer ID: {selectedUser._id}
                      </p>
                    </div>

                    <div className="sm:ml-auto sm:pb-2">
                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                          selectedUser.isBlocked
                            ? "bg-red-50 text-red-600"
                            : "bg-green-50 text-green-600"
                        }`}
                      >
                        {selectedUser.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">

                    <div className="flex gap-3 items-center p-3 bg-gray-50 rounded-xl">
                      <FiPhone className="text-orange-500" size={19} />
                      <div>
                        <p className="text-[11px] text-gray-400">Mobile</p>
                        <p className="text-sm font-semibold text-gray-700">
                          {selectedUser.mobile || "--"}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 items-center p-3 bg-gray-50 rounded-xl">
                      <FiMail className="text-orange-500" size={19} />
                      <div className="min-w-0">
                        <p className="text-[11px] text-gray-400">Email</p>
                        <p className="text-sm font-semibold text-gray-700 break-all">
                          {selectedUser.email || "--"}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 items-center p-3 bg-gray-50 rounded-xl">
                      <FiCalendar className="text-orange-500" size={19} />
                      <div>
                        <p className="text-[11px] text-gray-400">Joined Date</p>
                        <p className="text-sm font-semibold text-gray-700">
                          {formatDate(selectedUser.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 items-center p-3 bg-gray-50 rounded-xl">
                      <FiShoppingBag className="text-orange-500" size={19} />
                      <div>
                        <p className="text-[11px] text-gray-400">Total Orders</p>
                        <p className="text-sm font-semibold text-gray-700">
                          {totalOrders}
                        </p>
                      </div>
                    </div>

                  </div>

                  {/* ADDRESSES */}
                  <div className="mt-5">
                    <h3 className="font-bold text-gray-800 mb-3">
                      Saved Addresses
                    </h3>

                    {selectedUser.address_details?.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {selectedUser.address_details.map((a, idx) => (
                          <div
                            key={idx}
                            className="p-3 border border-gray-200 rounded-xl flex gap-3"
                          >
                            <FiMapPin className="text-orange-500 mt-1 shrink-0" />
                            <div>
                              <p className="font-semibold text-gray-700 text-sm">
                                {a.city || "--"}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {a.upazila || "--"}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400">
                        No saved address found.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* ORDER SUMMARY */}
              <div className="grid grid-cols-2 gap-3">
                <div className="border rounded-xl p-4 bg-blue-50/50">
                  <p className="text-xs text-gray-500">Total Orders</p>
                  <h3 className="text-xl font-bold text-blue-600 mt-1">
                    {totalOrders}
                  </h3>
                </div>

                <div className="border rounded-xl p-4 bg-green-50/50">
                  <p className="text-xs text-gray-500">Order Value</p>
                  <h3 className="text-xl font-bold text-green-600 mt-1">
                    ৳{totalOrderAmount.toLocaleString("en-BD")}
                  </h3>
                </div>
              </div>

              {/* ORDER HISTORY */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-gray-800">
                      Order History
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                      Customer's previous orders
                    </p>
                  </div>

                  <span className="text-xs font-semibold bg-gray-100 px-3 py-1.5 rounded-full">
                    {totalOrders} Orders
                  </span>
                </div>

                {loadingOrders ? (
                  <div className="py-10 text-center">
                    <CircularProgress size={28} />
                    <p className="text-xs text-gray-400 mt-3">
                      Loading order history...
                    </p>
                  </div>
                ) : selectedUser.orders?.length > 0 ? (
                  <div className="overflow-x-auto border border-gray-200 rounded-xl">
                    <table className="w-full min-w-[700px] text-xs">
                      <thead className="bg-gray-50 text-gray-500">
                        <tr>
                          <th className="p-3 text-left">Order ID</th>
                          <th className="p-3 text-left">Date</th>
                          <th className="p-3 text-left">Products</th>
                          <th className="p-3 text-center">Qty</th>
                          <th className="p-3 text-right">Total</th>
                          <th className="p-3 text-center">Status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {selectedUser.orders.map((order) => (
                          <tr key={order._id}>
                            <td className="p-3 font-semibold text-gray-700">
                              {order.orderId || order._id?.slice(-8)}
                            </td>

                            <td className="p-3 text-gray-500">
                              {formatDate(order.createdAt)}
                            </td>

                            <td className="p-3 text-gray-600">
                              {order.products?.map((p, i) => (
                                <div key={i} className="mb-1">
                                  {p.productTitle} × {p.quantity}
                                </div>
                              ))}
                            </td>

                            <td className="p-3 text-center font-semibold">
                              {order.products?.reduce(
                                (sum, p) => sum + Number(p.quantity || 0),
                                0
                              )}
                            </td>

                            <td className="p-3 text-right font-bold text-gray-800">
                              ৳{Number(order.totalAmt || 0).toLocaleString("en-BD")}
                            </td>

                            <td className="p-3 text-center">
                              {getOrderStatus(order.order_status)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="py-10 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                    <FiShoppingBag
                      size={30}
                      className="mx-auto text-gray-300 mb-2"
                    />
                    <p className="text-sm text-gray-500">
                      No orders found.
                    </p>
                  </div>
                )}
              </div>

              <div className="print-only text-xs text-gray-500 border-t pt-3">
                Generated on: {new Date().toLocaleString()}
              </div>

            </Box>
          )}
        </DialogContent>

        <DialogActions className="!px-5 !py-4 !border-t !border-gray-100 !justify-between print-hide">
          <Button
            onClick={handlePrint}
            variant="contained"
            startIcon={<FiPrinter />}
            sx={{
              background: "#f97316",
              textTransform: "none",
              borderRadius: "9px",
              boxShadow: "none",
              "&:hover": {
                background: "#ea580c",
                boxShadow: "none",
              },
            }}
          >
            Print Profile
          </Button>

          <Button
            onClick={handleCloseModal}
            sx={{
              color: "#64748b",
              textTransform: "none",
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* DELETE CONFIRMATION */}
      <Dialog
        open={deleteDialog}
        onClose={() => !deleting && setDeleteDialog(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "16px",
            padding: 1,
          },
        }}
      >
        <DialogTitle className="!font-bold !text-gray-800">
          Delete Customer?
        </DialogTitle>

        <DialogContent>
          <p className="text-sm text-gray-500">
            আপনি কি নিশ্চিত এই Customer-কে Delete করতে চান? এই কাজটি ফিরিয়ে আনা যাবে না।
          </p>
        </DialogContent>

        <DialogActions className="!px-5 !pb-4">
          <Button
            onClick={() => setDeleteDialog(false)}
            disabled={deleting}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>

          <Button
            onClick={confirmDelete}
            color="error"
            variant="contained"
            disabled={deleting}
            startIcon={
              deleting ? (
                <CircularProgress size={15} color="inherit" />
              ) : (
                <GoTrash />
              )
            }
            sx={{
              textTransform: "none",
              borderRadius: "9px",
              boxShadow: "none",
            }}
          >
            {deleting ? "Deleting..." : "Delete Customer"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* PRINT CSS */}
      <style>{`
        .print-only {
          display: none;
        }

        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          body * {
            visibility: hidden !important;
          }

          .print-area,
          .print-area * {
            visibility: visible !important;
          }

          .print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            color: #111 !important;
            background: white !important;
          }

          .print-only {
            display: block !important;
          }

          .print-hide {
            display: none !important;
          }

          .MuiDialog-container,
          .MuiDialog-paper,
          .MuiDialogContent-root {
            overflow: visible !important;
            box-shadow: none !important;
            max-height: none !important;
          }

          table {
            page-break-inside: auto;
          }

          tr {
            page-break-inside: avoid;
          }
        }
      `}</style>

    </section>
  );
};

export default UserDetails;
