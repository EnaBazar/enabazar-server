
import React, { useContext, useState } from "react";
import {
  FaUser,
  FaPhoneAlt,
  FaArrowLeft,
  FaCheckCircle,
  FaShieldAlt,
  FaMobileAlt,
} from "react-icons/fa";

import { MyContext } from "../../App";
import { postData } from "../../utils/api";

const LoginPanel = () => {
  const context = useContext(MyContext);

  const [isLoading, setIsLoading] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState("");

  const [formFields, setFormFields] = useState({
    name: "",
    mobile: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    mobile: "",
  });

  const bdMobileRegex = /^01[3-9]\d{8}$/;

  const validateName = (value) => {
    if (!value.trim()) return "আপনার নাম লিখুন";
    if (value.trim().length < 3) return "নাম কমপক্ষে ৩ অক্ষরের হতে হবে";
    return "";
  };

  const validateMobile = (value) => {
    if (!value) return "মোবাইল নাম্বার লিখুন";
    if (!bdMobileRegex.test(value)) return "সঠিক ১১ ডিজিটের নাম্বার দিন";
    return "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    const newValue =
      name === "mobile"
        ? value.replace(/\D/g, "").slice(0, 11)
        : value;

    setFormFields((prev) => ({
      ...prev,
      [name]: newValue,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]:
        name === "name"
          ? validateName(newValue)
          : validateMobile(newValue),
    }));
  };

  const openRegister = () => {
    context?.setOpenLoginPanel(false);

    setTimeout(() => {
      context?.setOpenRegisterPanel(true);
    }, 250);
  };

  // Login / Send OTP
  const handleSubmit = async (e) => {
    e.preventDefault();

    const nameError = validateName(formFields.name);
    const mobileError = validateMobile(formFields.mobile);

    setErrors({
      name: nameError,
      mobile: mobileError,
    });

    if (nameError || mobileError) return;

    try {
      setIsLoading(true);

      const res = await postData(
        "/auth/login",
        {
          name: formFields.name.trim(),
          mobile: formFields.mobile,
        },
        { withCredentials: true }
      );

      if (res?.error === false) {
        if (res?.requiresOtp) {
          setOtpStep(true);
          setOtp("");

          context.openAlertBox(
            "success",
            res.message || "আপনার মোবাইলে OTP পাঠানো হয়েছে"
          );
          return;
        }

        if (res?.data?.accesstoken) {
          localStorage.setItem("accesstoken", res.data.accesstoken);
        }

        if (res?.data?.refreshtoken) {
          localStorage.setItem("refreshtoken", res.data.refreshtoken);
        }

        context.openAlertBox(
          "success",
          res.message || "Login successful"
        );

        context.setIsLogin(true);
        context.setOpenLoginPanel(false);

        window.location.reload();
      } else {
        context.openAlertBox(
          "error",
          res?.message || "Login failed"
        );
      }
    } catch (error) {
      console.error("Login Error:", error);

      context.openAlertBox(
        "error",
        error?.response?.data?.message || "Something went wrong!"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      context.openAlertBox("error", "৬ ডিজিটের OTP লিখুন");
      return;
    }

    try {
      setIsLoading(true);

      const res = await postData(
        "/auth/verify-otp",
        {
          mobile: formFields.mobile,
          otp,
        },
        { withCredentials: true }
      );

      if (res?.error === false) {
        if (res?.data?.accesstoken) {
          localStorage.setItem("accesstoken", res.data.accesstoken);
        }

        if (res?.data?.refreshtoken) {
          localStorage.setItem("refreshtoken", res.data.refreshtoken);
        }

        context.openAlertBox(
          "success",
          "Mobile verified successfully"
        );

        context.setIsLogin(true);
        context.setOpenLoginPanel(false);

        window.location.reload();
      } else {
        context.openAlertBox(
          "error",
          res?.message || "OTP verification failed"
        );
      }
    } catch (error) {
      console.error("OTP Error:", error);

      context.openAlertBox(
        "error",
        error?.response?.data?.message || "Invalid or expired OTP"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#FC8934] focus:bg-white focus:ring-2 focus:ring-orange-100 disabled:opacity-60";

  return (
    <div className="relative mx-auto w-full  overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-xl">

      {/* Compact Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#FC8934] to-[#ED7420] px-5 pb-7 pt-5 text-center text-white">

        <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full border-[16px] border-white/10" />
        <div className="absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-white/10" />

       

        <h2 className="relative z-10 text-xl font-extrabold">
          {otpStep ? "Verify Your Number" : "Welcome to InaBazar"}
        </h2>

        <p className="relative z-10 mt-1 text-sm">
          {otpStep
            ? "আপনার মোবাইল নাম্বারটি যাচাই করুন"
            : "আপনার বিশ্বস্ত অনলাইন বাজার"}
        </p>
      </div>

      {/* Content */}
      <div className="relative z-10 -mt-3 rounded-t-2xl bg-white px-5 pb-5 pt-5">

        {!otpStep ? (
          <>
            

            <form onSubmit={handleSubmit} className="space-y-3.5">

              {/* Name */}
              <div>
                <label className="!mb-1.5 block text-xs font-semibold text-gray-700">
                  আপনার নাম
                </label>

                <div className="relative  !mb-2">
                  <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-gray-400" />

                  <input
                    name="name"
                    placeholder="আপনার সম্পূর্ণ নাম"
                    value={formFields.name}
                    onChange={handleChange}
                    disabled={isLoading}
                    maxLength={60}
                    autoComplete="name"
                    className={inputClass}
                  />
                </div>

                {errors.name && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Mobile */}
              <div>
                <label className="!mb-1.5 block text-xs font-semibold text-gray-700">
                  মোবাইল নাম্বার
                </label>

         <div className="relative !mb-2">
  <FaPhoneAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-gray-400" />

  <input
    type="tel"
    name="mobile"
    placeholder="017XXXXXXXX"
    value={formFields.mobile}
    onChange={handleChange}
    disabled={isLoading}
    maxLength={11}
    inputMode="numeric"
    autoComplete="tel-national"
    className={inputClass}
  />
</div>

                {errors.mobile ? (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.mobile}
                  </p>
                ) : (
                  <p className="mt-1 text-[10px] text-gray-400">
                    ১১ ডিজিটের মোবাইল নাম্বার লিখুন
                  </p>
                )}
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#FC8934] to-[#EF7623] py-3 text-sm font-bold text-white shadow-md shadow-orange-100 transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Please wait...
                  </>
                ) : (
                  <>
                    Login to Your Account
                    <span>→</span>
                  </>
                )}
              </button>

              {/* Register */}
              <div className="border-t border-gray-100 pt-3 text-center">
                <p className="text-[11px] text-gray-500">
                  আপনার আগে অ্যাকাউন্ট নেই?
                </p>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={openRegister}
                  className="mt-1 text-xs font-bold text-[#FC8934] hover:underline"
                >
                  Create New Account
                </button>
              </div>
            </form>
          </>
        ) : (
          <>
        

            <form onSubmit={handleVerifyOtp} className="space-y-3.5">

              <div>
          
                <input
                  type="text"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="000000"
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  disabled={isLoading}
                  className="w-full !mb-2 rounded-lg border-2 border-orange-100 bg-orange-50/50 px-3 py-3 text-center text-2xl font-extrabold tracking-[0.5em] text-gray-800 outline-none transition focus:border-[#FC8934] focus:bg-white focus:ring-2 focus:ring-orange-100"
                />

                <p className="mt-1 text-center text-[10px] text-gray-400">
                  SMS-এ পাওয়া ৬ ডিজিটের কোডটি লিখুন
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length !== 6}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#FC8934] to-[#EF7623] py-3 text-sm font-bold text-white shadow-md shadow-orange-100 transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <FaCheckCircle />
                    Verify OTP & Login
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setOtpStep(false);
                  setOtp("");
                }}
                className="flex w-full items-center justify-center gap-2 py-1.5 text-xs font-semibold text-gray-500 hover:text-[#FC8934]"
              >
                <FaArrowLeft />
                Back to Login
              </button>
            </form>
          </>
        )}

        {/* Footer */}
        <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-gray-100 pt-3 text-[10px] text-gray-400">
          <FaShieldAlt className="text-green-500" />
          Secure Shopping | InaBazar
        </div>
      </div>
    </div>
  );
};

export default LoginPanel;
