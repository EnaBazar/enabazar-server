
import React, { useContext, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { CgLogIn } from "react-icons/cg";
import { FaRegUser } from "react-icons/fa6";
import {
  MdOutlinePerson,
  MdOutlinePhoneAndroid,
  MdLockOutline,
  MdArrowForward,
  MdVerifiedUser,
} from "react-icons/md";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";

import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";

import { MyContext } from "../../App";
import { postData } from "../../utils/api.js";

const SignUp = () => {
  const context = useContext(MyContext);

  const [isLoading, setIsLoading] = useState(false);
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const bdMobileRegex = /^01[3-9]\d{8}$/;

  const [errors, setErrors] = useState({
    name: "",
    mobile: "",
    password: "",
  });

  const [formFields, setFormFields] = useState({
    name: "",
    mobile: "",
    password: "",
  });

  const onchangeInput = (e) => {
    const { name, value } = e.target;

    if (name === "mobile") {
      const numericValue = value.replace(/\D/g, "").slice(0, 11);

      setFormFields((prev) => ({
        ...prev,
        mobile: numericValue,
      }));

      setErrors((prev) => ({
        ...prev,
        mobile: numericValue && !bdMobileRegex.test(numericValue)
          ? "সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন"
          : "",
      }));

      return;
    }

    setFormFields((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "name") {
      setErrors((prev) => ({
        ...prev,
        name: value.trim().length < 3
          ? "নাম কমপক্ষে ৩ অক্ষরের হতে হবে"
          : "",
      }));
    }

    if (name === "password") {
      setErrors((prev) => ({
        ...prev,
        password: value.trim().length < 3
          ? "পাসওয়ার্ড কমপক্ষে ৩ অক্ষরের হতে হবে"
          : "",
      }));
    }
  };

  const valideValue = Object.values(formFields).every(
    (el) => el.trim() !== ""
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!bdMobileRegex.test(formFields.mobile)) {
      context.openAlertBox("error", "সঠিক মোবাইল নাম্বার দিন");
      return;
    }

    if (formFields.name.trim().length < 3) {
      context.openAlertBox("error", "নাম কমপক্ষে ৩ অক্ষরের হতে হবে");
      return;
    }

    if (formFields.password.trim().length < 3) {
      context.openAlertBox("error", "পাসওয়ার্ড কমপক্ষে ৩ অক্ষরের হতে হবে");
      return;
    }

    setIsLoading(true);

    try {
      const res = await postData("/auth/register", formFields);

      if (!res?.error) {
        context.openAlertBox(
          "success",
          res?.message || "Registered Successfully"
        );

        context?.openOtpPanel({
          mobile: formFields.mobile,
        });

        setFormFields({
          name: "",
          mobile: "",
          password: "",
        });

        setErrors({
          name: "",
          mobile: "",
          password: "",
        });
      } else {
        context.openAlertBox(
          "error",
          res?.message || "Registration failed"
        );
      }
    } catch (error) {
      context.openAlertBox(
        "error",
        error?.response?.data?.message || "কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="min-h-screen w-full bg-[#fffaf6] relative overflow-hidden">

      {/* Background Decoration */}
      <div className="absolute -top-32 -right-32 w-[350px] h-[350px] rounded-full bg-orange-100/60 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 -left-32 w-[350px] h-[350px] rounded-full bg-orange-100/50 blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 w-full px-5 sm:px-8 py-4 flex items-center justify-between">

        <Link to="/" className="flex items-center">
          <img
            src="/logo.png"
            alt="InaBazar"
            className="w-[125px] sm:w-[150px] object-contain"
          />
        </Link>

        <div className="hidden sm:flex items-center gap-2">

          <NavLink to="/login">
            <Button className="!rounded-full !px-5 !py-2 !text-gray-700 !normal-case">
              <CgLogIn className="text-[19px] mr-1" />
              Login
            </Button>
          </NavLink>

          <NavLink to="/sign-up">
            <Button className="!rounded-full !px-5 !py-2 !bg-orange-500 !text-white hover:!bg-orange-600 !normal-case">
              <FaRegUser className="text-[15px] mr-2" />
              Sign Up
            </Button>
          </NavLink>

        </div>
      </header>

      {/* Signup Content */}
      <div className="relative z-10 flex items-center justify-center px-4 pt-5 pb-12 sm:pt-8">

        <div className="w-full max-w-[480px]">

          {/* Signup Card */}
          <div className="bg-white rounded-[24px] sm:rounded-[30px] border border-orange-100 shadow-[0_15px_60px_rgba(234,88,12,0.08)] px-5 sm:px-10 py-8 sm:py-10">

            {/* Heading */}
            <div className="text-center mb-8">

              <div className="mx-auto mb-4 w-[65px] h-[65px] rounded-2xl bg-orange-50 flex items-center justify-center">
                <MdOutlinePerson className="text-[36px] text-orange-600" />
              </div>

              <h1 className="text-[23px] sm:text-[27px] font-extrabold text-gray-900">
                নতুন অ্যাকাউন্ট তৈরি করুন
              </h1>

              <p className="text-[13px] sm:text-[14px] text-gray-500 mt-2">
                InaBazar-এ যোগ দিন এবং সহজেই কেনাকাটা করুন
              </p>

            </div>

            {/* Form */}
            <form onSubmit={handleSubmit}>

              {/* Name */}
              <div className="mb-5">

                <TextField
                  fullWidth
                  name="name"
                  value={formFields.name}
                  onChange={onchangeInput}
                  error={!!errors.name}
                  helperText={errors.name}
                  label="আপনার সম্পূর্ণ নাম"
                  placeholder="আপনার নাম লিখুন"
                  InputProps={{
                    startAdornment: (
                      <MdOutlinePerson className="text-[22px] text-gray-400 mr-2 shrink-0" />
                    ),
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "12px",
                      backgroundColor: "#fff",
                    },
                    "& .MuiOutlinedInput-root.Mui-focused fieldset": {
                      borderColor: "#f97316",
                    },
                    "& .MuiInputLabel-root.Mui-focused": {
                      color: "#ea580c",
                    },
                  }}
                />

              </div>

              {/* Mobile */}
              <div className="mb-5">

                <TextField
                  fullWidth
                  type="tel"
                  name="mobile"
                  value={formFields.mobile}
                  onChange={onchangeInput}
                  error={!!errors.mobile}
                  helperText={errors.mobile}
                  label="মোবাইল নাম্বার"
                  placeholder="01XXXXXXXXX"
                  inputProps={{ maxLength: 11 }}
                  InputProps={{
                    startAdornment: (
                      <MdOutlinePhoneAndroid className="text-[22px] text-gray-400 mr-2 shrink-0" />
                    ),
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "12px",
                      backgroundColor: "#fff",
                    },
                    "& .MuiOutlinedInput-root.Mui-focused fieldset": {
                      borderColor: "#f97316",
                    },
                    "& .MuiInputLabel-root.Mui-focused": {
                      color: "#ea580c",
                    },
                  }}
                />

              </div>

              {/* Password */}
              <div className="mb-4">

                <TextField
                  fullWidth
                  type={isShowPassword ? "text" : "password"}
                  name="password"
                  value={formFields.password}
                  onChange={onchangeInput}
                  error={!!errors.password}
                  helperText={errors.password}
                  label="পাসওয়ার্ড"
                  placeholder="পাসওয়ার্ড লিখুন"
                  InputProps={{
                    startAdornment: (
                      <MdLockOutline className="text-[22px] text-gray-400 mr-2 shrink-0" />
                    ),
                    endAdornment: (
                      <button
                        type="button"
                        onClick={() => setIsShowPassword(!isShowPassword)}
                        className="text-gray-500 hover:text-orange-600 p-1"
                        aria-label={
                          isShowPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {isShowPassword ? (
                          <IoMdEye className="text-[22px]" />
                        ) : (
                          <IoMdEyeOff className="text-[22px]" />
                        )}
                      </button>
                    ),
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "12px",
                      backgroundColor: "#fff",
                    },
                    "& .MuiOutlinedInput-root.Mui-focused fieldset": {
                      borderColor: "#f97316",
                    },
                    "& .MuiInputLabel-root.Mui-focused": {
                      color: "#ea580c",
                    },
                  }}
                />

              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between mb-5">

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      sx={{
                        color: "#f97316",
                        "&.Mui-checked": {
                          color: "#ea580c",
                        },
                      }}
                    />
                  }
                  label={
                    <span className="text-[13px] text-gray-600">
                      Remember Me
                    </span>
                  }
                />

                <div className="flex items-center gap-1 text-green-600">
                  <MdVerifiedUser className="text-[17px]" />
                  <span className="text-[11px] font-semibold">
                    Secure Signup
                  </span>
                </div>

              </div>

              {/* Login Link */}
              <div className="flex items-center justify-center gap-1 mb-6 text-[13px]">

                <span className="text-gray-500">
                  আগে থেকেই অ্যাকাউন্ট আছে?
                </span>

                <Link
                  to="/login"
                  className="text-orange-600 font-bold hover:text-orange-700"
                >
                  Login করুন
                </Link>

              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={!valideValue || isLoading}
                fullWidth
                className="!normal-case !rounded-xl !py-[13px] !text-[15px] !font-bold !bg-orange-500 hover:!bg-orange-600 !text-white disabled:!bg-gray-300 !shadow-[0_6px_15px_rgba(234,88,12,0.20)]"
              >

                {isLoading ? (
                  <CircularProgress size={23} color="inherit" />
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Create Account
                    <MdArrowForward className="text-[21px]" />
                  </span>
                )}

              </Button>

            </form>

            {/* Bottom Note */}
            <div className="mt-7 pt-5 border-t border-gray-100 text-center">

              <p className="text-[11px] text-gray-400 leading-5">
                আপনার তথ্য নিরাপদে সংরক্ষণ করা হবে।
                <br />
                InaBazar-এর সাথে থাকার জন্য ধন্যবাদ।
              </p>

            </div>

          </div>

          {/* Footer */}
          <p className="text-center text-[11px] text-gray-400 mt-6">
            © {new Date().getFullYear()} InaBazar. All Rights Reserved.
          </p>

        </div>

      </div>

    </section>
  );
};

export default SignUp;
