
import React, { useContext, useEffect, useMemo, useState } from "react";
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
} from "react-icons/md";

import { QtcBox } from "../QtyBox";
import { MyContext } from "../../App";
import { postData } from "../../utils/api";
import { useNavigate } from "react-router-dom";

const VARIANT_NAMES = ["color", "ram", "size", "weight"];

const normalizeName = (value) =>
  String(value ?? "").trim().toLowerCase();

const getOptionValue = (option) => {
  if (option === null || option === undefined) return "";

  if (typeof option === "object") {
    return String(
      option.value ??
      option.name ??
      option.label ??
      option.colorName ??
      ""
    );
  }

  return String(option);
};

const getOptionHex = (option) => {
  if (!option || typeof option !== "object") return "";
  return option.hex || option.colorHex || "";
};

const ProductDetailsComponant = (props) => {
  const context = useContext(MyContext);
  const navigate = useNavigate();

  const product = props?.item;

  const [selectedOptions, setSelectedOptions] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [tabError, setTabError] = useState(false);

  useEffect(() => {
    setSelectedOptions({});
    setQuantity(1);
    setTabError(false);
  }, [product?._id]);

  // ----------------------------------
  // ENABLED VARIANTS
  // ----------------------------------

  const enabledVariants = useMemo(() => {
    if (!product) return [];

    if (
      Array.isArray(product.enabledVariants) &&
      product.enabledVariants.length > 0
    ) {
      return product.enabledVariants
        .map((name) => normalizeName(name))
        .filter((name) => VARIANT_NAMES.includes(name));
    }

    const names = [];

    if (product.colors?.length) names.push("color");
    if (product.productRam?.length) names.push("ram");
    if (product.size?.length) names.push("size");
    if (product.productWeight?.length) names.push("weight");

    product.variantOptions?.forEach((item) => {
      const name = normalizeName(item.name);

      if (VARIANT_NAMES.includes(name) && !names.includes(name)) {
        names.push(name);
      }
    });

    return names;
  }, [product]);

  const getOptions = (name) => {
    if (!product) return [];

    const variantOption = product.variantOptions?.find(
      (item) => normalizeName(item.name) === name
    );

    if (variantOption?.options?.length) {
      return variantOption.options;
    }

    if (name === "color") return product.colors || [];
    if (name === "ram") return product.productRam || [];
    if (name === "size") return product.size || [];
    if (name === "weight") return product.productWeight || [];

    return [];
  };

  // ----------------------------------
  // ALL OPTIONS SELECTED
  // ----------------------------------

  const allOptionsSelected = enabledVariants.every(
    (name) => Boolean(selectedOptions[name])
  );

  // ----------------------------------
  // MATCH SELECTED VARIANT
  // ----------------------------------

  const selectedVariant = useMemo(() => {
    if (!product?.variants?.length) return null;

    // Do not match a variant until every option is selected
    if (!allOptionsSelected) return null;

    return (
      product.variants.find((variant) => {
        if (variant.isActive === false) return false;

        const attributes = variant.attributes || [];

        if (attributes.length > 0) {
          return enabledVariants.every((name) => {
            const attribute = attributes.find(
              (item) => normalizeName(item.name) === name
            );

            return (
              attribute &&
              normalizeName(attribute.value) ===
                normalizeName(selectedOptions[name])
            );
          });
        }

        // Old variant data compatibility
        const legacyAttributes = {};

        if (variant.colorName) {
          legacyAttributes.color = variant.colorName;
        }

        if (variant.value && product.variantType) {
          legacyAttributes[normalizeName(product.variantType)] =
            variant.value;
        }

        return enabledVariants.every(
          (name) =>
            normalizeName(legacyAttributes[name]) ===
            normalizeName(selectedOptions[name])
        );
      }) || null
    );
  }, [product, selectedOptions, allOptionsSelected, enabledVariants]);

  // ----------------------------------
  // LEGACY VARIANT PRICE
  // ----------------------------------

  const matchedVariantPrice = useMemo(() => {
    if (!allOptionsSelected || enabledVariants.length !== 1) {
      return null;
    }

    const variantType = enabledVariants[0];

    return (
      product?.variantPrices?.find(
        (item) =>
          normalizeName(item.value) ===
          normalizeName(selectedOptions[variantType])
      ) || null
    );
  }, [product, selectedOptions, enabledVariants, allOptionsSelected]);

  // ----------------------------------
  // PRICE
  // ----------------------------------

  const currentPrice =
    allOptionsSelected && selectedVariant?.price !== undefined
      ? Number(selectedVariant.price)
      : matchedVariantPrice?.price !== undefined
        ? Number(matchedVariantPrice.price)
        : Number(product?.price || 0);

  const currentOldPrice =
    allOptionsSelected && selectedVariant?.oldPrice !== undefined
      ? Number(selectedVariant.oldPrice)
      : matchedVariantPrice?.oldPrice !== undefined
        ? Number(matchedVariantPrice.oldPrice)
        : Number(product?.oldPrice || 0);

  const currentDiscount =
    allOptionsSelected && selectedVariant?.discount !== undefined
      ? Number(selectedVariant.discount)
      : matchedVariantPrice?.discount !== undefined
        ? Number(matchedVariantPrice.discount)
        : currentOldPrice > currentPrice && currentOldPrice > 0
          ? Math.round(
              ((currentOldPrice - currentPrice) / currentOldPrice) * 100
            )
          : Number(product?.discount || 0);

  // ----------------------------------
  // STOCK
  // ----------------------------------

  const currentStock =
    enabledVariants.length > 0 && !allOptionsSelected
      ? Number(product?.countInStock || 0)
      : product?.variants?.length > 0
        ? selectedVariant
          ? Number(selectedVariant.stock || 0)
          : allOptionsSelected
            ? 0
            : Number(product?.countInStock || 0)
        : Number(product?.countInStock || 0);

  const invalidVariant =
    enabledVariants.length > 0 &&
    allOptionsSelected &&
    product?.variants?.length > 0 &&
    !selectedVariant;

  // ----------------------------------
  // VARIANT IMAGE
  // ----------------------------------

  const getVariantImage = () => {
    const variantImages = selectedVariant?.images;

    if (Array.isArray(variantImages)) {
      const firstImage = variantImages.find(
        (image) => typeof image === "string" && image.trim()
      );

      if (firstImage) return firstImage;
    }

    return product?.images?.[0] || "";
  };

  const selectedVariantImage = useMemo(() => {
    if (!allOptionsSelected || !selectedVariant) {
      return product?.images?.[0] || "";
    }

    const images = selectedVariant.images;

    if (Array.isArray(images)) {
      const firstImage = images.find(
        (image) => typeof image === "string" && image.trim()
      );

      if (firstImage) return firstImage;
    }

    return product?.images?.[0] || "";
  }, [selectedVariant, allOptionsSelected, product]);

  useEffect(() => {
    props?.onVariantImageChange?.(selectedVariantImage);
  }, [selectedVariantImage, props?.onVariantImageChange]);

  // ----------------------------------
  // OPTION SELECTION
  // ----------------------------------

  const handleOptionSelect = (name, value) => {
    setSelectedOptions((previous) => ({
      ...previous,
      [name]: value,
    }));

    setQuantity(1);
    setTabError(false);
  };

  const handleSelecteQty = (qty) => {
    const nextQty = Math.max(
      1,
      Math.min(Number(qty) || 1, currentStock || 1)
    );

    setQuantity(nextQty);
  };

  // ----------------------------------
  // LOGIN
  // ----------------------------------

  const checkLogin = () => {
    const token = localStorage.getItem("accesstoken");

    if (!token) {
      context?.openAlertBox?.("error", "অনুগ্রহ করে আগে লগইন করুন");
      context?.setOpenLoginPanel?.(true);
      return false;
    }

    return true;
  };

  const getUserId = () => {
    if (context?.userData?._id) {
      return context.userData._id;
    }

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

  // ----------------------------------
  // ADD TO CART / BUY NOW
  // ----------------------------------

  const addToCart = async (buyNow = false) => {
    if (!product || isLoading) return;

    if (!checkLogin()) return;

    if (enabledVariants.length > 0 && !allOptionsSelected) {
      setTabError(true);

      context?.openAlertBox?.(
        "error",
        "অনুগ্রহ করে সব Product Option নির্বাচন করুন"
      );

      return;
    }

    if (invalidVariant) {
      context?.openAlertBox?.(
        "error",
        "এই Combination-এর Variant পাওয়া যায়নি"
      );

      return;
    }

    if (currentStock <= 0) {
      context?.openAlertBox?.("error", "এই পণ্যটি স্টকে নেই");
      return;
    }

    if (quantity > currentStock) {
      context?.openAlertBox?.(
        "error",
        `সর্বোচ্চ ${currentStock} টি পণ্য নিতে পারবেন`
      );

      return;
    }

    const userId = getUserId();

    if (!userId) {
      context?.openAlertBox?.(
        "error",
        "User তথ্য পাওয়া যায়নি, আবার লগইন করুন"
      );

      context?.setOpenLoginPanel?.(true);
      return;
    }

    const payload = {
      productId: product._id,
      productTitle: product.name,

      image: getVariantImage(),

      rating: Number(product.rating || 0),

      price: currentPrice,
      oldprice: currentOldPrice,
      discount: currentDiscount,

      brand: product.brand || "",

      quantity,
      subTotal: currentPrice * quantity,
      countInStock: currentStock,

      color: selectedOptions.color || "",
      weight: selectedOptions.weight || "",
      size: selectedOptions.size || "",
      Ram: selectedOptions.ram || "",

      selectedOptions: { ...selectedOptions },

      variantId: selectedVariant?._id
        ? String(selectedVariant._id)
        : null,

      userId,
    };

    try {
      setIsLoading(true);

      const res = await postData("/cart/create", payload);

      if (
        res?.message?.toLowerCase()?.includes("already in cart")
      ) {
        context?.openAlertBox?.(
          "info",
          "এই Variant ইতিমধ্যেই কার্টে আছে"
        );

        return;
      }

      if (res?.error === false || res?.success === true) {
        context?.openAlertBox?.(
          "success",
          res?.message || "Cart-এ Product যোগ হয়েছে"
        );

        await context?.getCartItems?.();

        if (buyNow) {
          navigate("/checkout");
        }

        return;
      }

      context?.openAlertBox?.(
        "error",
        res?.message || "Cart-এ Product যোগ করা যায়নি"
      );
    } catch (error) {
      console.error("Add to cart error:", error);

      context?.openAlertBox?.(
        "error",
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong!"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ----------------------------------
  // YOUTUBE
  // ----------------------------------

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

      if (parsedUrl.pathname.includes("/shorts/")) {
        return parsedUrl.pathname.split("/shorts/")[1].split("/")[0];
      }
    } catch {
      return null;
    }

    return null;
  };

  // ----------------------------------
  // VARIANT RENDER
  // ----------------------------------

  const renderVariation = (name) => {
    const items = getOptions(name);

    if (!items.length) return null;

    const title = {
      color: "COLOR",
      ram: "RAM",
      size: "SIZE",
      weight: "WEIGHT",
    }[name];

    return (
      <div className="!mt-5" key={name}>
        <div className="flex items-center gap-2 !mb-3">
          <span className="text-[13px] font-bold text-gray-800">
            Select {title}
          </span>

          <span className="text-[12px] text-gray-400">
            ({items.length} options)
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {items.map((item, index) => {
            const value = getOptionValue(item);
            const hex = getOptionHex(item);

            const active =
              normalizeName(selectedOptions[name]) ===
              normalizeName(value);

            if (!value) return null;

            if (name === "color") {
              return (
                <button
                  key={`${name}-${index}`}
                  type="button"
                  onClick={() => handleOptionSelect(name, value)}
                  title={value}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition ${
                    active
                      ? "border-[#FC8934] bg-orange-50"
                      : "border-gray-200 bg-white hover:border-[#FC8934]"
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full border border-gray-300"
                    style={{ backgroundColor: hex || value }}
                  />

                  <span className="text-[12px] font-semibold text-gray-700">
                    {value}
                  </span>

                  {active && (
                    <MdVerified className="text-[#FC8934]" />
                  )}
                </button>
              );
            }

            return (
              <button
                key={`${name}-${index}`}
                type="button"
                onClick={() => handleOptionSelect(name, value)}
                className={`min-w-[55px] px-4 py-2 rounded-lg border text-[13px] font-semibold transition ${
                  active
                    ? "bg-[#FC8934] border-[#FC8934] text-white shadow-md"
                    : "bg-white border-gray-200 text-gray-700 hover:border-[#FC8934] hover:text-[#FC8934]"
                }`}
              >
                {value}
              </button>
            );
          })}
        </div>

        {tabError && !selectedOptions[name] && (
          <p className="text-red-500 text-[11px] !mt-2">
            অনুগ্রহ করে {title} নির্বাচন করুন।
          </p>
        )}
      </div>
    );
  };

  if (!product) return null;

  const relatedProducts = props?.relatedProducts || [];

  const outOfStock =
    currentStock <= 0 ||
    invalidVariant ||
    (enabledVariants.length > 0 && !allOptionsSelected);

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
            className="text-[12px] text-gray-500 hover:text-[#FC8934]"
          >
            {props?.reviewsCount || 0} Reviews
          </button>

          <span className="w-1 h-1 bg-gray-300 rounded-full" />

          <span className="text-[12px] text-green-600 font-semibold">
            Genuine Product
          </span>
        </div>
      </div>

      {/* PRICE */}

      <div className="!mt-5 bg-gradient-to-r from-orange-50 to-white border border-orange-100 rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[29px] font-extrabold text-[#FC8934]">
            ৳ {currentPrice.toLocaleString("en-BD")}
          </span>

          {currentOldPrice > currentPrice && (
            <>
              <span className="text-[16px] text-gray-400 line-through">
                ৳ {currentOldPrice.toLocaleString("en-BD")}
              </span>

              <span className="bg-red-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-md">
                {currentDiscount}% OFF
              </span>
            </>
          )}
        </div>

        <p className="text-[11px] text-gray-500 !mt-1">
          আপনার কেনাকাটায় সাশ্রয় করুন।
        </p>

        {enabledVariants.length > 0 && !allOptionsSelected && (
          <p className="text-[11px] text-orange-600 !mt-2">
            সঠিক Variant Price দেখতে সব Option নির্বাচন করুন।
          </p>
        )}

        {invalidVariant && (
          <p className="text-[11px] text-red-500 !mt-2">
            এই Option Combination বর্তমানে পাওয়া যাচ্ছে না।
          </p>
        )}
      </div>

      {/* STOCK */}

      <div className="flex items-center justify-between gap-3 !mt-5 border border-gray-100 rounded-xl p-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-orange-50 flex items-center justify-center text-[#FC8934]">
            <MdOutlineInventory2 size={21} />
          </div>

          <div>
            <p className="text-[11px] text-gray-400">
              Availability
            </p>

            <p className="text-[13px] font-bold text-gray-800">
              {currentStock > 0 ? "In Stock" : "Out Of Stock"}
            </p>
          </div>
        </div>

        <span
          className={`text-[12px] font-bold ${
            currentStock > 0 ? "text-green-600" : "text-red-500"
          }`}
        >
          {currentStock > 0
            ? `${currentStock} Available`
            : "Currently Unavailable"}
        </span>
      </div>

      {/* VARIANTS */}

      {enabledVariants.map((name) => renderVariation(name))}

      {/* SELECTED VARIANT */}

      {allOptionsSelected && enabledVariants.length > 0 && (
        <div className="!mt-4 bg-orange-50 border border-orange-100 rounded-lg p-3">
          <p className="text-[12px] font-bold text-gray-700">
            Selected Options
          </p>

          <div className="flex flex-wrap gap-2 !mt-2">
            {enabledVariants.map((name) => (
              <span
                key={name}
                className="text-[11px] bg-white border border-orange-100 rounded-md px-2 py-1 text-gray-700"
              >
                {name.toUpperCase()}: {selectedOptions[name]}
              </span>
            ))}
          </div>
        </div>
      )}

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
              stock={currentStock}
            />
          </div>

          <Button
            disabled={outOfStock || isLoading}
            onClick={() => addToCart(false)}
            fullWidth
            className="!flex-1 !min-w-[150px] !h-[46px] !rounded-lg !normal-case !font-bold !text-[13px] !bg-[#FC8934] hover:!bg-[#e97822] !text-white !shadow-md disabled:!bg-gray-400"
          >
            {isLoading ? (
              <CircularProgress size={21} color="inherit" />
            ) : (
              <>
                <MdOutlineShoppingCart className="text-[20px] mr-2" />
                {outOfStock ? "SELECT OPTION / OUT OF STOCK" : "ADD TO CART"}
              </>
            )}
          </Button>
        </div>

        <button
          type="button"
          disabled={outOfStock || isLoading}
          onClick={() => addToCart(true)}
          className="w-full h-[46px] rounded-lg !mt-3 bg-gray-900 hover:bg-[#FC8934] text-white text-[13px] font-bold tracking-wide transition-all disabled:bg-gray-400"
        >
          BUY NOW
        </button>
      </div>

      {/* WISHLIST AND COMPARE */}

      <div className="flex flex-wrap items-center gap-5 !mt-5 !pb-5 border-b border-gray-100">
        <button
          type="button"
          onClick={() =>
            context?.openAlertBox?.(
              "info",
              "Wishlist functionality পরের ধাপে connect করব"
            )
          }
          className="flex items-center gap-2 text-[12px] text-gray-600 hover:text-[#FC8934]"
        >
          <MdFavoriteBorder size={19} />
          Add to Wishlist
        </button>

        <button
          type="button"
          onClick={() =>
            context?.openAlertBox?.(
              "info",
              "Compare functionality পরের ধাপে connect করব"
            )
          }
          className="flex items-center gap-2 text-[12px] text-gray-600 hover:text-[#FC8934]"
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

      {product?.youtubeVideo && getYoutubeId(product.youtubeVideo) && (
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
                product.youtubeVideo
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
                onClick={() =>
                  props?.onRelatedProductClick?.(item)
                }
                className="text-left border border-gray-100 rounded-xl overflow-hidden hover:shadow-lg hover:border-orange-200 transition-all bg-white"
              >
                <div className="aspect-square bg-gray-50 overflow-hidden">
                  <img
                    src={item?.images?.[0] || ""}
                    alt={item?.name || "Related Product"}
                    className="w-full h-full object-contain"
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
