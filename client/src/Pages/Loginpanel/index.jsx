
import React, { useContext, useState } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

import { MyContext } from "../../App";
import { postData } from "../../utils/api";

const LoginPanel = () => {
  const context = useContext(MyContext);

  const [isLoading, setIsLoading] = useState(false);

  const [formFields, setFormFields] = useState({
    name: "",
    mobile: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    mobile: "",
  });

  const bdMobileRegex = /^01[3-9]\d{8}$/;

  // Validate name
  const validateName = (value) => {
    if (!value.trim()) {
      return "আপনার নাম লিখুন";
    }

    if (value.trim().length < 3) {
      return "নাম কমপক্ষে ৩ অক্ষরের হতে হবে";
    }

    return "";
  };

  // Validate mobile
  const validateMobile = (value) => {
    if (!value) {
      return "মোবাইল নাম্বার লিখুন";
    }

    if (!bdMobileRegex.test(value)) {
      return "সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন";
    }

    return "";
  };

  // Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "mobile") {
      const numericValue = value.replace(/\D/g, "").slice(0, 11);

      setFormFields((prev) => ({
        ...prev,
        mobile: numericValue,
      }));

      setErrors((prev) => ({
        ...prev,
        mobile: numericValue ? validateMobile(numericValue) : "",
      }));
    }

    if (name === "name") {
      setFormFields((prev) => ({
        ...prev,
        name: value,
      }));

      setErrors((prev) => ({
        ...prev,
        name: value ? validateName(value) : "",
      }));
    }
  };

  // Open Register Panel
  const openRegister = () => {
    context?.setOpenLoginPanel(false);

    setTimeout(() => {
      context?.setOpenRegisterPanel(true);
    }, 250);
  };

  // Login Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    const nameError = validateName(formFields.name);
    const mobileError = validateMobile(formFields.mobile);

    setErrors({
      name: nameError,
      mobile: mobileError,
    });

    if (nameError || mobileError) {
      return;
    }

    try {
      setIsLoading(true);

      const res = await postData(
        "/auth/login",
        {
          name: formFields.name.trim(),
          mobile: formFields.mobile,
        },
        {
          withCredentials: true,
        }
      );

      if (res?.error === false) {
        // Save tokens
        if (res?.data?.accesstoken) {
          localStorage.setItem(
            "accesstoken",
            res.data.accesstoken
          );
        }

        if (res?.data?.refreshtoken) {
          localStorage.setItem(
            "refreshtoken",
            res.data.refreshtoken
          );
        }

        context.openAlertBox(
          "success",
          res?.message || "Login successful"
        );

        context.setIsLogin(true);
        context?.setOpenLoginPanel(false);

        setFormFields({
          name: "",
          mobile: "",
        });

        setErrors({
          name: "",
          mobile: "",
        });

        window.location.reload();

      } else {
        context.openAlertBox(
          "error",
          res?.message || "Login failed"
        );

        // If account does not exist, offer registration
        if (
          res?.message?.toLowerCase()?.includes("register") ||
          res?.message?.toLowerCase()?.includes("not found")
        ) {
          openRegister();
        }
      }

    } catch (error) {
      console.error("Login Error:", error);

      context.openAlertBox(
        "error",
        error?.response?.data?.message ||
        "Something went wrong! Please try again."
      );

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="w-full overflow-hidden rounded-2xl border border-orange-100 bg-white p-6 shadow-2xl sm:p-8">

      {/* Header */}
      <div className="mb-8 text-center">

        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50">
          <span className="text-3xl font-bold text-[#FC8934]">
            I
          </span>
        </div>

        <h2 className="text-2xl font-bold text-gray-800">
          Welcome Back!
        </h2>

        <p className="mt-2 text-[13px] text-gray-500">
          আপনার নাম ও মোবাইল নাম্বার দিন
        </p>

      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Name */}
        <div>
          <TextField
            fullWidth
            className="!mb-4"
            label="আপনার নাম"
            name="name"
            value={formFields.name}
            onChange={handleChange}
            error={!!errors.name}
            helperText={errors.name}
            disabled={isLoading}
            autoComplete="name"
            inputProps={{
              maxLength: 60,
            }}
            sx={{
              "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: "#FC8934",
              },
              "& .MuiInputLabel-root.Mui-focused": {
                color: "#FC8934",
              },
            }}
          />
        </div>

        {/* Mobile */}
        <div>
          <TextField
            fullWidth
            label="মোবাইল নাম্বার"
            name="mobile"
            value={formFields.mobile}
            onChange={handleChange}
            error={!!errors.mobile}
            helperText={errors.mobile || "উদাহরণ: 017XXXXXXXX"}
            disabled={isLoading}
            autoComplete="tel-national"
            inputProps={{
              maxLength: 11,
              inputMode: "numeric",
            }}
            sx={{
              "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: "#FC8934",
              },
              "& .MuiInputLabel-root.Mui-focused": {
                color: "#FC8934",
              },
            }}
          />
        </div>

        {/* Login Button */}
        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={isLoading}
          sx={{
            height: 50,
            borderRadius: "12px",
            textTransform: "none",
            fontSize: "15px",
            fontWeight: 700,
            backgroundColor: "#FC8934",
            boxShadow: "0 6px 18px rgba(252,137,52,0.25)",
            "&:hover": {
              backgroundColor: "#ed7826",
            },
            "&:disabled": {
              backgroundColor: "#f5c49f",
              color: "#fff",
            },
          }}
        >
          {isLoading ? (
            <CircularProgress size={23} color="inherit" />
          ) : (
            "Login to Your Account"
          )}
        </Button>

        {/* Register */}
        <div className="border-t border-gray-100 pt-5 text-center">

          <p className="text-[12px] text-gray-500">
            আপনার আগে রেজিস্ট্রেশন করা না থাকলে?
          </p>

          <button
            type="button"
            disabled={isLoading}
            onClick={openRegister}
            className="mt-2 text-[14px] font-bold text-[#FC8934] transition hover:text-orange-700 hover:underline"
          >
            Create New Account
          </button>

        </div>

      </form>

      {/* Footer */}
      <p className="mt-6 text-center text-[10px] text-gray-400">
        Secure Login | InaBazar
      </p>

    </section>
  );
};

export default LoginPanel;
