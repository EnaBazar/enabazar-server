
import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import Rating from "@mui/material/Rating";
import { MdOutlineDeleteOutline } from "react-icons/md";
import { HiMinus, HiPlus } from "react-icons/hi2";
import { deleteData, editData } from "../../utils/api";
import { MyContext } from "../../App";

const CartItems = (props) => {
  const context = useContext(MyContext);
  const item = props?.item;

  const [loading, setLoading] = useState(false);
  const [selectedQty, setSelectedQty] = useState(
    Number(item?.quantity || 1)
  );

  const formatPrice = (amount) =>
    Number(amount || 0).toLocaleString("en-BD", {
      maximumFractionDigits: 0,
    });

  const variantOptions = item?.selectedOptions || {};

  const variantDetails = [
    ...Object.entries(variantOptions)
      .filter(([, value]) => value !== undefined && value !== null && value !== "")
      .map(([key, value]) => ({
        label: key.charAt(0).toUpperCase() + key.slice(1),
        value,
      })),
  ];

  if (variantDetails.length === 0) {
    if (item?.color) variantDetails.push({ label: "Color", value: item.color });
    if (item?.weight) variantDetails.push({ label: "Weight", value: item.weight });
    if (item?.size) variantDetails.push({ label: "Size", value: item.size });
    if (item?.Ram) variantDetails.push({ label: "RAM", value: item.Ram });
  }

  const subtotal =
    Number(item?.subTotal) ||
    Number(item?.price || 0) * Number(item?.quantity || 1);

  const updateQuantity = async (newQty) => {
    if (
      newQty < 1 ||
      newQty > Number(item?.countInStock || 0) ||
      loading
    ) {
      return;
    }

    setLoading(true);

    try {
      const response = await editData("/cart/update-qty", {
        _id: item?._id,
        qty: newQty,
        subTotal: Number(item?.price || 0) * newQty,
      });

      if (response?.data?.error === false || response?.error === false) {
        setSelectedQty(newQty);
        context?.getCartItems();
      } else {
        context?.openAlertBox("error", response?.data?.message || response?.message || "Unable to update quantity");
      }
    } catch (error) {
      context?.openAlertBox("error", "Unable to update quantity");
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async () => {
    if (!item?._id || loading) return;

    setLoading(true);

    try {
      const response = await deleteData(
        `/cart/delete-cart-item/${item._id}`
      );

      if (response?.error === false || response?.success === true) {
        context?.openAlertBox("success", "Cart item removed");
        context?.getCartItems();
      } else {
        context?.openAlertBox("error", "Unable to remove item");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="group relative flex flex-col sm:flex-row gap-4 p-4 md:p-5 border-b border-gray-100 hover:bg-orange-50/30 transition-all duration-300">

      {/* Product Image */}
      <Link
        to={`/product/${item?.productId}`}
        className="relative w-full sm:w-[125px] h-[180px] sm:h-[125px] shrink-0 bg-gray-50 rounded-xl overflow-hidden flex items-center justify-center"
      >
        <img
          src={item?.image}
          alt={item?.productTitle || "Product"}
          className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
        />

        {Number(item?.discount) > 0 && (
          <span className="absolute top-2 left-2 bg-[#FC8934] text-white text-[10px] font-bold px-2 py-1 rounded-md">
            {item.discount}% OFF
          </span>
        )}
      </Link>

      {/* Product Details */}
      <div className="flex-1 min-w-0">

        {/* Brand and Delete */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-bold uppercase tracking-wide text-[#FC8934] bg-orange-50 px-3 py-1 rounded-full">
            {item?.brand || "InaBazar"}
          </span>

          <button
            type="button"
            onClick={removeItem}
            disabled={loading}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all disabled:opacity-50"
            title="Remove item"
          >
            <MdOutlineDeleteOutline className="text-xl" />
          </button>
        </div>

        {/* Title */}
        <Link
          to={`/product/${item?.productId}`}
          className="block text-[15px] md:text-base font-bold text-gray-800 hover:text-[#FC8934] mt-2 line-clamp-2"
        >
          {item?.productTitle}
        </Link>

        {/* Rating */}
        <div className="mt-1">
          <Rating
            value={Number(item?.rating || 0)}
            size="small"
            readOnly
            precision={0.5}
          />
        </div>

        {/* Variant Details */}
        {variantDetails.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {variantDetails.map((variant, index) => (
              <span
                key={`${variant.label}-${index}`}
                className="text-[11px] font-semibold text-gray-600 bg-gray-100 border border-gray-200 rounded-lg px-3 py-1.5"
              >
                {variant.label}: {variant.value}
              </span>
            ))}
          </div>
        )}

        {/* Quantity and Price */}
        <div className="flex flex-wrap items-center justify-between gap-4 mt-4">

          {/* Quantity */}
          <div>
            <p className="text-[11px] font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              Quantity
            </p>

            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden h-9">

              <button
                type="button"
                disabled={selectedQty <= 1 || loading}
                onClick={() => updateQuantity(selectedQty - 1)}
                className="w-9 h-full flex items-center justify-center text-gray-600 hover:bg-orange-50 hover:text-[#FC8934] disabled:opacity-30"
              >
                <HiMinus />
              </button>

              <span className="w-10 text-center text-sm font-bold text-gray-800">
                {selectedQty}
              </span>

              <button
                type="button"
                disabled={
                  selectedQty >= Number(item?.countInStock || 0) ||
                  loading
                }
                onClick={() => updateQuantity(selectedQty + 1)}
                className="w-9 h-full flex items-center justify-center text-gray-600 hover:bg-orange-50 hover:text-[#FC8934] disabled:opacity-30"
              >
                <HiPlus />
              </button>

            </div>
          </div>

          {/* Price */}
          <div className="text-right">
            <p className="text-[11px] text-gray-400 mb-1">
              Unit Price
            </p>

            <div className="flex items-center justify-end gap-2 flex-wrap">
              <span className="text-sm font-bold text-gray-800">
                ৳{formatPrice(item?.price)}
              </span>

              {Number(item?.oldprice) > Number(item?.price) && (
                <span className="text-xs text-gray-400 line-through">
                  ৳{formatPrice(item?.oldprice)}
                </span>
              )}
            </div>

            <p className="text-[11px] text-gray-400 mt-2">
              Subtotal
            </p>

            <p className="text-lg font-extrabold text-[#FC8934]">
              ৳{formatPrice(
                Number(item?.price || 0) * selectedQty
              )}
            </p>
          </div>

        </div>

        {Number(item?.countInStock) <= 5 && (
          <p className="text-[11px] text-orange-600 mt-3">
            Only {item?.countInStock || 0} items available
          </p>
        )}

      </div>
    </div>
  );
};

export default CartItems;
