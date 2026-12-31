
import React, { useContext, useEffect, useState } from "react";
import { MyContext } from "../../App";

import {
  Autocomplete,
  Button,
  CircularProgress,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
} from "@mui/material";

import {
  FaMapMarkerAlt,
  FaHome,
  FaBriefcase,
  FaMapPin,
  FaRoad,
  FaCity,
  FaLocationArrow,
  FaSave,
} from "react-icons/fa";

import { fetchDataFromApi, postData, editData } from "../../utils/api";
import { bdLocations } from "../../data/bdLocations";

const AddAddress = () => {
  const context = useContext(MyContext);

  const [formFields, setFormFields] = useState({
    address_line: "",
    city: "",
    upazila: "",
    state: "",
    userId: context?.userData?._id || "",
    addressType: "",
    deliverylocation: "",
    landmark: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  const isEdit = context?.addressMode === "edit";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormFields((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const {
      address_line,
      city,
      upazila,
      state,
      landmark,
      addressType,
      deliverylocation,
    } = formFields;

    if (!address_line.trim()) return "আপনার বাড়ি/বাসা/অফিসের নাম লিখুন";
    if (!state.trim()) return "রাস্তার নাম লিখুন";
    if (!city) return "জেলা নির্বাচন করুন";
    if (!upazila) return "উপজেলা নির্বাচন করুন";
    if (!landmark.trim()) return "কাছের পরিচিত জায়গার নাম লিখুন";
    if (!addressType) return "ঠিকানার ধরন নির্বাচন করুন";
    if (!deliverylocation) return "Delivery Location নির্বাচন করুন";

    return null;
  };

  useEffect(() => {
    if (isEdit && context?.addressId) {
      fetchDataFromApi(`/address/selectAddress/${context.addressId}`).then(
        (res) => {
          const addr = res?.address || {};

          setFormFields({
            address_line: addr.address_line || "",
            city: addr.city || "",
            upazila: addr.upazila || "",
            state: addr.state || "",
            userId: addr.userId || context?.userData?._id || "",
            addressType: addr.addressType || "",
            deliverylocation: addr.deliverylocation || "",
            landmark: addr.landmark || "",
          });
        }
      );
    }
  }, [context?.addressMode, context?.addressId]);

  const resetForm = () => {
    setFormFields({
      address_line: "",
      city: "",
      upazila: "",
      state: "",
      userId: context?.userData?._id || "",
      addressType: "",
      deliverylocation: "",
      landmark: "",
    });

    context?.getUserDeatils();

    setTimeout(() => {
      context?.setOpenAddressPanel(false);
    }, 500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errorMsg = validateForm();

    if (errorMsg) {
      context.openAlertBox("error", errorMsg);
      return;
    }

    setIsLoading(true);

    try {
      let res;

      if (isEdit) {
        res = await editData(
          `/address/${context?.addressId}`,
          formFields,
          { withCredentials: true }
        );
      } else {
        res = await postData(
          "/address/add",
          formFields,
          { withCredentials: true }
        );
      }

      if (!res?.error) {
        context.openAlertBox(
          "success",
          isEdit
            ? "Address Updated Successfully"
            : "Address Added Successfully"
        );

        if (isEdit) {
          context?.setAddressMode("add");
        }

        resetForm();
      } else {
        context.openAlertBox("error", res?.message || "Something went wrong");
      }
    } catch (error) {
      context.openAlertBox("error", "Something went wrong. Please try again.");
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
    <form
      onSubmit={handleSubmit}
      className="relative mx-auto flex h-screen w-full max-w-[430px] flex-col overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-xl lg:h-[80vh]"
    >
      {/* Header */}
      <div className="relative shrink-0 overflow-hidden bg-gradient-to-r from-[#FC8934] to-[#ED7420] px-5 py-4 text-white">
        <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/10" />
        <div className="absolute -bottom-12 left-10 h-24 w-24 rounded-full bg-white/10" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
            <FaMapMarkerAlt className="text-xl" />
          </div>

          <div>
            <h2 className="text-base font-bold">
              {isEdit ? "ঠিকানা পরিবর্তন করুন" : "নতুন ঠিকানা যোগ করুন"}
            </h2>
            <p className="mt-0.5 text-[11px] text-white/85">
              আপনার সঠিক * Delivery Address * দিন
            </p>
          </div>
        </div>
      </div>

      {/* Form Body */}
      <div className="flex-1 space-y-3 overflow-y-auto bg-white px-5 py-5">

        {/* Address */}
        <div className="flex items-center gap-2 !mb-4">
          <FaHome className="text-sm text-[#FC8934]" />
          <span className="text-xs font-bold text-gray-700">
            ঠিকানার বিস্তারিত
          </span>
        </div>

        <TextField
        className="!mb-4"
          fullWidth
          size="small"
          label="আপনার বাড়ি/বাসা/অফিসের নাম"
          name="address_line"
          value={formFields.address_line}
          disabled={isLoading}
          onChange={handleChange}
          sx={inputStyle}
        />

        <TextField
          fullWidth
          className="!mb-4"
          size="small"
          label="রাস্তা"
          name="state"
          value={formFields.state}
          disabled={isLoading}
          onChange={handleChange}
          sx={inputStyle}
        />

        {/* District */}
        <Autocomplete
          fullWidth
          className="!mb-4"
          options={Object.keys(bdLocations)}
          value={formFields.city}
          disabled={isLoading}
          onChange={(event, newValue) => {
            setFormFields((prev) => ({
              ...prev,
              city: newValue || "",
              upazila: "",
            }));
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="জেলা নির্বাচন করুন"
              size="small"
              sx={inputStyle}
            />
          )}
        />

        {/* Upazila */}
        <Autocomplete
          fullWidth
          className="!mb-4"
          options={formFields.city ? bdLocations[formFields.city] : []}
          value={formFields.upazila}
          disabled={!formFields.city || isLoading}
          onChange={(event, newValue) => {
            setFormFields((prev) => ({
              ...prev,
              upazila: newValue || "",
            }));
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="উপজেলা নির্বাচন করুন"
              size="small"
              sx={inputStyle}
            />
          )}
        />

        <TextField
          fullWidth
          className="!mb-4"
          size="small"
          label="কাছের পরিচিত জায়গার নাম"
          name="landmark"
          value={formFields.landmark}
          disabled={isLoading}
          onChange={handleChange}
          sx={inputStyle}
        />

        {/* Address Type */}
        <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 !mb-2">
          <div className="!mb-4 flex items-center gap-2">
            <FaHome className="text-sm text-[#FC8934]" />
            <span className="text-xs font-bold text-gray-700">
              ঠিকানার ধরন
            </span>
          </div>

          <FormControl disabled={isLoading}>
            <RadioGroup
              row
              value={formFields.addressType}
              onChange={(e) =>
                setFormFields((prev) => ({
                  ...prev,
                  addressType: e.target.value,
                }))
              }
            >
              <FormControlLabel
                value="Home"
                control={
                  <Radio
                    size="small"
                    sx={{ color: "#FC8934", "&.Mui-checked": { color: "#FC8934" } }}
                  />
                }
                label={<span className="text-xs">বাড়ি</span>}
              />

              <FormControlLabel
                value="Work"
                control={
                  <Radio
                    size="small"
                    sx={{ color: "#FC8934", "&.Mui-checked": { color: "#FC8934" } }}
                  />
                }
                label={<span className="text-xs">অফিস</span>}
              />
            </RadioGroup>
          </FormControl>
        </div>

        {/* Delivery Location */}
        <div className="rounded-xl border border-orange-100 bg-orange-50/50 p-3">
          <div className="mb-2 flex items-center gap-2">
            <FaLocationArrow className="text-sm text-[#FC8934]" />
            <span className="text-xs font-bold text-gray-700">
              Delivery Location
            </span>
          </div>

          <FormControl disabled={isLoading}>
            <RadioGroup
              value={formFields.deliverylocation}
              onChange={(e) =>
                setFormFields((prev) => ({
                  ...prev,
                  deliverylocation: e.target.value,
                }))
              }
            >
              <FormControlLabel
                value="70"
                control={
                  <Radio
                    size="small"
                    sx={{ color: "#FC8934", "&.Mui-checked": { color: "#FC8934" } }}
                  />
                }
                label={<span className="text-xs">ফেনী সদর — ৳৭০</span>}
              />

              <FormControlLabel
                value="100"
                control={
                  <Radio
                    size="small"
                    sx={{ color: "#FC8934", "&.Mui-checked": { color: "#FC8934" } }}
                  />
                }
                label={<span className="text-xs">ফেনী সদরের বাহিরে — ৳১০০</span>}
              />

              <FormControlLabel
                value="130"
                control={
                  <Radio
                    size="small"
                    sx={{ color: "#FC8934", "&.Mui-checked": { color: "#FC8934" } }}
                  />
                }
                label={<span className="text-xs">বাংলাদেশের অন্যান্য শহর — ৳১৩০</span>}
              />
            </RadioGroup>
          </FormControl>
        </div>
      </div>

      {/* Footer Button */}
      <div className="shrink-0 border-t border-gray-100 bg-white p-4">
        <Button
          type="submit"
          fullWidth
          disabled={isLoading}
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
          }}
        >
          {isLoading ? (
            <CircularProgress size={20} sx={{ color: "white" }} />
          ) : (
            <span className="flex items-center justify-center gap-2">
              <FaSave />
              {isEdit ? "Update Address" : "Save Address"}
            </span>
          )}
        </Button>
      </div>
    </form>
  );
};

export default AddAddress;
