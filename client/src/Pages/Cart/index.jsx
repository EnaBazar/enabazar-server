
import React, { useContext, useEffect } from "react";
import Button from "@mui/material/Button";
import { BsFillBagCheckFill } from "react-icons/bs";
import { MdOutlineShoppingBag, MdArrowForward } from "react-icons/md";
import { HiOutlineShieldCheck, HiOutlineTruck } from "react-icons/hi2";
import CartItems from "../Cart/cartItems";
import { MyContext } from "../../App";
import { Link, useNavigate } from "react-router-dom";

const CartPage = () => {
  const context = useContext(MyContext);
  const navigate = useNavigate();

  const cartItems = context?.cartData || [];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const formatPrice = (amount) =>
    Number(amount || 0).toLocaleString("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 0,
    });

  const getItemSubtotal = (item) => {
    return (
      Number(item?.subTotal) ||
      Number(item?.price || 0) * Number(item?.quantity || 0)
    );
  };

  const totalAmount = cartItems.reduce(
    (total, item) => total + getItemSubtotal(item),
    0
  );

  const totalQuantity = cartItems.reduce(
    (total, item) => total + Number(item?.quantity || 0),
    0
  );

  const shippingCharge = 0;
  const grandTotal = totalAmount + shippingCharge;

  return (
    <section className="bg-[#f8f9fb] min-h-screen py-8 md:py-12">

      <div className="container w-[95%] max-w-[1250px] mx-auto">

        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center">
              <MdOutlineShoppingBag className="text-[#FC8934] text-2xl" />
            </div>

            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900">
                Shopping Cart
              </h1>

              <p className="text-sm text-gray-500 mt-1">
                Review your selected products before checkout
              </p>
            </div>
          </div>

          <div className="h-1 w-20 bg-[#FC8934] rounded-full mt-4" />
        </div>

        {cartItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">

            {/* Cart Products */}
            <div className="lg:col-span-8">

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

                <div className="flex flex-wrap items-center justify-between gap-3 p-5 md:p-6 border-b border-gray-100">

                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      Your Products
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                      {cartItems.length} different items · {totalQuantity} total quantity
                    </p>
                  </div>

                  <Link
                    to="/"
                    className="text-sm font-semibold text-[#FC8934] hover:text-orange-700 transition"
                  >
                    + Continue Shopping
                  </Link>

                </div>

                <div>
                  {cartItems.map((item, index) => (
                    <CartItems
                      item={item}
                      qty={item?.quantity}
                      key={item?._id || index}
                    />
                  ))}
                </div>

                <div className="p-5 md:p-6 bg-gray-50/70 flex items-center gap-3">
                  <HiOutlineShieldCheck className="text-[#FC8934] text-xl shrink-0" />

                  <p className="text-xs md:text-sm text-gray-500">
                    Your shopping experience is protected with InaBazar.
                  </p>
                </div>

              </div>

              {/* Trust Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">

                <div className="bg-white border border-gray-100 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center">
                    <HiOutlineTruck className="text-[#FC8934] text-2xl" />
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-gray-800">
                      Reliable Delivery
                    </h4>

                    <p className="text-xs text-gray-500 mt-1">
                      Delivery across Bangladesh
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-gray-100 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center">
                    <HiOutlineShieldCheck className="text-green-600 text-2xl" />
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-gray-800">
                      Secure Shopping
                    </h4>

                    <p className="text-xs text-gray-500 mt-1">
                      Shop with confidence
                    </p>
                  </div>
                </div>

              </div>

            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4">

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6 lg:sticky lg:top-[130px]">

                <h2 className="text-xl font-extrabold text-gray-900">
                  Order Summary
                </h2>

                <p className="text-sm text-gray-500 mt-1 mb-6">
                  Your order details
                </p>

                <div className="space-y-4">

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      Products ({cartItems.length})
                    </span>

                    <span className="font-semibold text-gray-800">
                      {formatPrice(totalAmount)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      Shipping
                    </span>

                    <span className="font-semibold text-green-600">
                      Free
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      Estimate for
                    </span>

                    <span className="font-semibold text-gray-800">
                      Bangladesh
                    </span>
                  </div>

                </div>

                <div className="border-t border-dashed border-gray-200 my-6" />

                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-gray-900">
                    Total Amount
                  </span>

                  <span className="text-2xl font-extrabold text-[#FC8934]">
                    {formatPrice(grandTotal)}
                  </span>
                </div>

                <p className="text-xs text-gray-400 mb-6">
                  Inclusive of product prices. Shipping is free.
                </p>

                <Button
                  fullWidth
                  variant="contained"
                  endIcon={<MdArrowForward />}
                  onClick={() => navigate("/checkout")}
                  className="!bg-[#FC8934] hover:!bg-[#ed7620] !normal-case !font-bold !text-base !py-3.5 !rounded-xl !shadow-md"
                >
                  <BsFillBagCheckFill className="mr-2 text-lg" />
                  Proceed to Checkout
                </Button>

                <Link
                  to="/"
                  className="block text-center text-sm font-semibold text-gray-500 hover:text-[#FC8934] mt-5 transition"
                >
                  Continue Shopping
                </Link>

                <div className="mt-6 pt-5 border-t border-gray-100 text-center">
                  <p className="text-xs text-gray-400">
                    Thank you for choosing
                  </p>

                  <h3 className="text-lg font-extrabold text-[#FC8934] mt-1">
                    InaBazar ❤️
                  </h3>
                </div>

              </div>

            </div>

          </div>
        ) : (

          /* Empty Cart */
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm py-16 md:py-24 px-5 text-center">

            <div className="w-28 h-28 rounded-full bg-orange-50 mx-auto flex items-center justify-center mb-6">
              <MdOutlineShoppingBag className="text-[#FC8934] text-6xl" />
            </div>

            <h2 className="text-2xl font-extrabold text-gray-900">
              Your Cart is Empty!
            </h2>

            <p className="text-sm text-gray-500 max-w-md mx-auto mt-3 leading-6">
              Looks like you haven't added anything to your shopping cart yet.
              Explore our products and find something you love.
            </p>

            <Button
              variant="contained"
              onClick={() => navigate("/")}
              className="!mt-7 !bg-[#FC8934] hover:!bg-[#ed7620] !normal-case !font-bold !px-8 !py-3 !rounded-xl"
            >
              Start Shopping
              <MdArrowForward className="ml-2 text-lg" />
            </Button>

          </div>
        )}

      </div>
    </section>
  );
};

export default CartPage;
