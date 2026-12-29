
import React, { useContext, useEffect, useMemo, useState } from "react";
import Rating from "@mui/material/Rating";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import {
  MdOutlineShoppingCart,
  MdLocalShipping,
  MdVerified,
  MdOutlineInventory2,
  MdFavoriteBorder,
  MdCompareArrows,
  MdPlayCircleOutline,
  MdCheckCircle,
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
console.log("YOUTUBE VIDEO VALUE:", product?.youtubeVideo);

  const [selectedOptions, setSelectedOptions] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [tabError, setTabError] = useState(false);

  useEffect(() => {
    setSelectedOptions({});
    setQuantity(1);
    setTabError(false);
  }, [product?._id]);

  // ENABLED VARIANTS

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

  // OPTION SELECTION

  const allOptionsSelected = enabledVariants.every(
    (name) => Boolean(selectedOptions[name])
  );

  // MATCH SELECTED VARIANT

  const selectedVariant = useMemo(() => {
    if (!product?.variants?.length) return null;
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

  // LEGACY VARIANT PRICE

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

  // PRICE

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

  // STOCK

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

  // VARIANT IMAGE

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

  // OPTION HANDLER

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

  // LOGIN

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

  // ADD TO CART / BUY NOW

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
      isFreeDelivery: product.isFreeDelivery === true,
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

  // YOUTUBE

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

  // VARIANT RENDER

  const renderVariation = (name) => {
    const items = getOptions(name);

    if (!items.length) return null;

    const title = {
      color: "Color",
      ram: "RAM",
      size: "Size",
      weight: "Weight",
    }[name];

    return (
      <div className="!mt-3" key={name}>
        <div className="flex items-center justify-between gap-2 !mb-2">
          <span className="text-[12px] font-bold text-gray-800">
            Select {title}
          </span>

          <span className="text-[10px] text-gray-400">
            {items.length} options
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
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
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-all ${
                    active
                      ? "border-[#FC8934] bg-orange-50 ring-1 ring-orange-200"
                      : "border-gray-200 bg-white hover:border-orange-300"
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-gray-300 flex-shrink-0"
                    style={{ backgroundColor: hex || value }}
                  />

                  <span className="text-[11px] font-semibold text-gray-700">
                    {value}
                  </span>

                  {active && (
                    <MdVerified className="text-[#FC8934] text-[14px]" />
                  )}
                </button>
              );
            }

            return (
              <button
                key={`${name}-${index}`}
                type="button"
                onClick={() => handleOptionSelect(name, value)}
                className={`min-w-[48px] px-3 py-1.5 rounded-lg border text-[11px] font-bold transition-all ${
                  active
                    ? "bg-[#FC8934] border-[#FC8934] text-white shadow-sm"
                    : "bg-white border-gray-200 text-gray-700 hover:border-[#FC8934]"
                }`}
              >
                {value}
              </button>
            );
          })}
        </div>

        {tabError && !selectedOptions[name] && (
          <p className="text-red-500 text-[10px] !mt-1.5">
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
    <div className="w-full min-w-0 text-gray-800">

      {/* PRODUCT HEADING */}

      <div className="border-b border-gray-100 !pb-3">
        <div className="flex flex-wrap items-center gap-1.5 !mb-2 !mt-3">
          {product?.brand && (
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#FC8934] bg-orange-50 px-2.5 py-1 rounded-full">
              {product.brand}
            </span>
          )}

          {product?.countInStock > 0 && (
            <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
              <MdVerified size={12} />
              Verified Product
            </span>
          )}
        </div>

        <h1 className="text-[19px] sm:text-[22px] md:text-[26px] leading-[1.4] font-bold text-gray-900">
          {product?.name}
        </h1>

        <div className="flex flex-wrap items-center gap-2 !mt-2">
          <div className="flex items-center gap-1">
            <Rating
              value={Number(product?.rating) || 0}
              size="small"
              readOnly
              precision={0.5}
            />

            <span className="text-[11px] font-semibold text-gray-600">
              {product?.rating || 0}
            </span>
          </div>

          <span className="w-1 h-1 bg-gray-300 rounded-full" />

          <button
            type="button"
            onClick={props?.gotoreviews}
            className="text-[11px] text-gray-500 hover:text-[#FC8934]"
          >
            {props?.reviewsCount || 0} Reviews
          </button>

          <span className="w-1 h-1 bg-gray-300 rounded-full" />

          <span className="text-[11px] text-green-600 font-semibold">
            Genuine Product
          </span>
        </div>
      </div>



{/* PRICE + VARIANTS + STOCK CARD */}
<div className="!mt-3 rounded-xl border border-orange-100 bg-white overflow-hidden">

  {/* PRICE */}
  <div className="bg-orange-50/70 px-3 py-3">
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[25px] font-extrabold text-[#FC8934]">
        ৳ {currentPrice.toLocaleString("en-BD")}
      </span>

      {currentOldPrice > currentPrice && (
        <>
          <span className="text-[13px] text-gray-400 line-through">
            ৳ {currentOldPrice.toLocaleString("en-BD")}
          </span>

          <span className="rounded-md bg-red-500 px-2 py-1 text-[10px] font-bold text-white">
            {currentDiscount}% OFF
          </span>
        </>
      )}
    </div>



    {invalidVariant && (
      <p className="text-[10px] text-red-500 mt-1">
        এই Variant পাওয়া যাচ্ছে না।
      </p>
    )}
  </div>

  {/* VARIANTS */}
  <div className="px-3 py-3 space-y-3">
    {enabledVariants.map((name) => {
      const items = getOptions(name);

      if (!items.length) return null;

      const title = {
        color: "Color",
        ram: "RAM",
        size: "Size",
        weight: "Weight",
      }[name];

      return (
        <div key={name}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-bold text-gray-800">
              Select {title}
            </span>

            <span className="text-[10px] text-gray-400">
              {items.length} options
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

              return (
                <button
                  key={`${name}-${index}`}
                  type="button"
                  onClick={() => handleOptionSelect(name, value)}
                  className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-all ${
                    active
                      ? "border-[#FC8934] bg-orange-50 text-[#e97822] ring-1 ring-orange-200"
                      : "border-gray-200 bg-white text-gray-700 hover:border-orange-300"
                  }`}
                >
                  {name === "color" && (
                    <span
                      className="w-4 h-4 rounded-full border border-gray-300 flex-shrink-0"
                      style={{ backgroundColor: hex || value }}
                    />
                  )}

                  {value}

                  {active && (
                    <MdCheckCircle className="text-[#FC8934] text-[14px]" />
                  )}
                </button>
              );
            })}
          </div>

          {tabError && !selectedOptions[name] && (
            <p className="text-red-500 text-[10px] mt-1">
              অনুগ্রহ করে {title} নির্বাচন করুন।
            </p>
          )}
        </div>
      );
    })}
  </div>

  {/* STOCK AND DELIVERY */}
  <div className="border-t border-gray-100 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
    <div className="flex items-center gap-1.5">
      <MdOutlineInventory2 className="text-[#FC8934] text-[17px]" />

      <span className={`text-[11px] font-semibold ${
        currentStock > 0 ? "text-green-600" : "text-red-500"
      }`}>
        {currentStock > 0 ? "In Stock" : "Out of Stock"}
      </span>
    </div>

    <div className="flex items-center gap-1.5">
      <MdLocalShipping className="text-[#FC8934] text-[17px]" />

      <span className="text-[11px] font-medium text-gray-600">
        Delivery: 2-3 Days
      </span>
    </div>
  </div>

</div>


{/* QUANTITY & CART */}
<div className="!mt-3">
  <div className="flex items-center gap-2">
    <div className="w-[100px] flex-shrink-0">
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
      className="!flex-1 !min-w-0 !h-[42px] !rounded-lg !normal-case !font-bold !text-[12px] !bg-[#FC8934] hover:!bg-[#e97822] !text-white !shadow-none disabled:!bg-gray-400"
    >
      {isLoading ? (
        <CircularProgress size={19} color="inherit" />
      ) : (
        <>
          <MdOutlineShoppingCart className="text-[18px] mr-1.5" />
          {outOfStock ? "SELECT OPTION" : "ADD TO CART"}
        </>
      )}
    </Button>
  </div>

  <button
    type="button"
    disabled={outOfStock || isLoading}
    onClick={() => addToCart(true)}
    className="w-full h-[42px] !mt-2 rounded-lg bg-gray-900 hover:bg-[#FC8934] text-white text-[12px] font-bold transition-colors disabled:bg-gray-400"
  >
    BUY NOW
  </button>
</div>


      {/* WISHLIST AND COMPARE */}

      <div className="flex items-center gap-5 !mt-3 !pb-3 border-b border-gray-100">
        <button
          type="button"
          onClick={() =>
            context?.openAlertBox?.(
              "info",
              "Wishlist functionality পরের ধাপে connect করব"
            )
          }
          className="flex items-center gap-1.5 text-[11px] text-gray-500 hover:text-[#FC8934] transition"
        >
          <MdFavoriteBorder size={17} />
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
          className="flex items-center gap-1.5 text-[11px] text-gray-500 hover:text-[#FC8934] transition"
        >
          <MdCompareArrows size={17} />
          Add to Compare
        </button>
      </div>

      {/* TRUST FEATURES */}

      <div className="grid grid-cols-2 gap-x-2 gap-y-2 !mt-3">
        <div className="flex items-center gap-1.5">
          <MdVerified className="text-[#FC8934] text-[19px] flex-shrink-0" />
          <span className="text-[10px] font-semibold text-gray-600">
            Authentic Products
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <MdLocalShipping className="text-[#FC8934] text-[19px] flex-shrink-0" />
          <span className="text-[10px] font-semibold text-gray-600">
            Fast Delivery
          </span>
        </div>
      </div>

   {/* YOUTUBE VIDEO */}
      {props?.item?.youtubeVideo && (
        <div className="w-full !mt-8">
          <h3 className="text-[12px] font-[600] !mb-3">
            আপনি যদি প্রোডাক্টের রিয়েল ফিল নিতে চান নিচের দেয়া ভিডিও টা দেখে নিতে পারেন || তাহলে আপনার সিদ্ধান্ত নিতে সহজ হবে ||
          </h3>
          <div className="w-full aspect-video rounded-lg overflow-hidden shadow">
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${getYoutubeId(props?.item?.youtubeVideo)}`}
              title="Product Video"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}


    </div>
  );
};

export default ProductDetailsComponant;
