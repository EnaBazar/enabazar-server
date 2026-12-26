
import React, { useState, useEffect, useContext } from "react";
import AccountSidebar from "../../Components/AccountSidebar";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

import { FaAngleDown, FaAngleUp } from "react-icons/fa6";
import {
  MdShoppingBag,
  MdLocationOn,
  MdCalendarToday,
  MdPayment,
  MdLocalShipping,
  MdRefresh,
  MdExpandMore,
  MdShoppingCart,
} from "react-icons/md";

import Badge from "../../Components/Badge";
import { fetchDataFromApi } from "../../utils/api";
import { useNavigate } from "react-router-dom";
import { MyContext } from "../../App";

const Orders = () => {
  const [isOpenOrderProduct, setIsOpenOrderProduct] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelLoading, setCancelLoading] = useState(null);

  const context = useContext(MyContext);
  const navigate = useNavigate();

  const formatPrice = (amount) =>
    Number(amount || 0).toLocaleString("en-BD");

  const toggleOrderProduct = (id) => {
    setIsOpenOrderProduct(
      isOpenOrderProduct === id ? null : id
    );
  };

  // Cancel time calculation: 10 minutes
  const getCancelTimeLeft = (createdAt) => {
    if (!createdAt) return null;

    const orderTime = new Date(createdAt).getTime();

    if (Number.isNaN(orderTime)) return null;

    const currentTime = Date.now();
    const limit = 10 * 60 * 1000;
    const remaining = limit - (currentTime - orderTime);

    if (remaining <= 0) return null;

    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);

    return `${minutes}m ${seconds}s`;
  };

  // Fetch Orders
  const loadOrders = async () => {
    try {
      setLoading(true);

      const res = await fetchDataFromApi("/order/order-list");

      if (res?.error === false) {
        const orderList = Array.isArray(res?.data) ? res.data : [];

        setOrders(
          orderList.map((order) => ({
            ...order,
            cancelTimeLeft: getCancelTimeLeft(order.createdAt),
          }))
        );
      } else {
        setOrders([]);
      }
    } catch (error) {
      console.error("Orders loading error:", error);
      context?.openAlertBox("error", "Unable to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // Live Countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setOrders((prevOrders) =>
        prevOrders.map((order) => ({
          ...order,
          cancelTimeLeft: getCancelTimeLeft(order.createdAt),
        }))
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Cancel Order
  const cancelOrder = async (orderId) => {
    if (!context) return;

    const token = localStorage.getItem("accesstoken");

    if (!token) {
      context.openAlertBox(
        "error",
        "You must be logged in to cancel order"
      );
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setCancelLoading(orderId);

      const res = await fetch(
        "https://api.inabazar.com/order/cancel",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ orderId }),
        }
      );

      const data = await res.json();

      if (data?.success) {
        context.openAlertBox(
          "success",
          "Order cancelled successfully"
        );

        setOrders((prevOrders) =>
          prevOrders.filter((order) => order._id !== orderId)
        );
      } else {
        context.openAlertBox(
          "error",
          data?.message || "Cancel failed"
        );
      }
    } catch (error) {
      console.error("Cancel error:", error);

      context.openAlertBox(
        "error",
        "Something went wrong"
      );
    } finally {
      setCancelLoading(null);
    }
  };

  const canCancelOrder = (order) => {
    return (
      order?.cancelTimeLeft &&
      ["pending", "processing"].includes(
        order?.order_status?.toLowerCase()
      )
    );
  };

  return (
    <section className="w-full bg-[#f8f8f8] py-8 md:py-12 min-h-screen">
      <div className="container mx-auto w-[94%] max-w-[1400px] flex flex-col lg:flex-row gap-6">

        {/* Sidebar */}
        <div className="w-full lg:w-[260px] flex-shrink-0">
          <AccountSidebar />
        </div>

        {/* Orders Content */}
        <div className="w-full lg:flex-1 min-w-0">

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

            {/* Header */}
            <div className="p-5 md:p-7 border-b border-gray-100">
              <div className="flex items-center justify-between gap-3 flex-wrap">

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center">
                    <MdShoppingBag className="text-[#FC8934] text-2xl" />
                  </div>

                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-gray-800">
                      My Orders
                    </h2>

                    <p className="text-xs md:text-sm text-gray-500 mt-1">
                      Track and manage your orders
                    </p>
                  </div>
                </div>

                <Button
                  onClick={loadOrders}
                  disabled={loading}
                  startIcon={<MdRefresh />}
                  variant="outlined"
                  className="!normal-case !rounded-xl !border-orange-200 !text-[#FC8934]"
                >
                  Refresh
                </Button>
              </div>

              {/* Order Count */}
              <div className="flex items-center gap-3 mt-6">
                <div className="bg-orange-50 rounded-xl px-4 py-3">
                  <p className="text-xs text-gray-500">
                    Total Orders
                  </p>

                  <p className="text-xl font-bold text-[#FC8934] mt-1">
                    {orders.length}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-xl px-4 py-3">
                  <p className="text-xs text-gray-500">
                    Total Products
                  </p>

                  <p className="text-xl font-bold text-gray-800 mt-1">
                    {orders.reduce(
                      (sum, order) =>
                        sum +
                        (order.products || []).reduce(
                          (qty, item) =>
                            qty + Number(item.quantity || 0),
                          0
                        ),
                      0
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Orders Body */}
            <div className="p-4 md:p-6">

              {loading ? (
                <div className="py-20 flex flex-col items-center justify-center">
                  <CircularProgress sx={{ color: "#FC8934" }} />

                  <p className="text-sm text-gray-500 mt-4">
                    Loading your orders...
                  </p>
                </div>
              ) : orders.length > 0 ? (

                <div className="flex flex-col gap-5">

                  {orders.map((order) => {
                    const isExpanded =
                      isOpenOrderProduct === order._id;

                    const products = order.products || [];

                    return (
                      <div
                        key={order._id}
                        className="border border-gray-200 rounded-2xl overflow-hidden hover:border-orange-200 transition"
                      >

                        {/* Order Header */}
                        <div className="bg-gray-50/80 p-4 md:p-5">

                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                            <div className="min-w-0">
                              <p className="text-xs text-gray-400 font-medium">
                                ORDER ID
                              </p>

                              <h3 className="text-base md:text-lg font-bold text-[#FC8934] mt-1 break-all">
                                {order.orderId || order._id}
                              </h3>

                              <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                                <MdCalendarToday />
                                {order.createdAt
                                  ? new Date(
                                      order.createdAt
                                    ).toLocaleDateString("en-BD", {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                    })
                                  : "Date unavailable"}
                              </div>
                            </div>

                            <div className="flex items-center gap-3 flex-wrap">
                              <div>
                                <p className="text-xs text-gray-400 mb-1">
                                  Order Status
                                </p>

                                <Badge status={order.order_status} />
                              </div>

                              <Button
                                onClick={() =>
                                  toggleOrderProduct(order._id)
                                }
                                variant="outlined"
                                endIcon={
                                  isExpanded ? (
                                    <FaAngleUp />
                                  ) : (
                                    <FaAngleDown />
                                  )
                                }
                                className="!normal-case !rounded-xl !border-orange-200 !text-[#FC8934]"
                              >
                                {isExpanded
                                  ? "Hide Details"
                                  : "View Details"}
                              </Button>
                            </div>

                          </div>
                        </div>

                        {/* Order Information */}
                        <div className="p-4 md:p-5">

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

                            <div>
                              <div className="flex items-center gap-1 text-xs text-gray-400 mb-2">
                                <MdPayment />
                                Payment
                              </div>

                              <p className="text-sm font-semibold text-gray-700 break-words">
                                {order.payment_status === "Cash On Delivery" ||
                                !order.paymentId
                                  ? "Cash on Delivery"
                                  : order.payment_status || "Online"}
                              </p>
                            </div>

                            <div>
                              <div className="flex items-center gap-1 text-xs text-gray-400 mb-2">
                                <MdShoppingCart />
                                Products
                              </div>

                              <p className="text-sm font-semibold text-gray-700">
                                {products.length} Items
                              </p>
                            </div>

                            <div>
                              <div className="flex items-center gap-1 text-xs text-gray-400 mb-2">
                                <MdLocalShipping />
                                Delivery
                              </div>

                              <p className="text-sm font-semibold text-gray-700">
                                ৳{formatPrice(order.delivery_charge)}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-400 mb-2">
                                Total Amount
                              </p>

                              <p className="text-base font-bold text-[#FC8934]">
                                ৳{formatPrice(order.totalAmt)}
                              </p>
                            </div>

                          </div>

                          {/* Delivery Address */}
                          <div className="mt-5 pt-4 border-t border-dashed border-gray-200">
                            <div className="flex items-start gap-2">
                              <MdLocationOn className="text-[#FC8934] text-xl flex-shrink-0" />

                              <div>
                                <p className="text-xs font-semibold text-gray-500">
                                  Delivery Address
                                </p>

                                <p className="text-sm text-gray-700 mt-1 leading-6">
                                  {[
                                    order.delivery_address?.address_line,
                                    order.delivery_address?.city,
                                    order.delivery_address?.state,
                                  ]
                                    .filter(Boolean)
                                    .join(", ") || "Address unavailable"}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Cancel Order */}
                          {canCancelOrder(order) && (
                            <div className="mt-5 p-3 bg-orange-50 border border-orange-100 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">

                              <div>
                                <p className="text-sm font-semibold text-gray-700">
                                  Need to cancel this order?
                                </p>

                                <p className="text-xs text-orange-600 mt-1">
                                  Cancel available for: {order.cancelTimeLeft}
                                </p>
                              </div>

                              <Button
                                color="error"
                                variant="outlined"
                                size="small"
                                disabled={cancelLoading === order._id}
                                onClick={() => cancelOrder(order._id)}
                                className="!normal-case !rounded-lg"
                              >
                                {cancelLoading === order._id
                                  ? "Cancelling..."
                                  : "Cancel Order"}
                              </Button>
                            </div>
                          )}
                        </div>

                        {/* Expanded Product Details */}
                        {isExpanded && (
                          <div className="bg-[#fafafa] border-t border-gray-100 p-4 md:p-5">

                            <h4 className="font-bold text-gray-800 mb-4">
                              Ordered Products
                            </h4>

                            <div className="flex flex-col gap-3">

                              {products.map((item, index) => {
                                const itemSubtotal =
                                  Number(item?.subTotal) ||
                                  Number(item?.price || 0) *
                                    Number(item?.quantity || 0);

                                return (
                                  <div
                                    key={
                                      item._id ||
                                      item.variantId ||
                                      `${item.productId}-${index}`
                                    }
                                    className="bg-white border border-gray-100 rounded-xl p-3 flex items-center gap-3"
                                  >

                                    <img
                                      src={item.image || "/no-image.png"}
                                      alt={item.productTitle || "Product"}
                                      onClick={() =>
                                        item.productId &&
                                        navigate(
                                          `/product/${item.productId}`
                                        )
                                      }
                                      className="w-16 h-16 md:w-20 md:h-20 object-contain rounded-lg bg-gray-50 flex-shrink-0 cursor-pointer"
                                    />

                                    <div className="flex-1 min-w-0">
                                      <h5
                                        onClick={() =>
                                          item.productId &&
                                          navigate(
                                            `/product/${item.productId}`
                                          )
                                        }
                                        className="text-sm font-semibold text-gray-800 hover:text-[#FC8934] cursor-pointer line-clamp-2"
                                      >
                                        {item.productTitle}
                                      </h5>

                                      {item.selectedOptions &&
                                        Object.keys(item.selectedOptions).length > 0 && (
                                          <p className="text-xs text-gray-500 mt-1">
                                            {Object.entries(
                                              item.selectedOptions
                                            )
                                              .map(
                                                ([key, value]) =>
                                                  `${key}: ${value}`
                                              )
                                              .join(" | ")}
                                          </p>
                                        )}

                                      <p className="text-xs text-gray-500 mt-2">
                                        Qty: {item.quantity} × ৳
                                        {formatPrice(item.price)}
                                      </p>
                                    </div>

                                    <div className="text-right flex-shrink-0">
                                      <p className="text-xs text-gray-400">
                                        Subtotal
                                      </p>

                                      <p className="text-sm font-bold text-[#FC8934] mt-1">
                                        ৳{formatPrice(itemSubtotal)}
                                      </p>
                                    </div>

                                  </div>
                                );
                              })}
                            </div>

                            {/* Order Price Details */}
                            <div className="mt-5 ml-auto max-w-sm space-y-3 border-t border-dashed border-gray-200 pt-4">

                              <div className="flex justify-between text-sm">
                                <span className="text-gray-500">
                                  Subtotal
                                </span>

                                <span className="font-semibold">
                                  ৳{formatPrice(order.subTotalAmt)}
                                </span>
                              </div>

                              <div className="flex justify-between text-sm">
                                <span className="text-gray-500">
                                  Delivery Charge
                                </span>

                                <span className="font-semibold">
                                  ৳{formatPrice(order.delivery_charge)}
                                </span>
                              </div>

                              <div className="flex justify-between border-t border-gray-200 pt-3">
                                <span className="font-bold text-gray-800">
                                  Total
                                </span>

                                <span className="font-bold text-lg text-[#FC8934]">
                                  ৳{formatPrice(order.totalAmt)}
                                </span>
                              </div>
                            </div>

                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

              ) : (

                /* Empty Orders */
                <div className="py-16 text-center">

                  <div className="w-24 h-24 mx-auto rounded-full bg-orange-50 flex items-center justify-center">
                    <MdShoppingBag className="text-[#FC8934] text-5xl" />
                  </div>

                  <h3 className="text-xl font-bold text-gray-800 mt-5">
                    No Orders Yet!
                  </h3>

                  <p className="text-sm text-gray-500 mt-2">
                    You haven't placed any orders yet.
                  </p>

                  <Button
                    onClick={() => navigate("/")}
                    className="!mt-6 !bg-[#FC8934] hover:!bg-[#ed7620] !text-white !normal-case !rounded-xl !px-7 !py-3"
                  >
                    Start Shopping
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Orders;
