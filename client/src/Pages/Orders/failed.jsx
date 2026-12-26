
import React, { useEffect } from "react";
import { Button } from "@mui/material";
import { Link } from "react-router-dom";

import {
  MdCancel,
  MdRefresh,
  MdHome,
  MdShoppingBag,
  MdSupportAgent,
} from "react-icons/md";

export const OrderFailed = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <section className="min-h-[75vh] bg-[#f8f8f8] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[650px]">

        {/* Failed Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-7 md:p-12 text-center">

          {/* Error Icon */}
          <div className="relative w-24 h-24 mx-auto">
            <div className="absolute inset-0 bg-red-100 rounded-full opacity-50"></div>

            <div className="relative w-24 h-24 rounded-full bg-red-50 flex items-center justify-center">
              <MdCancel className="text-red-500 text-7xl" />
            </div>
          </div>

          <span className="inline-block mt-6 px-4 py-2 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase tracking-wider">
            Order Failed
          </span>

          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mt-5">
            Your Order Could Not Be Placed!
          </h1>

          <p className="text-sm md:text-base text-gray-500 mt-4 max-w-md mx-auto leading-7">
            দুঃখিত! আপনার অর্ডারটি সম্পন্ন করা সম্ভব হয়নি।
            অনুগ্রহ করে আবার চেষ্টা করুন। কোনো সমস্যা হলে
            আমাদের কাস্টমার সাপোর্টে যোগাযোগ করুন।
          </p>

          {/* Information */}
          <div className="bg-red-50 border border-red-100 rounded-2xl p-5 mt-7 text-left">
            <div className="flex items-start gap-3">
              <MdSupportAgent className="text-red-500 text-2xl flex-shrink-0" />

              <div>
                <h3 className="text-sm font-bold text-gray-800">
                  Need Help?
                </h3>

                <p className="text-xs text-gray-600 mt-1 leading-6">
                  আপনার অর্ডার সংক্রান্ত কোনো সমস্যা হলে
                  InaBazar কাস্টমার সাপোর্টের সাথে যোগাযোগ করুন।
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-center gap-3 mt-8">

            <Link to="/checkout" className="w-full sm:w-auto">
              <Button
                fullWidth
                startIcon={<MdRefresh />}
                className="!bg-[#FC8934] hover:!bg-[#ed7620] !text-white !normal-case !rounded-xl !px-8 !py-3 !font-bold"
              >
                Try Again
              </Button>
            </Link>

            <Link to="/" className="w-full sm:w-auto">
              <Button
                fullWidth
                variant="outlined"
                startIcon={<MdHome />}
                className="!border-[#FC8934] !text-[#FC8934] !normal-case !rounded-xl !px-8 !py-3 !font-bold"
              >
                Back to Home
              </Button>
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-center gap-2 mt-6 text-sm text-gray-500">
          <MdShoppingBag className="text-[#FC8934] text-lg" />
          Thank you for choosing InaBazar.
        </div>

      </div>
    </section>
  );
};
