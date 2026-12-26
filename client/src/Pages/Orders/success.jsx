
import React, { useEffect } from "react";
import { Button } from "@mui/material";
import { Link, useLocation } from "react-router-dom";

import {
  MdCheckCircle,
  MdLocationOn,
  MdLocalShipping,
  MdShoppingBag,
  MdPayment,
  MdReceiptLong,
  MdHome,
} from "react-icons/md";

export const OrderSuccess = () => {
  const location = useLocation();
  const order = location.state?.order;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const formatPrice = (amount) =>
    Number(amount || 0).toLocaleString("en-BD");

  if (!order) {
    return (
      <section className="min-h-[70vh] bg-[#f8f8f8] flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-red-50 flex items-center justify-center">
            <MdReceiptLong className="text-red-500 text-4xl" />
          </div>

          <h1 className="text-xl font-bold text-gray-800 mt-5">
            Order Details Not Found!
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Your order information is not available on this page.
          </p>

          <Link to="/" className="block mt-6">
            <Button
              fullWidth
              className="!bg-[#FC8934] !text-white !normal-case !rounded-xl !py-3"
            >
              Back to Home
            </Button>
          </Link>
        </div>
      </section>
    );
  }

  const delivery = order?.delivery_address;

  const paymentMethod =
    order?.payment_status === "Cash On Delivery" ||
    !order?.paymentId
      ? "Cash on Delivery"
      : order?.payment_status || "Online Payment";

  return (
    <section className="min-h-screen bg-[#f8f8f8] py-10 md:py-16 px-3">
      <div className="max-w-[850px] mx-auto">

        {/* Success Header */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-7 md:p-12 text-center">

          <div className="relative w-24 h-24 mx-auto">
            <div className="absolute inset-0 bg-green-100 rounded-full animate-ping opacity-30"></div>

            <div className="relative w-24 h-24 rounded-full bg-green-50 flex items-center justify-center">
              <MdCheckCircle className="text-green-500 text-7xl" />
            </div>
          </div>

          <span className="inline-block mt-6 px-4 py-2 rounded-full bg-green-50 text-green-600 text-xs font-bold uppercase tracking-wider">
            Order Placed Successfully
          </span>

          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mt-5">
            আপনার অর্ডারটি সফলভাবে সম্পন্ন হয়েছে!
          </h1>

          <p className="text-sm md:text-base text-gray-500 mt-3 max-w-lg mx-auto leading-7">
            InaBazar-এর সাথে কেনাকাটা করার জন্য ধন্যবাদ।
            আমরা খুব শীঘ্রই আপনার অর্ডারটি প্রসেস করব।
          </p>

          {/* Order ID */}
          <div className="mt-7 bg-orange-50 border border-orange-100 rounded-2xl p-5">
            <p className="text-xs text-gray-500 font-medium">
              YOUR ORDER ID
            </p>

            <h2 className="text-xl md:text-2xl font-bold text-[#FC8934] mt-2 break-all">
              {order?.orderId || order?._id || "N/A"}
            </h2>
          </div>
        </div>

        {/* Order Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">

          {/* Delivery Address */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center">
                <MdLocationOn className="text-[#FC8934] text-2xl" />
              </div>

              <div>
                <h2 className="font-bold text-gray-800">
                  Delivery Address
                </h2>
                <p className="text-xs text-gray-400">
                  Shipping information
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <p className="font-semibold text-gray-800">
                {order?.userId?.name || "Customer"}
              </p>

              <p className="text-gray-600">
                {order?.userId?.mobile || "N/A"}
              </p>

              <p className="text-gray-600 leading-6">
                {[
                  delivery?.address_line,
                  delivery?.city,
                  delivery?.state,
                ]
                  .filter(Boolean)
                  .join(", ") || "Address information unavailable"}
              </p>
            </div>
          </div>

          {/* Payment Details */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center">
                <MdPayment className="text-green-600 text-2xl" />
              </div>

              <div>
                <h2 className="font-bold text-gray-800">
                  Payment Details
                </h2>
                <p className="text-xs text-gray-400">
                  Order payment information
                </p>
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Payment Method</span>
                <span className="font-semibold text-gray-800 text-right">
                  {paymentMethod}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Payment Status</span>
                <span className="font-semibold text-orange-500">
                  {order?.payment_status || "Pending"}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Order Status</span>
                <span className="font-semibold text-green-600">
                  {order?.order_status || "Placed"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Order Total */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
              <MdReceiptLong className="text-blue-600 text-2xl" />
            </div>

            <div>
              <h2 className="font-bold text-gray-800">
                Order Summary
              </h2>
              <p className="text-xs text-gray-400">
                Your payment summary
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-semibold text-gray-800">
                ৳{formatPrice(order?.subTotalAmt)}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Delivery Charge</span>
              <span className="font-semibold text-gray-800">
                ৳{formatPrice(order?.delivery_charge)}
              </span>
            </div>

            <div className="border-t border-dashed border-gray-200 pt-4 flex justify-between items-center">
              <span className="font-bold text-gray-800">
                Total Amount
              </span>

              <span className="text-2xl font-bold text-[#FC8934]">
                ৳{formatPrice(order?.totalAmt)}
              </span>
            </div>
          </div>
        </div>

        {/* Thank You Message */}
        <div className="bg-orange-50 border border-orange-100 rounded-2xl p-5 mt-6 text-center">
          <div className="flex items-center justify-center gap-2 text-[#E87520]">
            <MdLocalShipping className="text-xl" />
            <span className="font-bold text-sm">
              Thank You for Shopping with InaBazar!
            </span>
          </div>

          <p className="text-xs text-gray-500 mt-2">
            আপনার অর্ডারের আপডেট জানতে আপনার Order History দেখতে পারেন।
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-center gap-3 mt-8">
          <Link to="/" className="w-full sm:w-auto">
            <Button
              fullWidth
              startIcon={<MdHome />}
              className="!bg-[#FC8934] hover:!bg-[#ed7620] !text-white !normal-case !rounded-xl !px-8 !py-3 !font-bold"
            >
              Continue Shopping
            </Button>
          </Link>

          <Link to="/my-orders" className="w-full sm:w-auto">
            <Button
              fullWidth
              startIcon={<MdShoppingBag />}
              variant="outlined"
              className="!border-[#FC8934] !text-[#FC8934] !normal-case !rounded-xl !px-8 !py-3 !font-bold"
            >
              My Orders
            </Button>
          </Link>
        </div>

      </div>
    </section>
  );
};
