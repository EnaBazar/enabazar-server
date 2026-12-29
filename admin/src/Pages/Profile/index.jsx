
import React, { useContext, useEffect, useState } from "react";
import { MyContext } from "../../App";
import {
  editData,
  fetchDataFromApi,
  deleteData,
  uploadImage,
} from "../../utils/api";

import CircularProgress from "@mui/material/CircularProgress";
import { useNavigate } from "react-router-dom";
import { Button, TextField } from "@mui/material";

import {
  FiEdit,
  FiTrash2,
  FiMapPin,
  FiPlus,
  FiUser,
  FiPhone,
  FiCamera,
  FiHome,
  FiCheckCircle,
} from "react-icons/fi";

const Profile = () => {
  const context = useContext(MyContext);
  const navigate = useNavigate();

  const bdMobileRegex = /^01[3-9]\d{8}$/;

  const [previews, setPreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [address, setAddress] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [deletingAddress, setDeletingAddress] = useState("");

  const [errors, setErrors] = useState({ mobile: "" });

  const [formFields, setFormFields] = useState({
    name: "",
    mobile: "",
  });

  const [userId, setUserId] = useState("");

  /* ================= LOGIN CHECK ================= */

  useEffect(() => {
    const token = localStorage.getItem("accesstoken");

    if (!token) {
      navigate("/login");
    }
  }, [context?.isLogin, navigate]);

  /* ================= LOAD ADDRESS ================= */

  const loadAddress = async () => {
    if (!context?.userData?._id) return;

    try {
      const res = await fetchDataFromApi(
        `/address/get?userId=${context.userData._id}`
      );

      const addressData = res?.data || [];

      setAddress(addressData);

      if (context.setAddress) {
        context.setAddress(addressData);
      }
    } catch (error) {
      console.error("Address loading error:", error);
    }
  };

  /* ================= LOAD USER ================= */

  useEffect(() => {
    if (context?.userData?._id) {
      setUserId(context.userData._id);

      setFormFields({
        name: context.userData.name || "",
        mobile: context.userData.mobile || "",
      });

      if (
        context?.userData?.avatar &&
        context.userData.avatar.length > 0
      ) {
        setPreviews([context.userData.avatar]);
      } else {
        setPreviews([]);
      }

      loadAddress();
    }
  }, [context?.userData]);

  /* ================= ADDRESS REFRESH ================= */

  useEffect(() => {
    if (
      context?.userData?._id &&
      !context?.isOpenFullScreenPanel?.open
    ) {
      loadAddress();
    }
  }, [context?.isOpenFullScreenPanel?.open]);

  /* ================= INPUT CHANGE ================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "mobile") {
      const numericValue = value.replace(/\D/g, "").slice(0, 11);

      setFormFields((prev) => ({
        ...prev,
        mobile: numericValue,
      }));

      setErrors({
        mobile: numericValue && !bdMobileRegex.test(numericValue)
          ? "সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন"
          : "",
      });
    } else {
      setFormFields((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const isValid =
    formFields.name.trim().length >= 3 &&
    bdMobileRegex.test(formFields.mobile) &&
    !errors.mobile;

  /* ================= UPDATE PROFILE ================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isValid || isLoading) return;

    setIsLoading(true);

    try {
      const res = await editData(
        `/auth/${userId}`,
        formFields,
        { withCredentials: true }
      );

      if (!res?.data?.error) {
        context.openAlertBox(
          "success",
          res?.data?.message || "Profile Updated Successfully"
        );

        const oldMobile = context?.userData?.mobile;
        const newMobile = formFields.mobile;

        if (oldMobile !== newMobile) {
          context.openUpdateOtpPanel({
            mobile: newMobile,
          });
        }
      } else {
        context.openAlertBox(
          "error",
          res?.data?.message || "Update Failed"
        );
      }
    } catch (error) {
      context.openAlertBox("error", "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  /* ================= DELETE ADDRESS ================= */

  const handleDeleteAddress = async (id) => {
    if (!window.confirm("আপনি কি এই Address টি Delete করতে চান?")) {
      return;
    }

    setDeletingAddress(id);

    try {
      const res = await deleteData(`/address/${id}`);

      if (!res?.error) {
        context.openAlertBox("success", "Address Deleted Successfully");
        loadAddress();
      } else {
        context.openAlertBox("error", "Address Delete Failed");
      }
    } catch (error) {
      context.openAlertBox("error", "Something went wrong");
    } finally {
      setDeletingAddress("");
    }
  };

  /* ================= AVATAR UPLOAD ================= */

  const onChangeFile = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      context.openAlertBox("error", "Please select a valid image");
      return;
    }

    const localPreview = URL.createObjectURL(file);

    setPreviews([localPreview]);

    const formData = new FormData();
    formData.append("avatar", file);

    setUploading(true);

    try {
      const res = await uploadImage("/auth/user-avatar", formData);

      if (res?.data?.avtar) {
        setPreviews([res.data.avtar]);

        context.setUserData((prev) => ({
          ...prev,
          avatar: res.data.avtar,
        }));

        context.openAlertBox("success", "Profile Photo Updated");
      } else {
        context.openAlertBox("error", "Image Upload Failed");
      }
    } catch (error) {
      context.openAlertBox("error", "Image Upload Failed");
    } finally {
      setUploading(false);
      URL.revokeObjectURL(localPreview);
      e.target.value = "";
    }
  };

  /* ================= ADD ADDRESS ================= */

  const handleAddAddress = () => {
    context.setAddressMode("add");
    context.setAddressId(null);

    context.setIsOpenFullScreenPanel({
      open: true,
      model: "AddNewAddress",
    });
  };

  /* ================= EDIT ADDRESS ================= */

  const handleEditAddress = (id) => {
    context.setAddressMode("edit");
    context.setAddressId(id);

    context.setIsOpenFullScreenPanel({
      open: true,
      model: "EditeAddress",
    });
  };

  /* ================= UI ================= */

  return (
    <div className="w-full min-h-screen bg-slate-50 py-6 sm:py-8 px-3 sm:px-5">

      <div className="max-w-5xl mx-auto">

        {/* PAGE HEADER */}

        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">
            My Profile
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Manage your personal information and delivery addresses.
          </p>
        </div>

        {/* PROFILE CARD */}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">

          {/* PROFILE TOP */}

          <div className="bg-gradient-to-r from-sky-600 to-blue-700 px-5 sm:px-8 py-7">

            <div className="flex flex-col sm:flex-row items-center sm:items-center gap-5">

              {/* AVATAR */}

              <div className="relative w-28 h-28 shrink-0 rounded-full border-4 border-white shadow-lg bg-white group">

                <div className="w-full h-full rounded-full overflow-hidden">

                  {uploading ? (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100">
                      <CircularProgress size={30} />
                    </div>
                  ) : (
                    <img
                      src={previews?.length ? previews[0] : "/user.png"}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  )}

                </div>

                <label className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-white text-sky-700 shadow-md flex items-center justify-center cursor-pointer hover:bg-sky-50 transition">

                  <FiCamera size={18} />

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onChangeFile}
                    disabled={uploading}
                  />

                </label>

              </div>

              {/* USER INFO */}

              <div className="text-center sm:text-left text-white">

                <h3 className="text-xl sm:text-2xl font-bold">
                  {context?.userData?.name || "My Account"}
                </h3>

                <p className="text-sm text-sky-100 mt-1 flex items-center justify-center sm:justify-start gap-2">
                  <FiPhone />
                  {context?.userData?.mobile || "Mobile number not added"}
                </p>

                <div className="mt-3 inline-flex items-center gap-2 bg-white/15 px-3 py-1 rounded-full text-xs font-medium">
                  <FiCheckCircle />
                  Customer Account
                </div>

              </div>

            </div>

          </div>

          {/* PROFILE FORM */}

          <div className="p-5 sm:p-8">

            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-800">
                Personal Information
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Update your name and mobile number.
              </p>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {/* NAME */}

                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-2 block">
                    Full Name
                  </label>

                  <TextField
                    fullWidth
                    size="small"
                    name="name"
                    placeholder="Enter your full name"
                    value={formFields.name}
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: (
                        <FiUser className="text-slate-400 mr-3" />
                      ),
                    }}
                  />

                  {formFields.name.trim().length > 0 &&
                    formFields.name.trim().length < 3 && (
                      <p className="text-xs text-red-500 mt-1">
                        Name must contain at least 3 characters.
                      </p>
                    )}
                </div>

                {/* MOBILE */}

                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-2 block">
                    Mobile Number
                  </label>

                  <TextField
                    fullWidth
                    size="small"
                    name="mobile"
                    placeholder="01XXXXXXXXX"
                    value={formFields.mobile}
                    onChange={handleChange}
                    error={!!errors.mobile}
                    helperText={errors.mobile}
                    InputProps={{
                      startAdornment: (
                        <FiPhone className="text-slate-400 mr-3" />
                      ),
                    }}
                  />
                </div>

              </div>

              {/* SAVE BUTTON */}

              <div className="mt-6 flex justify-end">

                <Button
                  type="submit"
                  variant="contained"
                  disabled={!isValid || isLoading}
                  startIcon={
                    isLoading ? null : <FiCheckCircle />
                  }
                  sx={{
                    textTransform: "none",
                    borderRadius: "10px",
                    padding: "10px 24px",
                    fontWeight: 600,
                    boxShadow: "none",
                  }}
                >

                  {isLoading ? (
                    <CircularProgress size={22} color="inherit" />
                  ) : (
                    "Save Changes"
                  )}

                </Button>

              </div>

            </form>

          </div>

        </div>

        {/* ADDRESS SECTION */}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-8">

          {/* ADDRESS HEADER */}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">

            <div>

              <div className="flex items-center gap-2">

                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                  <FiMapPin size={21} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    My Addresses
                  </h3>

                  <p className="text-xs text-slate-500">
                    Manage your delivery locations.
                  </p>
                </div>

              </div>

            </div>

            <Button
              variant="contained"
              onClick={handleAddAddress}
              startIcon={<FiPlus />}
              sx={{
                textTransform: "none",
                borderRadius: "10px",
                fontWeight: 600,
                boxShadow: "none",
                alignSelf: "flex-start",
              }}
            >
              Add New Address
            </Button>

          </div>

          {/* ADDRESS COUNT */}

          <div className="mb-5">
            <span className="inline-flex items-center gap-2 bg-sky-50 text-sky-700 px-3 py-1.5 rounded-full text-xs font-semibold">
              <FiHome />
              {address?.length || 0} Saved Addresses
            </span>
          </div>

          {/* ADDRESS LIST */}

          {address?.length > 0 ? (

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {address.map((addr) => (

                <div
                  key={addr._id}
                  className="relative border border-slate-200 rounded-xl p-5 hover:border-sky-300 hover:shadow-md transition duration-200"
                >

                  {/* ACTION BUTTONS */}

                  <div className="absolute top-4 right-4 flex items-center gap-2">

                    <button
                      type="button"
                      title="Edit Address"
                      onClick={() => handleEditAddress(addr._id)}
                      className="w-9 h-9 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition"
                    >
                      <FiEdit size={16} />
                    </button>

                    <button
                      type="button"
                      title="Delete Address"
                      disabled={deletingAddress === addr._id}
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="w-9 h-9 rounded-lg flex items-center justify-center bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition disabled:opacity-50"
                    >
                      {deletingAddress === addr._id ? (
                        <CircularProgress size={16} />
                      ) : (
                        <FiTrash2 size={16} />
                      )}
                    </button>

                  </div>

                  {/* ADDRESS TYPE */}

                  <div className="flex items-center gap-2 mb-4 pr-20">

                    <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                      <FiMapPin size={18} />
                    </div>

                    <span className="text-sm font-bold text-slate-800">
                      {addr.addressType || "Address"}
                    </span>

                  </div>

                  {/* CUSTOMER INFO */}

                  <div className="mb-3">

                    <h4 className="text-sm font-semibold text-slate-800">
                      {context?.userData?.name}
                    </h4>

                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                      <FiPhone size={13} />
                      {context?.userData?.mobile}
                    </p>

                  </div>

                  {/* FULL ADDRESS */}

                  <div className="bg-slate-50 rounded-lg p-3">

                    <p className="text-xs sm:text-sm text-slate-600 leading-6 break-words">

                      {[
                        addr.address_line,
                        addr.upazila,
                        addr.city,
                      ]
                        .filter(Boolean)
                        .join(", ")}

                    </p>

                  </div>

                </div>

              ))}

            </div>

          ) : (

            /* EMPTY ADDRESS */

            <div className="border border-dashed border-slate-300 rounded-xl py-12 px-5 text-center">

              <div className="w-16 h-16 mx-auto rounded-full bg-sky-50 text-sky-500 flex items-center justify-center mb-4">
                <FiMapPin size={28} />
              </div>

              <h4 className="text-base font-bold text-slate-700">
                No Address Found
              </h4>

              <p className="text-sm text-slate-500 mt-2 mb-5">
                Add your delivery address to make ordering easier.
              </p>

              <Button
                variant="outlined"
                onClick={handleAddAddress}
                startIcon={<FiPlus />}
                sx={{
                  textTransform: "none",
                  borderRadius: "9px",
                  fontWeight: 600,
                }}
              >
                Add Your First Address
              </Button>

            </div>

          )}

        </div>

        {/* FOOTER NOTE */}

        <p className="text-center text-xs text-slate-400 mt-6">
          Keep your profile information updated for a smooth shopping experience.
        </p>

      </div>

    </div>
  );
};

export default Profile;
