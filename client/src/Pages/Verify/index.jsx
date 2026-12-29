
import React, { useState, useContext } from "react";
import OtpBox from "../../Components/OtpBox";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import { postData } from "../../utils/api.js";
import { useNavigate } from "react-router-dom";
import { MyContext } from "../../App.jsx";

const Verify = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [otp, setOtp] = useState("");

  const history = useNavigate();
  const context = useContext(MyContext);

  const verifyOTP = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      context.openAlertBox("error", "সঠিক ৬ ডিজিটের OTP দিন");
      return;
    }

    try {
      setIsLoading(true);

      const actionType = localStorage.getItem("actionType");

      // নতুন Mobile Registration OTP
      if (actionType === "new-mobile-register") {
        const mobile = localStorage.getItem("userMobile");

        const res = await postData("/auth/verify-otp", {
          mobile,
          otp,
        });

        if (res?.error === false) {
          if (res?.data?.accesstoken) {
            localStorage.setItem("accesstoken", res.data.accesstoken);
          }

          if (res?.data?.refreshtoken) {
            localStorage.setItem("refreshtoken", res.data.refreshtoken);
          }

          localStorage.removeItem("userMobile");
          localStorage.removeItem("actionType");

          context.openAlertBox("success", "Account verified successfully");

          context.setIsLogin(true);
          history("/");
          return;
        }

        context.openAlertBox("error", res?.message || "OTP verification failed");
        return;
      }

      // পুরোনো Email Verification
      if (actionType !== "forgot-password") {
        const res = await postData("/auth/verifyemail", {
          email: localStorage.getItem("userEmail"),
          otp,
        });

        if (res?.error === false) {
          context.openAlertBox("success", res?.message);
          localStorage.removeItem("userEmail");
          history("/login");
        } else {
          context.openAlertBox("error", res?.message);
        }

        return;
      }

      // Forgot Password OTP
      const res = await postData("/auth/verify-forgot-password-otp", {
        email: localStorage.getItem("userEmail"),
        otp,
      });

      if (res?.error === false) {
        context.openAlertBox("success", res?.message);
        history("/forgot-password");
      } else {
        context.openAlertBox("error", res?.message);
      }

    } catch (error) {
      context.openAlertBox(
        "error",
        error?.response?.data?.message || "OTP verification failed"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const actionType = localStorage.getItem("actionType");
  const isMobileOtp = actionType === "new-mobile-register";

  return (
    <section className="section py-10">
      <div className="container">
        <div className="card !shadow-md !w-full max-w-[400px] !m-auto !rounded-md !bg-white p-5 sm:px-12">

          <div className="text-center flex items-center justify-center">
            <img src="/verify.png" width="60" alt="Verify OTP" />
          </div>

          <h3 className="text-center text-[18px] mt-4 mb-1">
            Verify OTP
          </h3>

          <p className="text-center mt-0 mb-4 text-sm">
            OTP পাঠানো হয়েছে{" "}
            <span className="text-[#FC8934] font-bold">
              {isMobileOtp
                ? localStorage.getItem("userMobile")
                : localStorage.getItem("userEmail")}
            </span>
          </p>

          <form onSubmit={verifyOTP}>
            <div className="text-center flex items-center justify-center flex-col">
              <OtpBox length={6} onChange={setOtp} />
            </div>

            <br />

            <div className="w-full max-w-[300px] m-auto">
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full btn-org btn-sm"
              >
                {isLoading ? (
                  <CircularProgress color="inherit" size={23} />
                ) : (
                  "Verify OTP"
                )}
              </Button>
            </div>
          </form>

        </div>
      </div>
    </section>
  );
};

export default Verify;
