
import React, { useContext, useState, useEffect } from "react";
import Rating from "@mui/material/Rating";
import { Button } from "@mui/material";
import CircularProgress from "@mui/material/CircularProgress";
import {
  MdOutlineShoppingCart,
  MdLocalShipping,
  MdVerified,
  MdOutlineInventory2,
  MdFavoriteBorder,
  MdCompareArrows,
  MdPlayCircleOutline,
  MdOutlineStar,
} from "react-icons/md";
import { QtcBox } from "../QtyBox";
import { MyContext } from "../../App";
import { postData } from "../../utils/api";
import { useNavigate } from "react-router-dom";

const ProductDetailsComponant = (props) => {
  const context = useContext(MyContext);
  const navigate = useNavigate();

  const [productActionIndex, setProductActionIndex] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedTabName, setSelectedTabName] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [tabError, setTabError] = useState(false);

  const product = props?.item;

  useEffect(() => {
    setProductActionIndex(null);
    setSelectedTabName(null);
    setQuantity(1);
    setTabError(false);
  }, [product?._id]);

  const handleSelecteQty = (qty) => {
    setQuantity(qty);
  };

  const handleClickActiveTab = (index, name) => {
    setProductActionIndex(index);
    setSelectedTabName(name);
    setTabError(false);
  };

  const checkLogin = () => {
    const token = localStorage.getItem("accesstoken");

    if (!token) {
      context?.openAlertBox("error", "অনুগ্রহ করে আগে লগইন করুন");
      context?.setOpenLoginPanel(true);
      return false;
    }

    return true;
  };

  const getUserId = () => {
    if (context?.userData?._id) return context.userData._id;

    const localUser = localStorage.getItem("user");

    if (localUser) {
      try {
        return JSON.parse(localUser)?._id;
      } catch {
        return null;
      }
    }

    return null;
  };

  const addToCart = async (product, qty) => {
    if (!checkLogin()) return { success: false };

    if (product?.countInStock <= 0) {
      context?.openAlertBox("error", "এই পণ্যটি স্টকে নেই");
      return { success: false };
    }

    const userId = getUserId();

    if (!userId) {
      context?.openAlertBox("error", "User তথ্য পাওয়া যায়নি, আবার লগইন করুন");
      context?.setOpenLoginPanel(true);
      return { success: false };
    }

    const variationRequired =
      product?.size?.length ||
      product?.productWeight?.length ||
      product?.productRam?.length;

    if (variationRequired && !selectedTabName) {
      setTabError(true);
      context?.openAlertBox("error", "অনুগ্রহ করে একটি অপশন নির্বাচন করুন");
      return { success: false };
    }

    const payload = {
      productId: product?._id,
      productTitle: product?.name,
      image: product?.images?.[0],
      rating: product?.rating,
      price: product?.price,
      oldprice: product?.oldPrice,
      discount: product?.discount,
      brand: product?.brand,
      quantity: qty,
      subTotal: product?.price * qty,
      countInStock: product?.countInStock,
      weight: product?.productWeight?.length ? selectedTabName : "",
      size: product?.size?.length ? selectedTabName : "",
      Ram: product?.productRam?.length ? selectedTabName : "",
      userId,
    };

    try {
      setIsLoading(true);

      const res = await postData("/cart/create", payload);

      if (res?.message === "Item already in cart") {
        context?.openAlertBox("info", "পণ্যটি ইতিমধ্যেই কার্টে আছে");
        return { success: true };
      }

      if (res?.error === false) {
        context?.openAlertBox("success", res?.message);
        context?.getCartItems();
        return { success: true };
      }

      context?.openAlertBox("error", res?.message || "Failed to add cart");
      return { success: false };
    } catch (error) {
      context?.openAlertBox("error", "Something went wrong!");
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  };

  const handleBuyNow = async () => {
    if (product?.countInStock <= 0) {
      context?.openAlertBox("error", "এই পণ্যটি স্টকে নেই");
      return;
    }

    const result = await addToCart(product, quantity);

    if (result?.success) {
      navigate("/checkout");
    }
  };

  const getYoutubeId = (url) => {
    if (!url) return null;

    try {
      const parsedUrl = new URL(url);

      if (parsedUrl.hostname.includes("youtu.be")) {
        return parsedUrl.pathname.slice(1).split("/")[0];
      }

      if (parsedUrl.searchParams.get("v")) {
        return parsedUrl.searchParams.get("v");
      }

      if (parsedUrl.pathname.includes("/embed/")) {
        return parsedUrl.pathname.split("/embed/")[1].split("/")[0];
      }
    } catch {
      return url;
    }

    return url;
  };

  const renderVariation = (title, items, prefix) => {
    if (!items?.length) return null;

    return (
      <div className="!mt-5">
        <div className="flex items-center gap-2 !mb-3">
          <span className="text-[13px] font-bold text-gray-800">
            {title}
          </span>

          <span className="text-[12px] text-gray-400">
            ({items.length} options)
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {items.map((item, index) => {
            const active = selectedTabName === item;

            return (
              <button
                key={`${prefix}-${index}`}
                type="button"
                disabled={product?.countInStock <= 0}
                onClick={() => handleClickActiveTab(index, item)}
                className={`min-w-[55px] px-4 py-2 rounded-lg border text-[13px] font-semibold transition-all duration-200
                  ${
                    active
                      ? "bg-[#FC8934] border-[#FC8934] text-white shadow-md shadow-orange-200"
                      : "bg-white border-gray-200 text-gray-700 hover:border-[#FC8934] hover:text-[#FC8934]"
                  }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        {tabError && !selectedTabName && (
          <p className="text-red-500 text-[11px] !mt-2">
            অনুগ্রহ করে একটি অপশন নির্বাচন করুন।
          </p>
        )}
      </div>
    );
  };

  if (!product) return null;

  const discount =
    product?.oldPrice > product?.price && product?.oldPrice > 0
      ? Math.round(
          ((product.oldPrice - product.price) / product.oldPrice) * 100
        )
      : product?.discount;

  const relatedProducts = props?.relatedProducts || [];

  return (
    <div className="w-full">
      {/* PRODUCT HEADING */}
      <div className="border-b border-gray-100 !pb-5">
        <div className="flex flex-wrap items-center gap-2 !mb-3">
          {product?.brand && (
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#FC8934] bg-orange-50 px-3 py-1.5 rounded-full">
              {product.brand}
            </span>
          )}

          {product?.countInStock > 0 && (
            <span className="text-[11px] font-semibold text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
              <MdVerified className="inline mr-1" />
              Verified Product
            </span>
          )}
        </div>

        <h1 className="text-[22px] md:text-[27px] leading-[1.35] font-bold text-gray-900">
          {product?.name}
        </h1>

        <div className="flex flex-wrap items-center gap-3 !mt-3">
          <div className="flex items-center gap-1">
            <Rating
              value={Number(product?.rating) || 0}
              size="small"
              readOnly
              precision={0.5}
            />

            <span className="text-[12px] font-semibold text-gray-600">
              {product?.rating || 0}
            </span>
          </div>

          <span className="w-1 h-1 bg-gray-300 rounded-full" />

          <button
            type="button"
            onClick={props?.gotoreviews}
            className="text-[12px] text-gray-500 hover:text-[#FC8934] transition"
          >
            {props?.reviewsCount || 0} Reviews
          </button>

          <span className="w-1 h-1 bg-gray-300 rounded-full" />

          <span className="text-[12px] text-green-600 font-semibold">
            Genuine Product
          </span>
        </div>
      </div>

      {/* PRICE SECTION */}
      <div className="!mt-5 bg-gradient-to-r from-orange-50 to-white border border-orange-100 rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[29px] font-extrabold text-[#FC8934]">
            ৳ {product?.price}
          </span>

          {product?.oldPrice > product?.price && (
            <>
              <span className="text-[16px] text-gray-400 line-through">
                ৳ {product?.oldPrice}
              </span>

              <span className="bg-red-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-md">
                {discount}% OFF
              </span>
            </>
          )}
        </div>

        <p className="text-[11px] text-gray-500 !mt-1">
          আপনার কেনাকাটায় সাশ্রয় করুন।
        </p>
      </div>

      {/* STOCK INFORMATION */}
      <div className="flex items-center justify-between gap-3 !mt-5 border border-gray-100 rounded-xl p-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-orange-50 flex items-center justify-center text-[#FC8934]">
            <MdOutlineInventory2 size={21} />
          </div>

          <div>
            <p className="text-[11px] text-gray-400">Availability</p>
            <p className="text-[13px] font-bold text-gray-800">
              {product?.countInStock > 0 ? "In Stock" : "Out Of Stock"}
            </p>
          </div>
        </div>

        <span
          className={`text-[12px] font-bold ${
            product?.countInStock > 0 ? "text-green-600" : "text-red-500"
          }`}
        >
          {product?.countInStock > 0
            ? `${product.countInStock} Available`
            : "Currently Unavailable"}
        </span>
      </div>

      {/* VARIATIONS */}
      {renderVariation("RAM", product?.productRam, "ram")}
      {renderVariation("WEIGHT", product?.productWeight, "weight")}
      {renderVariation("SIZE", product?.size, "size")}

      {/* SHIPPING */}
      <div className="flex items-start gap-3 bg-gray-50 border border-gray-100 rounded-xl p-4 !mt-5">
        <div className="w-10 h-10 flex-shrink-0 rounded-full bg-white flex items-center justify-center text-[#FC8934] shadow-sm">
          <MdLocalShipping size={22} />
        </div>

        <div>
          <h4 className="text-[13px] font-bold text-gray-800">
            Free Shipping
          </h4>

          <p className="text-[11px] text-gray-500 !mt-1">
            Estimated delivery time 2-3 Days.
          </p>
        </div>
      </div>

      {/* QUANTITY AND CART */}
      <div className="!mt-6">
        <p className="text-[13px] font-bold text-gray-800 !mb-3">
          Select Quantity
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-[110px] flex-shrink-0">
            <QtcBox
              handleSelecteQty={handleSelecteQty}
              item={product}
              stock={product?.countInStock}
            />
          </div>

          <Button
            disabled={product?.countInStock <= 0 || isLoading}
            onClick={() => addToCart(product, quantity)}
            fullWidth
            className="!flex-1 !min-w-[150px] !h-[46px] !rounded-lg !normal-case !font-bold !text-[13px] !bg-[#FC8934] hover:!bg-[#e97822] !text-white !shadow-md !shadow-orange-100 disabled:!bg-gray-400"
          >
            {isLoading ? (
              <CircularProgress size={21} color="inherit" />
            ) : (
              <>
                <MdOutlineShoppingCart className="text-[20px] mr-2" />
                {product?.countInStock > 0 ? "ADD TO CART" : "OUT OF STOCK"}
              </>
            )}
          </Button>
        </div>

        {/* BUY NOW */}
        <button
          type="button"
          disabled={product?.countInStock <= 0 || isLoading}
          onClick={handleBuyNow}
          className="w-full h-[46px] rounded-lg !mt-3 bg-gray-900 hover:bg-[#FC8934] text-white text-[13px] font-bold tracking-wide transition-all duration-300 disabled:bg-gray-400"
        >
          BUY NOW
        </button>
      </div>

      {/* WISHLIST AND COMPARE */}
      <div className="flex flex-wrap items-center gap-5 !mt-5 !pb-5 border-b border-gray-100">
        <button
          type="button"
          className="flex items-center gap-2 text-[12px] text-gray-600 hover:text-[#FC8934] transition"
        >
          <MdFavoriteBorder size={19} />
          Add to Wishlist
        </button>

        <button
          type="button"
          className="flex items-center gap-2 text-[12px] text-gray-600 hover:text-[#FC8934] transition"
        >
          <MdCompareArrows size={19} />
          Add to Compare
        </button>
      </div>

      {/* TRUST FEATURES */}
      <div className="grid grid-cols-2 gap-3 !mt-5">
        <div className="flex items-center gap-2">
          <MdVerified className="text-[#FC8934] text-[23px]" />
          <span className="text-[11px] font-semibold text-gray-600">
            Authentic Products
          </span>
        </div>

        <div className="flex items-center gap-2">
          <MdLocalShipping className="text-[#FC8934] text-[23px]" />
          <span className="text-[11px] font-semibold text-gray-600">
            Fast Delivery
          </span>
        </div>
      </div>

      {/* YOUTUBE VIDEO */}
      {product?.youtubeVideo && (
        <div className="w-full !mt-7">
          <h3 className="flex items-center gap-2 text-[15px] font-bold text-gray-800 !mb-3">
            <MdPlayCircleOutline className="text-[#FC8934] text-[23px]" />
            Product Video
          </h3>

          <p className="text-[12px] text-gray-500 !mb-3">
            প্রোডাক্টটি সম্পর্কে আরও ভালোভাবে জানতে ভিডিওটি দেখুন।
          </p>

          <div className="w-full aspect-video rounded-xl overflow-hidden shadow-md border border-gray-100">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${getYoutubeId(
                product?.youtubeVideo
              )}`}
              title="Product Video"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <div className="!mt-10 border-t border-gray-100 !pt-7">
          <div className="flex items-center justify-between gap-3 !mb-5">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#FC8934]">
                You May Also Like
              </span>

              <h2 className="text-[20px] font-extrabold text-gray-900 !mt-1">
                Related Products
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {relatedProducts.map((item) => (
              <button
                key={item?._id}
                type="button"
                onClick={() => props?.onRelatedProductClick?.(item)}
                className="text-left border border-gray-100 rounded-xl overflow-hidden hover:shadow-lg hover:border-orange-200 transition-all duration-300 bg-white"
              >
                <div className="aspect-square bg-gray-50 overflow-hidden">
                  <img
                    src={item?.images?.[0] || item?.image}
                    alt={item?.name || "Related Product"}
                    className="w-full h-full object-contain p-2 hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>

                <div className="p-3">
                  <h3 className="text-[12px] font-semibold text-gray-800 line-clamp-2 min-h-[34px]">
                    {item?.name}
                  </h3>

                  <div className="flex items-center gap-1 !mt-2">
                    <Rating
                      value={Number(item?.rating) || 0}
                      size="small"
                      readOnly
                    />

                    <span className="text-[10px] text-gray-400">
                      ({item?.rating || 0})
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 !mt-2">
                    <span className="text-[14px] font-bold text-[#FC8934]">
                      ৳ {item?.price}
                    </span>

                    {item?.oldPrice > item?.price && (
                      <span className="text-[10px] text-gray-400 line-through">
                        ৳ {item?.oldPrice}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailsComponant;
