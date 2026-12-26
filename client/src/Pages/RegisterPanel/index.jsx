
import React, { useContext, useState } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";
import { MyContext } from "../../App";
import { postData } from "../../utils/api";

const RegisterPanel = () => {
  const context = useContext(MyContext);

  const [isLoading, setIsLoading] = useState(false);
  const [isShowPassword, setIsShowPassword] = useState(false);

  const [formFields, setFormFields] = useState({
    name: "",
    mobile: "",
    password: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    mobile: "",
    password: "",
  });

  const bdMobileRegex = /^01[3-9]\d{8}$/;

  // Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;

    if (name === "mobile") {
      updatedValue = value.replace(/\D/g, "").slice(0, 11);
    }

    setFormFields((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    // Name validation
    if (name === "name") {
      setErrors((prev) => ({
        ...prev,
        name:
          updatedValue.trim().length === 0
            ? ""
            : updatedValue.trim().length < 3
            ? "নাম কমপক্ষে ৩ অক্ষরের হতে হবে"
            : "",
      }));
    }

    // Mobile validation
    if (name === "mobile") {
      setErrors((prev) => ({
        ...prev,
        mobile:
          updatedValue.length === 0
            ? ""
            : !bdMobileRegex.test(updatedValue)
            ? "সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন"
            : "",
      }));
    }

    // Password validation
    if (name === "password") {
      setErrors((prev) => ({
        ...prev,
        password:
          updatedValue.length === 0
            ? ""
            : updatedValue.length < 6
            ? "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"
            : "",
      }));
    }
  };

  // Form Validation
  const validateForm = () => {
    const newErrors = {
      name: "",
      mobile: "",
      password: "",
    };

    if (!formFields.name.trim()) {
      newErrors.name = "আপনার নাম লিখুন";
    } else if (formFields.name.trim().length < 3) {
      newErrors.name = "নাম কমপক্ষে ৩ অক্ষরের হতে হবে";
    }

    if (!bdMobileRegex.test(formFields.mobile)) {
      newErrors.mobile = "সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন";
    }

    if (!formFields.password) {
      newErrors.password = "আপনার পাসওয়ার্ড লিখুন";
    } else if (formFields.password.length < 6) {
      newErrors.password = "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে";
    }

    setErrors(newErrors);

    return !Object.values(newErrors).some(Boolean);
  };

  // Register Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLoading) return;

    if (!validateForm()) {
      context.openAlertBox(
        "error",
        "সঠিক তথ্য দিয়ে ফর্মটি পূরণ করুন"
      );
      return;
    }

    try {
      setIsLoading(true);

      const res = await postData("/auth/register", {
        name: formFields.name.trim(),
        mobile: formFields.mobile,
        password: formFields.password,
      });

      console.log("REGISTER RESPONSE:", res);

      if (res?.error !== true) {
        context.openAlertBox(
          "success",
          res?.message || "Registration successful"
        );

        localStorage.setItem("userEmail", formFields.mobile);

        // Close Register Panel
        context?.setOpenRegisterPanel?.(false);

        // Open OTP Panel
        context?.openOtpPanel?.({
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
      console.error("REGISTER ERROR:", error);

      context.openAlertBox(
        "error",
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong. Please try again."
      );

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="w-full bg-white rounded-2xl overflow-hidden">

      {/* Header */}
      <div className="relative text-center px-5 pt-7 pb-6 bg-gradient-to-br from-orange-50 via-white to-orange-50 border-b border-orange-100">

        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FC8934] flex items-center justify-center shadow-lg shadow-orange-200 !mb-4">
          <span className="text-white text-3xl font-bold">
            ই
          </span>
        </div>

        <h2 className="text-[21px] font-bold text-gray-800">
          Create Your Account
        </h2>

        <p className="text-[12px] text-gray-500 !mt-2 leading-5">
          ইনা বাজারে স্বাগতম! আপনার নাম ও মোবাইল নাম্বার দিয়ে
          রেজিস্ট্রেশন করুন।
        </p>

      </div>

      {/* Form */}
      <form
        className="w-full p-5 sm:p-7"
        onSubmit={handleSubmit}
      >

        {/* Name */}
        <div className="!mb-4">

          <label className="block text-[12px] font-semibold text-gray-700 !mb-2">
            আপনার নাম
          </label>

          <TextField
            fullWidth
            size="small"
            type="text"
            id="register-name"
            name="name"
            placeholder="আপনার সম্পূর্ণ নাম"
            value={formFields.name}
            onChange={handleChange}
            error={Boolean(errors.name)}
            helperText={errors.name}
            disabled={isLoading}
          />

        </div>

        {/* Mobile */}
        <div className="!mb-4">

          <label className="block text-[12px] font-semibold text-gray-700 !mb-2">
            মোবাইল নাম্বার
          </label>

          <TextField
            fullWidth
            size="small"
            type="tel"
            id="register-mobile"
            name="mobile"
            placeholder="01XXXXXXXXX"
            value={formFields.mobile}
            onChange={handleChange}
            error={Boolean(errors.mobile)}
            helperText={errors.mobile}
            disabled={isLoading}
            inputProps={{
              inputMode: "numeric",
              maxLength: 11,
            }}
          />

        </div>

        {/* Password */}
        <div className="!mb-5">

          <label className="block text-[12px] font-semibold text-gray-700 !mb-2">
            পাসওয়ার্ড
          </label>

          <div className="relative">

            <TextField
              fullWidth
              size="small"
              type={isShowPassword ? "text" : "password"}
              id="register-password"
              name="password"
              placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড"
              value={formFields.password}
              onChange={handleChange}
              error={Boolean(errors.password)}
              helperText={errors.password}
              disabled={isLoading}
            />

            <Button
              type="button"
              disabled={isLoading}
              onClick={() =>
                setIsShowPassword((prev) => !prev)
              }
              className="!absolute !top-[3px] !right-[5px] !min-w-[38px] !w-[38px] !h-[38px] !rounded-full !text-gray-500"
            >
              {isShowPassword ? (
                <IoMdEye className="text-[19px]" />
              ) : (
                <IoMdEyeOff className="text-[19px]" />
              )}
            </Button>

          </div>

        </div>

        {/* Register Button */}
        <Button
          type="submit"
          fullWidth
          disabled={isLoading}
          className="!h-[45px] !rounded-xl !bg-[#FC8934] hover:!bg-[#e97624] !text-white !font-bold !text-[14px] !normal-case !shadow-md disabled:!bg-orange-300"
        >
          {isLoading ? (
            <>
              <CircularProgress
                size={20}
                color="inherit"
                className="!mr-2"
              />
              Registering...
            </>
          ) : (
            "Create Account"
          )}
        </Button>

        {/* Login Link */}
        <div className="text-center border-t border-gray-100 !mt-5 !pt-5">

          <p className="text-[12px] text-gray-500">
            আপনার আগের রেজিস্ট্রেশন থাকলে?
          </p>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              context?.setOpenRegisterPanel?.(false);
              context?.setOpenLoginPanel?.(true);
            }}
            className="!mt-2 text-[14px] font-bold text-[#FC8934] hover:text-orange-700 transition-colors"
          >
            Login to Your Account
          </button>

        </div>

      </form>

    </section>
  );
};

export default RegisterPanel;
