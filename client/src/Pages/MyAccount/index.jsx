
import React, { useContext, useEffect, useState } from "react";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";

import AccountSidebar from "../../Components/AccountSidebar";
import { MyContext } from "../../App";
import { useNavigate } from "react-router-dom";
import { editData } from "../../utils/api";

import {
  FaUser,
  FaPhoneAlt,
  FaUserEdit,
  FaShieldAlt,
} from "react-icons/fa";

const MyAccount = () => {
  const context = useContext(MyContext);
  const navigate = useNavigate();

  const bdMobileRegex = /^01[3-9]\d{8}$/;

  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState("");

  const [errors, setErrors] = useState({
    mobile: "",
    name: "",
  });

  const [formFields, setFormFields] = useState({
    name: "",
    mobile: "",
  });

  // Redirect if not logged in
  useEffect(() => {
    const token = localStorage.getItem("accesstoken");

    if (!token) {
      navigate("/");
    }
  }, [context?.isLogin, navigate]);

  // Load user data
  useEffect(() => {
    if (context?.userData?._id) {
      setUserId(context.userData._id);

      setFormFields({
        name: context.userData.name || "",
        mobile: context.userData.mobile || "",
      });
    }
  }, [context?.userData]);

  // Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "mobile") {
      const numericValue = value.replace(/\D/g, "");

      if (numericValue.length <= 11) {
        setFormFields((prev) => ({
          ...prev,
          mobile: numericValue,
        }));

        setErrors((prev) => ({
          ...prev,
          mobile:
            numericValue.length > 0 && !bdMobileRegex.test(numericValue)
              ? "সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন"
              : "",
        }));
      }
    } else {
      setFormFields((prev) => ({
        ...prev,
        [name]: value,
      }));

      if (name === "name") {
        setErrors((prev) => ({
          ...prev,
          name:
            value.trim().length > 0 && value.trim().length < 3
              ? "নাম কমপক্ষে ৩ অক্ষরের হতে হবে"
              : "",
        }));
      }
    }
  };

  const valideValue =
    formFields.name.trim().length >= 3 &&
    bdMobileRegex.test(formFields.mobile) &&
    !errors.mobile &&
    !errors.name;

  // Profile Update
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!valideValue || !userId) return;

    setIsLoading(true);

    try {
      const res = await editData(
        `/auth/${userId}`,
        formFields,
        { withCredentials: true }
      );

      const response = res?.data || res;

      if (response?.error === false) {
        context.openAlertBox(
          "success",
          response?.message || "Profile Updated Successfully"
        );

        // Mobile number changed: open OTP verification
        if (response?.isMobileChange === true) {
          context?.openUpdateOtpPanel({
            mobile: formFields.mobile,
          });
        } else {
          context?.getUserDeatils?.();
        }
      } else {
        context.openAlertBox(
          "error",
          response?.message || "Profile Update Failed"
        );
      }
    } catch (error) {
      context.openAlertBox(
        "error",
        error?.response?.data?.message || "Something went wrong"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "10px",
      backgroundColor: "#fafafa",
      fontSize: "13px",
      "& fieldset": {
        borderColor: "#e5e7eb",
      },
      "&:hover fieldset": {
        borderColor: "#FC8934",
      },
      "&.Mui-focused fieldset": {
        borderColor: "#FC8934",
      },
    },
    "& .MuiInputLabel-root": {
      fontSize: "12px",
    },
  };

  return (
    <section className="w-full bg-gray-50/50 py-6 lg:py-10">
      <div className="container mx-auto flex flex-col gap-5 px-3 sm:px-4 lg:flex-row lg:gap-6">

        {/* Sidebar */}
        <aside className="w-full lg:w-1/4">
          <AccountSidebar />
        </aside>

        {/* Main Content */}
        <main className="flex w-full flex-col gap-5 lg:w-3/4">

          <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">

            {/* Header */}
            <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-4 sm:px-5">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#FC8934]">
                <FaUserEdit className="text-xl" />
              </div>

              <div>
                <h2 className="text-sm font-bold text-gray-800">
                  My Profile
                </h2>
                <p className="mt-0.5 text-[11px] text-gray-500">
                  Manage your personal information
                </p>
              </div>
            </div>

            {/* Profile Form */}
            <div className="p-4 sm:p-5">

              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-4"
              >

                {/* Full Name */}
                <div>
                  <label className="!mb-2 flex items-center gap-2 text-xs font-semibold text-gray-700">
                    <FaUser className="text-[#FC8934]" />
                    Full Name
                  </label>

                  <TextField
                    fullWidth
                    placeholder="আপনার পুরো নাম লিখুন"
                    size="small"
                    name="name"
                    value={formFields.name}
                    disabled={isLoading}
                    onChange={handleChange}
                    error={!!errors.name}
                    helperText={errors.name}
                    sx={inputStyle}
                  />
                </div>

                {/* Mobile Number */}
                <div>
                  <label className="!mb-2 flex items-center gap-2 text-xs font-semibold text-gray-700">
                    <FaPhoneAlt className="text-[#FC8934]" />
                    Mobile Number
                  </label>

                  <TextField
                  className="!mb-2"
                    fullWidth
                    placeholder="01XXXXXXXXX"
                    size="small"
                    name="mobile"
                    value={formFields.mobile}
                    disabled={isLoading}
                    onChange={handleChange}
                    error={!!errors.mobile}
                    helperText={errors.mobile}
                    inputProps={{
                      maxLength: 11,
                      inputMode: "numeric",
                    }}
                    sx={inputStyle}
                  />

                  <p className="mt-1.5 text-[10px] text-gray-400">
                    মোবাইল নম্বর পরিবর্তন করলে OTP Verification প্রয়োজন হবে।
                  </p>
                </div>

                {/* Security Info */}
                <div className="flex items-start gap-2 rounded-xl border border-orange-100 bg-orange-50/50 p-3">
                  <FaShieldAlt className="mt-0.5 shrink-0 text-sm text-[#FC8934]" />

                  <p className="text-[11px] leading-5 text-gray-600">
                    আপনার মোবাইল নম্বরটি অ্যাকাউন্টের সঙ্গে সংযুক্ত থাকবে।
                    নম্বর পরিবর্তনের ক্ষেত্রে নতুন নম্বর Verify করতে হবে।
                  </p>
                </div>

                {/* Update Button */}
                <div className="border-t border-gray-100 pt-4">
                  <Button
                    type="submit"
                    fullWidth
                    disabled={!valideValue || isLoading}
                    variant="contained"
                    sx={{
                      minHeight: "42px",
                      borderRadius: "10px",
                      background: "linear-gradient(90deg, #FC8934, #ED7420)",
                      fontSize: "13px",
                      fontWeight: 700,
                      textTransform: "none",
                      boxShadow: "0 4px 12px rgba(252,137,52,0.2)",
                      "&:hover": {
                        background: "linear-gradient(90deg, #ED7420, #FC8934)",
                      },
                      "&.Mui-disabled": {
                        background: "#f3c6a5",
                        color: "#fff",
                      },
                    }}
                  >
                    {isLoading ? (
                      <CircularProgress size={20} sx={{ color: "white" }} />
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <FaUserEdit />
                        Update Profile
                      </span>
                    )}
                  </Button>
                </div>

              </form>
            </div>
          </div>
        </main>
      </div>
    </section>
  );
};

export default MyAccount;
