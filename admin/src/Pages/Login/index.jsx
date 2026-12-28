
import React, { useContext, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { CgLogIn } from "react-icons/cg";
import { FaRegUser } from "react-icons/fa6";
import {
  MdOutlinePhoneAndroid,
  MdOutlinePerson,
  MdArrowForward,
  MdVerifiedUser,
} from "react-icons/md";
import { MyContext } from "../../App";
import CircularProgress from "@mui/material/CircularProgress";
import { postData } from "../../utils/api";
import {
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
} from "@mui/material";

const Login = () => {
  const context = useContext(MyContext);

  const [isLoading, setIsLoading] = useState(false);
  const [formFields, setFormFields] = useState({
    mobile: "",
    name: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    mobile: "",
  });

  const [rememberMe, setRememberMe] = useState(true);

  const bdMobileRegex = /^01[3-9]\d{8}$/;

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
    }

    if (name === "name") {
      setFormFields((prev) => ({
        ...prev,
        name: value,
      }));

      setErrors((prev) => ({
        ...prev,
        name: value.trim().length > 0 && value.trim().length < 3
          ? "নাম কমপক্ষে ৩ অক্ষরের হতে হবে"
          : "",
      }));
    }
  };

  const valideValue =
    formFields.name.trim().length >= 3 &&
    bdMobileRegex.test(formFields.mobile) &&
    !errors.name &&
    !errors.mobile;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formFields.mobile) {
      context.openAlertBox("error", "Please enter your mobile number");
      return;
    }

    if (!bdMobileRegex.test(formFields.mobile)) {
      context.openAlertBox("error", "সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন");
      return;
    }

    if (formFields.name.trim().length < 3) {
      context.openAlertBox("error", "Please enter your name correctly");
      return;
    }

    try {
      setIsLoading(true);

      const res = await postData(
        "/auth/loginotp",
        {
          ...formFields,
          name: formFields.name.trim(),
        },
        { withCredentials: true }
      );

      if (res?.error !== true) {
        if (res?.message === "আপনাকে প্রবেশের জন্য অনুমতি নিতে হবে") {
          context.openAlertBox("error", res.message);
          return;
        }

        context.openAlertBox("success", "OTP পাঠানো হয়েছে");

        context.openOtpPanel({
          mobile: formFields.mobile,
          type: "login",
        });
      } else {
        context.openAlertBox(
          "error",
          res?.message || "Login failed"
        );
      }
    } catch (err) {
      console.error("Login Error:", err);

      context.openAlertBox(
        "error",
        err?.response?.data?.message ||
          "Something went wrong. Please try again later."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="min-h-screen w-full bg-[#fff8f3] relative overflow-hidden flex flex-col">

      {/* BACKGROUND DECORATION */}
      <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full bg-orange-200/30 blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-orange-300/20 blur-3xl pointer-events-none"></div>

      {/* HEADER */}
      <header className="relative z-10 w-full px-5 md:px-10 py-5 flex items-center justify-between">

        <Link to="/login" className="flex items-center">
          <img
            src="/logo.png"
            alt="InaBazar Logo"
            className="w-[125px] md:w-[155px] h-auto object-contain"
          />
        </Link>

        <div className="flex items-center gap-2">

          <NavLink to="/login">
            <Button
              startIcon={<CgLogIn />}
              sx={{
                color: "#ea580c",
                textTransform: "none",
                fontWeight: 700,
                borderRadius: "30px",
                px: 2,
              }}
            >
              Login
            </Button>
          </NavLink>

          <NavLink to="/sign-up">
            <Button
              startIcon={<FaRegUser />}
              variant="outlined"
              sx={{
                color: "#ea580c",
                borderColor: "#fed7aa",
                textTransform: "none",
                fontWeight: 700,
                borderRadius: "30px",
                px: 2,
                "&:hover": {
                  borderColor: "#ea580c",
                  background: "#fff7ed",
                },
              }}
            >
              Sign Up
            </Button>
          </NavLink>

        </div>
      </header>

      {/* LOGIN CONTENT */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">

        <div className="w-full max-w-[460px]">

          {/* LOGIN CARD */}
          <div className="bg-white rounded-2xl md:rounded-3xl border border-orange-100 shadow-[0_15px_60px_rgba(234,88,12,0.08)] overflow-hidden">

            {/* TOP ORANGE AREA */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-7 md:py-9 text-center relative overflow-hidden">

              <div className="absolute w-32 h-32 bg-white/10 rounded-full -top-12 -right-8"></div>
              <div className="absolute w-24 h-24 bg-white/10 rounded-full -bottom-12 -left-5"></div>

              <div className="relative z-10">

                <div className="w-14 h-14 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center mx-auto mb-3">
                  <MdOutlinePhoneAndroid className="text-white text-3xl" />
                </div>

                <h1 className="text-xl md:text-2xl font-bold text-white">
                  স্বাগতম!
                </h1>

                <p className="text-sm text-orange-50 mt-2">
                  আপনার মোবাইল নাম্বার দিয়ে প্রবেশ করুন
                </p>

              </div>
            </div>

            {/* FORM */}
            <div className="p-5 sm:p-7 md:p-8">

              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-800">
                  Login to Your Account
                </h2>

                <p className="text-xs text-gray-400 mt-1">
                  আপনার তথ্য দিয়ে লগইন করুন এবং OTP ভেরিফাই করুন।
                </p>
              </div>

              <form onSubmit={handleSubmit}>

                {/* NAME INPUT */}
                <div className="mb-5">

                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    আপনার নাম
                  </label>

                  <TextField
                    fullWidth
                    type="text"
                    name="name"
                    placeholder="আপনার নাম লিখুন"
                    value={formFields.name}
                    disabled={isLoading}
                    onChange={onchangeInput}
                    error={!!errors.name}
                    helperText={errors.name}
                    InputProps={{
                      startAdornment: (
                        <MdOutlinePerson className="text-gray-400 text-xl mr-2" />
                      ),
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "10px",
                        background: "#fff",
                        fontSize: "14px",
                        "&.Mui-focused fieldset": {
                          borderColor: "#f97316",
                        },
                      },
                      "& .MuiInputLabel-root.Mui-focused": {
                        color: "#f97316",
                      },
                    }}
                  />

                </div>

                {/* MOBILE INPUT */}
                <div className="mb-4">

                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    মোবাইল নাম্বার
                  </label>

                  <TextField
                    fullWidth
                    type="tel"
                    name="mobile"
                    placeholder="01XXXXXXXXX"
                    value={formFields.mobile}
                    disabled={isLoading}
                    onChange={onchangeInput}
                    error={!!errors.mobile}
                    helperText={errors.mobile}
                    inputProps={{
                      maxLength: 11,
                      inputMode: "numeric",
                    }}
                    InputProps={{
                      startAdornment: (
                        <MdOutlinePhoneAndroid className="text-gray-400 text-xl mr-2" />
                      ),
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "10px",
                        background: "#fff",
                        fontSize: "14px",
                        "&.Mui-focused fieldset": {
                          borderColor: "#f97316",
                        },
                      },
                    }}
                  />

                </div>

                {/* REMEMBER ME */}
                <div className="flex items-center justify-between mb-5">

                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        sx={{
                          color: "#d1d5db",
                          "&.Mui-checked": {
                            color: "#f97316",
                          },
                        }}
                      />
                    }
                    label={
                      <span className="text-xs text-gray-500">
                        Remember Me
                      </span>
                    }
                  />

                  <div className="flex items-center gap-1 text-green-600">
                    <MdVerifiedUser />
                    <span className="text-[11px] font-semibold">
                      Secure Login
                    </span>
                  </div>

                </div>

                {/* SIGNUP LINK */}
                <div className="flex items-center justify-between gap-2 mb-6 bg-orange-50 rounded-lg px-3 py-3">

                  <span className="text-xs text-gray-600">
                    নতুন অ্যাকাউন্ট প্রয়োজন?
                  </span>

                  <Link
                    to="/sign-up"
                    className="text-sm font-bold text-orange-600 hover:text-orange-700"
                  >
                    Sign Up
                  </Link>

                </div>

                {/* LOGIN BUTTON */}
                <Button
                  type="submit"
                  fullWidth
                  disabled={!valideValue || isLoading}
                  endIcon={!isLoading && <MdArrowForward />}
                  sx={{
                    height: "49px",
                    borderRadius: "10px",
                    background: "linear-gradient(90deg,#f97316,#ea580c)",
                    color: "#fff",
                    fontSize: "15px",
                    fontWeight: 700,
                    textTransform: "none",
                    boxShadow: "0 5px 15px rgba(234,88,12,0.20)",
                    "&:hover": {
                      background: "linear-gradient(90deg,#ea580c,#c2410c)",
                    },
                    "&.Mui-disabled": {
                      background: "#fed7aa",
                      color: "#fff",
                    },
                  }}
                >
                  {isLoading ? (
                    <CircularProgress size={23} color="inherit" />
                  ) : (
                    "Login with OTP"
                  )}
                </Button>

              </form>

              {/* FOOTER */}
              <div className="text-center mt-6">
                <p className="text-[11px] text-gray-400">
                  Your information is protected and secure.
                </p>
              </div>

            </div>
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            © {new Date().getFullYear()} InaBazar. All rights reserved.
          </p>

        </div>
      </main>

    </section>
  );
};

export default Login;
