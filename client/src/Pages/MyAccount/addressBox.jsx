
import React, { useContext, useState } from "react";
import { FaHome, FaBriefcase, FaMapMarkerAlt } from "react-icons/fa";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { FaRegEdit, FaRegTrashAlt } from "react-icons/fa";

import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";

import { MyContext } from "../../App";

const ITEM_HEIGHT = 48;

const AddressBox = (props) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const context = useContext(MyContext);

  const open = Boolean(anchorEl);
  const address = props?.address;

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const removeAddress = (id) => {
    setAnchorEl(null);
    props.removeAddress(id);
  };

  const editAddress = (id) => {
    setAnchorEl(null);
    context?.setAddressMode("edit");
    context?.setAddressId(id);
    context?.setOpenAddressPanel(true);
  };

  const isHome = address?.addressType === "Home";

  return (
    <div className="group relative w-full overflow-hidden rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition duration-200 hover:border-orange-200 hover:shadow-md sm:p-5">

      {/* Left Accent */}
      <div className="absolute bottom-0 left-0 top-0 w-1 bg-gradient-to-b from-[#FC8934] to-[#ED7420]" />

      {/* Header */}
      <div className="flex items-start justify-between gap-3">

        <div className="flex min-w-0 items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#FC8934]">
            {isHome ? (
              <FaHome className="text-lg" />
            ) : (
              <FaBriefcase className="text-lg" />
            )}
          </div>

          <div className="min-w-0">
            <span className="block text-sm font-bold text-gray-800">
              {isHome ? "বাড়ির ঠিকানা" : "অফিসের ঠিকানা"}
            </span>

            <span className="mt-1 inline-flex rounded-md bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-[#ED7420]">
              {address?.addressType || "Address"}
            </span>
          </div>
        </div>

        {/* Action Menu */}
        <div className="shrink-0">
          <IconButton
            aria-label="Address options"
            aria-controls={open ? "address-menu" : undefined}
            aria-expanded={open ? "true" : undefined}
            aria-haspopup="true"
            onClick={handleClick}
            size="small"
            sx={{
              color: "#6b7280",
              backgroundColor: "#f9fafb",
              "&:hover": {
                backgroundColor: "#fff1e6",
                color: "#FC8934",
              },
            }}
          >
            <HiOutlineDotsVertical className="text-xl" />
          </IconButton>

          <Menu
            id="address-menu"
            anchorEl={anchorEl}
            open={open}
            onClose={handleClose}
            slotProps={{
              paper: {
                sx: {
                  width: "155px",
                  borderRadius: "10px",
                  boxShadow: "0 5px 20px rgba(0,0,0,0.10)",
                },
              },
            }}
          >
            <MenuItem
              onClick={() => editAddress(address?._id)}
              sx={{ fontSize: "13px", py: 1.2 }}
            >
              <ListItemIcon>
                <FaRegEdit className="text-[#FC8934]" />
              </ListItemIcon>
              Edit Address
            </MenuItem>

            <MenuItem
              onClick={() => removeAddress(address?._id)}
              sx={{ fontSize: "13px", py: 1.2, color: "#dc2626" }}
            >
              <ListItemIcon>
                <FaRegTrashAlt className="text-red-500" />
              </ListItemIcon>
              Delete
            </MenuItem>
          </Menu>
        </div>
      </div>

      {/* Customer Information */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-gray-100 pb-3">

        <span className="text-xs font-semibold text-gray-800">
          {context?.userData?.name}
        </span>

        <span className="text-xs text-gray-500">
          {context?.userData?.mobile}
        </span>

      </div>

      {/* Address Details */}
      <div className="mt-3 flex items-start gap-2">

        <FaMapMarkerAlt className="mt-1 shrink-0 text-sm text-[#FC8934]" />

        <div className="min-w-0">
          <p className="break-words text-xs leading-6 text-gray-600 sm:text-[13px]">
            {address?.address_line}
            {address?.state ? `, ${address.state}` : ""}
            {address?.upazila ? `, ${address.upazila}` : ""}
            {address?.city ? `, ${address.city}` : ""}
          </p>

          {address?.landmark && (
            <p className="mt-1 text-[11px] text-gray-400">
              কাছের পরিচিত জায়গা: {address.landmark}
            </p>
          )}
        </div>
      </div>

      {/* Delivery Location */}
      {address?.deliverylocation && (
        <div className="mt-3 flex items-center justify-between rounded-lg bg-orange-50/70 px-3 py-2">
          <span className="text-[11px] font-medium text-gray-600">
            Delivery Charge
          </span>

          <span className="text-xs font-bold text-[#ED7420]">
            ৳{address.deliverylocation}
          </span>
        </div>
      )}

    </div>
  );
};

export default AddressBox;
