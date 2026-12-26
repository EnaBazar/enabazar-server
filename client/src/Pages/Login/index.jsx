
import React, { useContext, useEffect, useState } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

import { FcGoogle } from "react-icons/fc";
import { Link, useNavigate } from "react-router-dom";

import { MyContext } from "../../App";
import { postData } from "../../utils/api";

import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
} from "firebase/auth";

import { firebaseApp } from "../../firebase";

const auth = getAuth(firebaseApp);
const googleProvider = new GoogleAuthProvider();

const Login = () => {

  const [isLoading, setIsLoading] = useState(false);

  const [formFields, setFormFields] = useState({
    mobile: "",
    name: "",
  });

  const context = useContext(MyContext);
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const onChangeInput = (e) => {
    const { name, value } = e.target;

    setFormFields((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const isValid = Boolean(
    formFields.mobile.trim() &&
    formFields.name.trim()
  );

  // Login Success
  const handleLoginSuccess = (res) => {

    localStorage.setItem(
      "accesstoken",
      res?.data?.accesstoken
    );

    localStorage.setItem(
      "refreshtoken",
      res?.data?.refreshtoken
    );

    context.setIsLogin(true);

    context.openAlertBox(
      "success",
      res?.message || "Login successful"
    );

    navigate("/");
  };

  // Normal Login
  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!formFields.mobile.trim()) {
      context.openAlertBox(
        "error",
        "Please enter your mobile number"
      );
      return;
    }

    if (!formFields.name.trim()) {
      context.openAlertBox(
        "error",
        "Please enter your name"
      );
      return;
    }

    try {

      setIsLoading(true);

      const res = await postData(
        "/auth/login",
        {
          mobile: formFields.mobile.trim(),
          name: formFields.name.trim(),
        },
        {
          withCredentials: true,
        }
      );

      if (res?.error === false) {

        handleLoginSuccess(res);

        setFormFields({
          mobile: "",
          name: "",
        });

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
        error?.response?.data?.message ||
        "Something went wrong. Please try again."
      );

    } finally {

      setIsLoading(false);

    }
  };

  // Forgot Password
  const forgotPassword = async () => {

    if (!formFields.mobile.trim()) {

      context.openAlertBox(
        "error",
        "Please enter your registered mobile number"
      );

      return;
    }

    try {

      setIsLoading(true);

      localStorage.setItem(
        "userMobile",
        formFields.mobile.trim()
      );

      localStorage.setItem(
        "actionType",
        "forgot-password"
      );

      const res = await postData(
        "/auth/forgot-password",
        {
          mobile: formFields.mobile.trim(),
        }
      );

      if (res?.error === false) {

        context.openAlertBox(
          "success",
          res?.message
        );

        navigate("/verify");

      } else {

        context.openAlertBox(
          "error",
          res?.message || "Request failed"
        );

      }

    } catch (error) {

      console.error("Forgot Password Error:", error);

      context.openAlertBox(
        "error",
        "Unable to process your request"
      );

    } finally {

      setIsLoading(false);

    }
  };

  // Google Login
  const authWithGoogle = async () => {

    try {

      setIsLoading(true);

      const result = await signInWithPopup(
        auth,
        googleProvider
      );

      const user = result.user;

      const fields = {

        name: user.displayName || "",
        email: user.email || "",
        password: null,
        avatar: user.photoURL || "",
        mobile: user.phoneNumber || "",
        signUpWithGoogle: true,
        role: "USER",

      };

      const res = await postData(
        "/auth/authWithGoogle",
        fields
      );

      if (res?.error === false) {

        handleLoginSuccess(res);

      } else {

        context.openAlertBox(
          "error",
          res?.message || "Google login failed"
        );

      }

    } catch (error) {

      console.error("Google Login Error:", error);

      context.openAlertBox(
        "error",
        error?.response?.data?.message ||
        error?.message ||
        "Google login failed"
      );

    } finally {

      setIsLoading(false);

    }
  };

  return (

    <section className="section bg-[#fffaf6] py-10 md:py-14">

      <div className="container mx-auto px-4">

        <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-orange-100 bg-white p-6 shadow-[0_10px_40px_rgba(0,0,0,0.06)] sm:p-9">

          {/* Logo / Heading */}
          <div className="mb-7 text-center">

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50">

              <span className="text-2xl font-bold text-[#FC8934]">
                I
              </span>

            </div>

            <h2 className="text-[22px] font-bold text-gray-800">
              Welcome Back!
            </h2>

            <p className="mt-2 text-[13px] text-gray-500">
              Login to your InaBazar account
            </p>

          </div>

          {/* Login Form */}
          <form
            className="w-full"
            onSubmit={handleSubmit}
          >

            {/* Name */}
            <div className="mb-5">

              <label className="mb-2 block text-[13px] font-semibold text-gray-700">
                আপনার নাম
              </label>

              <TextField
                fullWidth
                type="text"
                name="name"
                placeholder="আপনার নাম লিখুন"
                value={formFields.name}
                disabled={isLoading}
                onChange={onChangeInput}
                size="small"
              />

            </div>

            {/* Mobile */}
            <div className="mb-4">

              <label className="mb-2 block text-[13px] font-semibold text-gray-700">
                মোবাইল নাম্বার
              </label>

              <TextField
                fullWidth
                type="tel"
                name="mobile"
                placeholder="আপনার মোবাইল নাম্বার"
                value={formFields.mobile}
                disabled={isLoading}
                onChange={onChangeInput}
                size="small"
              />

            </div>

            {/* Forgot Password */}
            <div className="mb-5 flex justify-end">

              <button
                type="button"
                onClick={forgotPassword}
                disabled={isLoading}
                className="text-[13px] font-semibold text-[#FC8934] transition hover:text-orange-700"
              >
                Forgot Password?
              </button>

            </div>

            {/* Login Button */}
            <Button
              type="submit"
              fullWidth
              disabled={!isValid || isLoading}
              className="!h-[46px] !rounded-xl !bg-[#FC8934] !text-[14px] !font-bold !normal-case !text-white hover:!bg-[#ed7826] disabled:!bg-gray-300"
            >

              {isLoading ? (
                <CircularProgress
                  size={22}
                  color="inherit"
                />
              ) : (
                "Login"
              )}

            </Button>

            {/* Register */}
            <p className="mt-6 text-center text-[13px] text-gray-600">

              Not Registered?

              <Link
                className="ml-1 font-bold text-[#FC8934] hover:underline"
                to="/register"
              >
                Sign Up
              </Link>

            </p>

            {/* Divider */}
            <div className="my-6 flex items-center gap-3">

              <div className="h-px flex-1 bg-gray-200" />

              <span className="text-[11px] text-gray-400">
                OR CONTINUE WITH
              </span>

              <div className="h-px flex-1 bg-gray-200" />

            </div>

            {/* Google Login */}
            <Button
              type="button"
              fullWidth
              disabled={isLoading}
              onClick={authWithGoogle}
              className="!h-[46px] !rounded-xl !border !border-gray-200 !bg-white !text-[13px] !font-semibold !normal-case !text-gray-700 hover:!bg-gray-50"
            >

              <FcGoogle className="mr-3 text-[21px]" />

              Continue with Google

            </Button>

          </form>

          <p className="mt-7 text-center text-[11px] text-gray-400">
            Secure Login | InaBazar
          </p>

        </div>

      </div>

    </section>

  );
};

export default Login;
