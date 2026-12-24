
import React, { useContext, useEffect, useState } from "react";
import "../ProductItem/style.css";
import { Link, useNavigate } from "react-router-dom";
import Rating from "@mui/material/Rating";
import Button from "@mui/material/Button";

import { FaRegHeart } from "react-icons/fa";
import { IoGitCompareOutline } from "react-icons/io5";
import { MdOutlineShoppingCart, MdZoomOutMap } from "react-icons/md";
import { MdClose, MdVerified } from "react-icons/md";
import { IoMdHeart } from "react-icons/io";

import { MyContext } from "../../App";
import { deleteData, editData, postData } from "../../utils/api";

const ProductItem = (props) => {
  const item = props?.item;

  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [isAddedInMyList, setIsAddedInMyList] = useState(false);
  const [cartItem, setCartItem] = useState([]);
  const [activeTab, setActiveTab] = useState(null);
  const [isShowTab, setIsShowTab] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTabName, setSelectedTabName] = useState(null);

  const history = useNavigate();
  const context = useContext(MyContext);

  const images = item?.images || [];
  const isOutOfStock = Number(item?.countInStock) <= 0;

  const discount =
    item?.oldPrice > item?.price && item?.oldPrice > 0
      ? Math.round(
          ((item.oldPrice - item.price) / item.oldPrice) * 100
        )
      : Number(item?.discount) || 0;

  // Cart
  const addToCart = (products, userId, qty) => {
    const productItem = {
      _id: products?._id,
      name: products?.name,
      image: products?.images?.[0],
      rating: products?.rating,
      price: products?.price,
      oldprice: products?.oldPrice,
      discount: products?.discount,
      brand: products?.brand,
      quantity: qty,
      subTotal: parseInt(products?.price * qty),
      countInStock: products?.countInStock,
      weight: products?.productWeight?.length ? selectedTabName : "",
      size: products?.size?.length ? selectedTabName : "",
      Ram: products?.productRam?.length ? selectedTabName : "",
      userId,
    };

    const variationRequired =
      products?.size?.length ||
      products?.productRam?.length ||
      products?.productWeight?.length;

    if (variationRequired && !selectedTabName) {
      setIsShowTab(true);
      context?.openAlertBox("info", "অনুগ্রহ করে একটি অপশন নির্বাচন করুন");
      return;
    }

    setIsLoading(true);

    Promise.resolve(
      context?.addToCart(productItem, userId, qty)
    ).finally(() => {
      setIsLoading(false);
      setIsAdded(true);
      setIsShowTab(false);
    });
  };

  // Select variation
  const handleClickActiveTab = (index, name) => {
    setActiveTab(index);
    setSelectedTabName(name);
  };

  // Cart and Wishlist Status
  useEffect(() => {
    const cartItems = context?.cartData?.filter(
      (cartItem) => cartItem.productId === item?._id
    );

    const myListItems = context?.myListData?.filter(
      (i) => i.productId === item?._id
    );

    if (cartItems?.length > 0) {
      setCartItem(cartItems);
      setIsAdded(true);
      setQuantity(cartItems[0]?.quantity || 1);
    } else {
      setCartItem([]);
      setIsAdded(false);
      setQuantity(1);
    }

    setIsAddedInMyList(Boolean(myListItems?.length));
  }, [context?.cartData, context?.myListData, item?._id]);

  // Decrease Quantity
  const minusQty = () => {
    if (!cartItem[0]?._id) return;

    if (quantity <= 1) {
      deleteData(`/cart/delete-cart-item/${cartItem[0]?._id}`).then(() => {
        setIsAdded(false);
        context?.openAlertBox("success", "Removed from Cart");
        context?.getCartItems();
        setActiveTab(null);
        setIsShowTab(false);
      });
    } else {
      const newQty = quantity - 1;
      setQuantity(newQty);

      const obj = {
        _id: cartItem[0]?._id,
        qty: newQty,
        subTotal: item?.price * newQty,
      };

      editData("/cart/update-qty", obj).then((res) => {
        context?.openAlertBox("success", res?.data?.message);
        context?.getCartItems();
      });
    }
  };

  // Increase Quantity
  const addQty = () => {
    if (!cartItem[0]?._id) return;

    if (quantity >= Number(item?.countInStock)) {
      context?.openAlertBox("info", "Maximum stock reached");
      return;
    }

    const newQty = quantity + 1;
    setQuantity(newQty);

    const obj = {
      _id: cartItem[0]?._id,
      qty: newQty,
      subTotal: item?.price * newQty,
    };

    editData("/cart/update-qty", obj).then((res) => {
      context?.openAlertBox("success", res?.data?.message);
      context?.getCartItems();
    });
  };

  // Wishlist
  const handleAddToMyList = (product) => {
    if (!context?.userData?._id) {
      context?.openAlertBox(
        "error",
        "Your session expired, please login again!"
      );
      history("/login");
      return;
    }

    const obj = {
      productId: product?._id,
      userId: context?.userData?._id,
      productTitle: product?.name,
      image: product?.images?.[0],
      rating: product?.rating,
      price: product?.price,
      oldPrice: product?.oldPrice,
      brand: product?.brand,
      discount: product?.discount,
    };

    postData("/myList/add", obj).then((res) => {
      if (res?.error === false) {
        context?.openAlertBox("success", res?.message);
        setIsAddedInMyList(true);
        context?.getMyListData();
      } else {
        context?.openAlertBox("error", res?.message);
      }
    });
  };

  if (!item) return null;

  const actionButtonClass =
    "w-6 h-6 rounded-full bg-white/95 backdrop-blur-sm border border-gray-100 shadow-sm flex items-center justify-center text-gray-600 hover:bg-[#FC8934] hover:text-white hover:border-[#FC8934] hover:scale-110 active:scale-95 transition-all duration-200";

  return (
    <div className="group relative flex flex-col w-full h-full bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all duration-300 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/50">

      {/* PRODUCT IMAGE */}
      <div className="relative w-full aspect-square overflow-hidden bg-[#fafafa]">

        <Link to={`/product/${item?._id}`} className="block w-full h-full">
          <img
            src={images[0] || "/placeholder.png"}
            alt={item?.name || "Product"}
            loading="lazy"
            className="w-full h-full object-contain p-3 sm:p-4 transition-transform duration-700 group-hover:scale-110"
          />

          {images[1] && (
            <img
              src={images[1]}
              alt={item?.name || "Product"}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-contain p-3 sm:p-4 opacity-0 group-hover:opacity-100 transition-all duration-500 group-hover:scale-105"
            />
          )}
        </Link>

        {/* DISCOUNT BADGE */}
        {discount > 0 && (
          <span className="absolute top-2 left-2 z-10 bg-[#FC8934] text-white text-[9px] font-bold px-2 py-1 rounded-full shadow-sm">
            {discount}% OFF
          </span>
        )}

        {/* STOCK OUT BADGE */}
        {isOutOfStock && (
          <span className="absolute top-2 right-2 z-30 bg-red-500/90 text-white text-[8px] font-semibold tracking-wide px-2 py-1 rounded-full shadow-sm">
            STOCK OUT
          </span>
        )}

        {/* QUICK ACTIONS */}
        <div
          className={`absolute right-3 z-20 flex flex-col gap-1.5 opacity-100 sm:opacity-0 sm:translate-x-2 sm:group-hover:opacity-100 sm:group-hover:translate-x-0 transition-all duration-300 ${
            isOutOfStock ? "top-10" : "top-3"
          }`}
        >
          {/* QUICK VIEW */}
          <button
            type="button"
            title="Quick View"
            aria-label="Quick View"
            onClick={() =>
              context?.handleOpenProductDetailsModel(true, item)
            }
            className={actionButtonClass}
          >
            <MdZoomOutMap size={13} />
          </button>

          {/* WISHLIST */}
          <button
            type="button"
            title="Add to Wishlist"
            aria-label="Add to Wishlist"
            onClick={() => handleAddToMyList(item)}
            className={`${actionButtonClass} ${
              isAddedInMyList ? "!text-red-500" : ""
            }`}
          >
            {isAddedInMyList ? (
              <IoMdHeart size={13} />
            ) : (
              <FaRegHeart size={12} />
            )}
          </button>

          {/* COMPARE */}
          <button
            type="button"
            title="Compare"
            aria-label="Compare"
            onClick={() =>
              context?.openAlertBox(
                "info",
                "Compare feature is not connected yet"
              )
            }
            className={actionButtonClass}
          >
            <IoGitCompareOutline size={13} />
          </button>
        </div>

        {/* VARIATION SELECTOR */}
        {isShowTab && (
          <div className="absolute inset-0 z-30 bg-black/60 backdrop-blur-[2px] flex flex-col items-center justify-center p-4">

            <button
              type="button"
              onClick={() => setIsShowTab(false)}
              className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center text-gray-700"
            >
              <MdClose size={20} />
            </button>

            <h4 className="text-white font-bold text-[13px] !mb-4">
              Select Product Option
            </h4>

            {[
              { title: "SIZE", items: item?.size || [] },
              { title: "RAM", items: item?.productRam || [] },
              { title: "WEIGHT", items: item?.productWeight || [] },
            ]
              .filter((group) => group.items.length > 0)
              .map((group) => (
                <div key={group.title} className="w-full !mb-3">
                  <p className="text-white text-[10px] font-bold !mb-2">
                    {group.title}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {group.items.map((value, index) => (
                      <button
                        key={`${group.title}-${index}`}
                        type="button"
                        onClick={() =>
                          handleClickActiveTab(index, value)
                        }
                        className={`px-3 py-2 rounded-md text-[11px] font-bold transition ${
                          selectedTabName === value
                            ? "bg-[#FC8934] text-white"
                            : "bg-white text-gray-800"
                        }`}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

            <Button
              disabled={!selectedTabName || isLoading}
              onClick={() =>
                addToCart(item, context?.userData?._id, quantity)
              }
              className="!w-full !mt-2 !bg-[#FC8934] !text-white !rounded-lg !font-bold disabled:!bg-gray-400"
            >
              {isLoading ? "Adding..." : "CONFIRM & ADD"}
            </Button>
          </div>
        )}
      </div>

      {/* PRODUCT INFORMATION */}
      <div className="flex flex-col flex-1 p-3 sm:p-4">

        {/* BRAND */}
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] sm:text-[11px] uppercase tracking-wider font-bold text-gray-400 truncate">
            {item?.brand || "InaBazar"}
          </span>

          {item?.countInStock > 0 && (
            <span className="flex items-center gap-1 text-[9px] sm:text-[10px] text-green-600 font-semibold whitespace-nowrap">
              <MdVerified size={13} />
              Available
            </span>
          )}
        </div>

        {/* PRODUCT NAME */}
        <Link
          to={`/product/${item?._id}`}
          className="text-[12px] sm:text-[14px] font-bold text-gray-800 leading-5 line-clamp-2 min-h-[40px] !mt-2 hover:text-[#FC8934] transition-colors"
        >
          {item?.name}
        </Link>

        {/* RATING */}
        <div className="flex items-center gap-1 !mt-2">
          <Rating
            value={Number(item?.rating) || 0}
            size="small"
            precision={0.5}
            readOnly
          />

          <span className="text-[10px] text-gray-400">
            ({item?.rating || 0})
          </span>
        </div>

        {/* PRICE */}
        <div className="flex flex-wrap items-center gap-2 !mt-3">
          <span className="text-[16px] sm:text-[19px] font-extrabold text-[#FC8934]">
            ৳ {item?.price}
          </span>

          {item?.oldPrice > item?.price && (
            <span className="text-[10px] sm:text-[12px] text-gray-400 line-through">
              ৳ {item?.oldPrice}
            </span>
          )}
        </div>

        {/* STOCK */}
        <div className="!mt-2 min-h-[16px]">
          {isOutOfStock ? (
            <span className="text-[10px] font-bold text-red-500">
              Currently unavailable
            </span>
          ) : (
            <span className="text-[10px] text-gray-400">
              {item?.countInStock} items available
            </span>
          )}
        </div>

        {/* ORDER BUTTON */}
        <div className="!mt-auto !pt-3">
          {isOutOfStock ? (
            <Button
              disabled
              fullWidth
              className="!h-[38px] !rounded-lg !bg-gray-200 !text-gray-500 !font-bold !text-[11px]"
            >
              <MdOutlineShoppingCart className="mr-2" />
              OUT OF STOCK
            </Button>
          ) : (
            <Link to={`/product/${item?._id}`} className="block">
              <Button
                fullWidth
                className="!h-[38px] !rounded-lg !bg-gray-900 hover:!bg-[#FC8934] !text-white !font-bold !text-[11px] !tracking-wide !transition-all !duration-300"
              >
                <MdOutlineShoppingCart className="mr-2 text-[17px]" />
                ORDER NOW
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductItem;
