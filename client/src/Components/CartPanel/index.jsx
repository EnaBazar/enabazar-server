
import React, { useContext } from "react";
import { Link } from "react-router-dom";
import {
  MdOutlineDeleteOutline,
  MdShoppingBag,
  MdArrowForward,
  MdClose,
} from "react-icons/md";
import { Button } from "@mui/material";
import { MyContext } from "../../App";
import { deleteData } from "../../utils/api";

const CartPanel = (props) => {
  const context = useContext(MyContext);

  const cartItems = props?.data || context?.cartData || [];

  const removeItem = (id) => {
    if (!id) return;

    deleteData(`/cart/delete-cart-item/${id}`)
      .then((res) => {
if (
  res?.error === false ||
  res?.success === true ||
  res?.message === "Cart item deleted"
) {
          context?.openAlertBox("success", "Cart item removed");
          context?.getCartItems();
        } else {
          context?.openAlertBox("error", "Unable to remove item");
        }
      })
      .catch(() => {
        context?.openAlertBox("error", "Something went wrong");
      });
  };

  const formatPrice = (amount) =>
    Number(amount || 0).toLocaleString("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 0,
    });

  const getVariantText = (item) => {
    const options = item?.selectedOptions || {};

    const variantDetails = Object.entries(options)
      .filter(([, value]) => value !== undefined && value !== null && value !== "")
      .map(([key, value]) => {
        const label = key.charAt(0).toUpperCase() + key.slice(1);
        return `${label}: ${value}`;
      });

    if (variantDetails.length > 0) {
      return variantDetails.join(" | ");
    }

    return [
      item?.color && `Color: ${item.color}`,
      item?.weight && `Weight: ${item.weight}`,
      item?.size && `Size: ${item.size}`,
      item?.Ram && `RAM: ${item.Ram}`,
    ]
      .filter(Boolean)
      .join(" | ");
  };

  const totalAmount = cartItems.reduce(
    (total, item) =>
      total +
      (Number(item?.subTotal) ||
        Number(item?.price || 0) * Number(item?.quantity || 0)),
    0
  );

  return (
    <div className="w-full h-full flex flex-col bg-white">

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center">
            <MdShoppingBag className="text-[#FC8934] text-2xl" />
          </div>

          <div>
            <h3 className="text-lg font-bold text-gray-800">
              Shopping Cart
            </h3>
            <p className="text-xs text-gray-500">
              {cartItems.length} items in your cart
            </p>
          </div>
        </div>

        <button
          onClick={() => context?.setOpenCartPanel(false)}
          className="w-9 h-9 rounded-full bg-gray-100 hover:bg-orange-100 flex items-center justify-center transition"
        >
          <MdClose className="text-xl text-gray-600" />
        </button>
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto px-5 py-4">

        {cartItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-24 h-24 rounded-full bg-orange-50 flex items-center justify-center mb-5">
              <MdShoppingBag className="text-5xl text-[#FC8934]" />
            </div>

            <h3 className="text-lg font-bold text-gray-800">
              Your cart is empty!
            </h3>

            <p className="text-sm text-gray-500 mt-2">
              Looks like you haven't added anything yet.
            </p>

            <Button
              onClick={() => context?.setOpenCartPanel(false)}
              className="!mt-5 !bg-[#FC8934] !text-white !rounded-lg !px-6 !py-2"
            >
              Continue Shopping
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {cartItems.map((item, index) => {
              const variantText = getVariantText(item);

              const itemSubtotal =
                Number(item?.subTotal) ||
                Number(item?.price || 0) * Number(item?.quantity || 0);

              return (
                <div
                  key={item?._id || `${item?.productId}-${item?.variantId || index}`}
                  className="flex gap-4 p-3 rounded-xl border border-gray-100 hover:border-orange-200 hover:shadow-sm transition"
                >
                  <Link
                    to={`/product/${item?.productId}`}
                    onClick={() => context?.setOpenCartPanel(false)}
                    className="w-24 h-24 flex-shrink-0 bg-gray-50 rounded-lg overflow-hidden"
                  >
                    <img
                      src={item?.image}
                      alt={item?.productTitle || "Product"}
                      className="w-full h-full object-contain hover:scale-105 transition-transform"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item?.productId}`}
                      onClick={() => context?.setOpenCartPanel(false)}
                      className="text-sm font-semibold text-gray-800 hover:text-[#FC8934] line-clamp-2"
                    >
                      {item?.productTitle}
                    </Link>

                    {variantText && (
                      <p className="text-xs text-orange-600 mt-2 break-words">
                        {variantText}
                      </p>
                    )}

                    <p className="text-xs text-gray-500 mt-2">
                      Price: {formatPrice(item?.price)}
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      Quantity: {item?.quantity}
                    </p>

                    <div className="flex items-center justify-between mt-3">
                      <span className="text-base font-bold text-[#FC8934]">
                        {formatPrice(itemSubtotal)}
                      </span>

                      <button
                        onClick={() => removeItem(item?._id)}
                        className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 flex items-center justify-center transition"
                        title="Remove item"
                      >
                        <MdOutlineDeleteOutline className="text-xl text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Summary */}
      {cartItems.length > 0 && (
        <div className="border-t border-gray-100 bg-white px-5 py-5 shadow-[0_-5px_20px_rgba(0,0,0,0.04)]">

          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">
              Subtotal ({cartItems.length} items)
            </span>

            <span className="font-semibold text-gray-800">
              {formatPrice(totalAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between mb-4 pt-3 border-t border-dashed border-gray-200">
            <span className="font-bold text-gray-800">
              Total
            </span>

            <span className="text-xl font-bold text-[#FC8934]">
              {formatPrice(totalAmount)}
            </span>
          </div>

          <div className="flex gap-3">
            <Link
              to="/Cart"
              className="flex-1"
              onClick={() => context?.setOpenCartPanel(false)}
            >
              <Button
                fullWidth
                className="!normal-case !font-semibold !rounded-xl !border !border-[#FC8934] !text-[#FC8934] !py-3 hover:!bg-orange-50"
                variant="outlined"
              >
                View Cart
              </Button>
            </Link>

            <Link
              to="/checkout"
              className="flex-1"
              onClick={() => context?.setOpenCartPanel(false)}
            >
              <Button
                fullWidth
                className="!normal-case !font-semibold !rounded-xl !bg-[#FC8934] !text-white !py-3 hover:!bg-[#ed7620]"
                variant="contained"
                endIcon={<MdArrowForward />}
              >
                Checkout
              </Button>
            </Link>
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            Thank you for shopping with InaBazar ❤️
          </p>
        </div>
      )}
    </div>
  );
};

export default CartPanel;
