
import React, { useState, useRef } from "react";

const OtpBox = ({ length = 6, onChange }) => {
  const [otp, setOtp] = useState(new Array(length).fill(""));
  const inputRefs = useRef([]);

  // OTP Change
  const handleChange = (value, index) => {
    const numericValue = value.replace(/[^0-9]/g, "");

    if (!numericValue) {
      const newOtp = [...otp];
      newOtp[index] = "";
      setOtp(newOtp);
      onChange(newOtp.join(""));
      return;
    }

    const digits = numericValue.split("");
    const newOtp = [...otp];

    digits.forEach((digit, i) => {
      const currentIndex = index + i;

      if (currentIndex < length) {
        newOtp[currentIndex] = digit;
      }
    });

    setOtp(newOtp);
    onChange(newOtp.join(""));

    // Focus next empty input
    const nextIndex = Math.min(index + digits.length, length - 1);
    inputRefs.current[nextIndex]?.focus();
  };

  // Keyboard Handler
  const handleKeyDown = (event, index) => {
    if (event.key === "Backspace") {
      if (otp[index]) {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
        onChange(newOtp.join(""));
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }

    if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Paste OTP
  const handlePaste = (event, index) => {
    event.preventDefault();

    const pastedValue = event.clipboardData
      .getData("text")
      .replace(/[^0-9]/g, "")
      .slice(0, length - index);

    if (!pastedValue) return;

    const newOtp = [...otp];

    pastedValue.split("").forEach((digit, i) => {
      newOtp[index + i] = digit;
    });

    setOtp(newOtp);
    onChange(newOtp.join(""));

    const nextIndex = Math.min(index + pastedValue.length, length - 1);
    inputRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="otpBox flex items-center justify-center gap-2 sm:gap-3 w-full">

      {otp.map((data, index) => (
        <input
          key={index}
          ref={(el) => (inputRefs.current[index] = el)}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          pattern="[0-9]*"
          maxLength={1}
          value={data}
          onChange={(e) => handleChange(e.target.value, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={(e) => handlePaste(e, index)}
          onFocus={(e) => e.target.select()}
          aria-label={`OTP digit ${index + 1}`}
          className="
            w-10 h-12
            sm:w-12 sm:h-14
            md:w-14 md:h-14
            text-center text-xl sm:text-2xl
            font-bold text-gray-800
            bg-orange-50/50
            border-2 border-gray-200
            rounded-xl
            outline-none
            transition-all duration-200
            focus:border-orange-500
            focus:bg-white
            focus:ring-4 focus:ring-orange-100
            hover:border-orange-300
          "
        />
      ))}

    </div>
  );
};

export default OtpBox;
