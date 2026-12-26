
import React, { useContext, useState } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";
import { Link, useNavigate } from "react-router-dom";
import { postData } from "../../utils/api";
import { MyContext } from "../../App";

const Register = () => {
  const context = useContext(MyContext);
  const navigate = useNavigate();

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

  const onchangeInput = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;

    if (name === "mobile") {
      updatedValue = value.replace(/\D/g, "").slice(0, 11);
    }

    setFormFields((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {
      name: "",
      mobile: "",
      password: "",
    };

    if (!formFields.name.trim()) {
      newErrors.name = "আপনার সম্পূর্ণ নাম লিখুন";
    } else if (formFields.name.trim().length < 3) {
      newErrors.name = "নাম কমপক্ষে ৩ অক্ষরের হতে হবে";
    }

    if (!formFields.mobile.trim()) {
      newErrors.mobile = "মোবাইল নাম্বার লিখুন";
    } else if (!/^01[3-9]\d{8}$/.test(formFields.mobile)) {
      newErrors.mobile = "সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন";
    }

    if (!formFields.password) {
      newErrors.password = "পাসওয়ার্ড লিখুন";
    } else if (formFields.password.length < 6) {
      newErrors.password = "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে";
    }

    setErrors(newErrors);

    return !Object.values(newErrors).some(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      context.openAlertBox("error", "সঠিক তথ্য দিয়ে ফর্মটি পূরণ করুন");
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
          res?.message || "Registration successful. OTP পাঠানো হয়েছে।"
        );

        localStorage.setItem("userEmail", formFields.mobile);

        navigate("/verify-otp", {
          state: { mobile: formFields.mobile },
        });

        setFormFields({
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
          "Registration failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="section py-10 px-4 bg-[#fffaf6]">
      <div className="container mx-auto">

        <div className="card !shadow-xl !w-full !max-w-[430px] !m-auto !rounded-2xl !bg-white p-6 sm:p-9 border border-orange-100">

          {/* Header */}
          <div className="text-center !mb-7">

            <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-50 flex items-center justify-center !mb-4">
              <span className="text-[#FC8934] text-3xl font-bold">
                ই
              </span>
            </div>

            <h2 className="text-[23px] font-bold text-gray-800">
              নতুন অ্যাকাউন্ট তৈরি করুন
            </h2>

            <p className="text-[13px] text-gray-500 !mt-2 leading-6">
              ইনা বাজারে স্বাগতম! আপনার মোবাইল নাম্বার দিয়ে
              সহজেই রেজিস্ট্রেশন করুন।
            </p>

          </div>

          <form className="w-full" onSubmit={handleSubmit}>

            {/* Name */}
            <div className="form-group w-full !mb-5">

              <TextField
                type="text"
                id="name"
                name="name"
                value={formFields.name}
                disabled={isLoading}
                label="আপনার সম্পূর্ণ নাম"
                variant="outlined"
                className="w-full"
                onChange={onchangeInput}
                error={Boolean(errors.name)}
                helperText={errors.name}
                fullWidth
              />

            </div>

            {/* Mobile */}
            <div className="form-group w-full !mb-5">

              <TextField
                type="tel"
                id="mobile"
                name="mobile"
                value={formFields.mobile}
                disabled={isLoading}
                label="মোবাইল নাম্বার"
                placeholder="01XXXXXXXXX"
                variant="outlined"
                className="w-full"
                onChange={onchangeInput}
                error={Boolean(errors.mobile)}
                helperText={errors.mobile}
                fullWidth
                inputProps={{
                  inputMode: "numeric",
                  maxLength: 11,
                }}
              />

            </div>

            {/* Password */}
            <div className="form-group w-full !mb-5 relative">

              <TextField
                type={isShowPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formFields.password}
                disabled={isLoading}
                label="পাসওয়ার্ড"
                variant="outlined"
                className="w-full"
                onChange={onchangeInput}
                error={Boolean(errors.password)}
                helperText={errors.password}
                fullWidth
              />

              <Button
                type="button"
                disabled={isLoading}
                onClick={() => setIsShowPassword((prev) => !prev)}
                className="!absolute !top-[10px] !right-[8px] !w-[35px] !h-[35px] !min-w-[35px] !rounded-full !text-gray-600"
              >
                {isShowPassword ? (
                  <IoMdEye className="text-[20px]" />
                ) : (
                  <IoMdEyeOff className="text-[20px]" />
                )}
              </Button>

            </div>

            {/* Submit */}
            <div className="w-full !mt-6 !mb-5">

              <Button
                type="submit"
                disabled={isLoading}
                className="!w-full !h-[50px] !rounded-xl !bg-[#FC8934] hover:!bg-[#e97624] !text-white !font-bold !text-[15px] !normal-case !shadow-md disabled:!bg-orange-300"
              >
                {isLoading ? (
                  <>
                    <CircularProgress
                      size={22}
                      color="inherit"
                      className="!mr-2"
                    />
                    Registering...
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>

            </div>

            {/* Login Link */}
            <div className="text-center border-t border-gray-100 !pt-5">

              <p className="text-[13px] text-gray-500">
                ইতিমধ্যে অ্যাকাউন্ট আছে?
                <Link
                  className="!ml-1 !font-bold !text-[#FC8934] hover:!text-orange-700"
                  to="/login"
                >
                  Sign In
                </Link>
              </p>

            </div>

          </form>

        </div>

      </div>
    </section>
  );
};

export default Register;
