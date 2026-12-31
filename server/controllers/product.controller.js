
import mongoose from "mongoose";
import productmodel from "../models/product.model.js";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

import productRamsmodel from "../models/productRAMS.js";
import productSizesmodel from "../models/productSize.js";
import productWeightmodel from "../models/productWieght.js";
import {
  getAllProductImageUrls,
  deleteUnusedProductImages,
} from "../utils/productImageManager.js";



// ======================================================
// CLOUDINARY CONFIGURATION
// ======================================================

cloudinary.config({
  cloud_name: process.env.cloudinary_Config_Cloud_Name,
  api_key: process.env.cloudinary_Config_api_key,
  api_secret: process.env.cloudinary_Config_api_secret,
  secure: true,
});

// ======================================================
// COMMON HELPERS
// ======================================================

const ALLOWED_VARIANTS = ["color", "weight", "size", "ram"];

const sendError = (response, error, status = 500) => {
  console.error(error);

  return response.status(status).json({
    message: error.message || "Something went wrong",
    error: true,
    success: false,
  });
};

const parseArray = (value, fallback = []) => {
  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  return fallback;
};

const parseBoolean = (value) => {
  return value === true || value === "true";
};

const getNumber = (value, fallback = 0) => {
  if (value === undefined || value === null || value === "") {
    return Number(fallback ?? 0);
  }

  const number = Number(value);

  if (!Number.isFinite(number) || number < 0) {
    throw new Error("Price অথবা Stock সঠিক সংখ্যা হতে হবে");
  }

  return number;
};

const getPagination = (query = {}) => {
  const pageValue = Number.parseInt(query.page, 10);
  const limitValue = Number.parseInt(
    query.perPage ?? query.limit,
    10
  );

  return {
    page:
      Number.isInteger(pageValue) && pageValue > 0
        ? pageValue
        : 1,

    limit:
      Number.isInteger(limitValue) && limitValue > 0
        ? Math.min(limitValue, 10000)
        : 10000,
  };
};

const escapeRegex = (value) => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const calculateVariantDiscount = (oldPrice, price) => {
  if (oldPrice > price && oldPrice > 0) {
    return Math.round(((oldPrice - price) / oldPrice) * 100);
  }

  return 0;
};

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const validateIds = (ids) => {
  return (
    Array.isArray(ids) &&
    ids.length > 0 &&
    ids.every((id) => isValidId(id))
  );
};

const normalizeStringArray = (value) => {
  if (Array.isArray(value)) {
    return value.map(String).filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }

  return [];
};

// ======================================================
// CLOUDINARY IMAGE HELPERS
// ======================================================

const getCloudinaryPublicId = (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== "string") {
    return null;
  }

  try {
    const url = new URL(imageUrl);

    if (
      !url.hostname.endsWith("cloudinary.com") ||
      !url.pathname.includes("/upload/")
    ) {
      return null;
    }

    const uploadIndex = url.pathname.indexOf("/upload/");

    let filePath = url.pathname.slice(uploadIndex + 8);

    const parts = filePath.split("/");

    // Remove transformation parameters
    if (
      parts[0] &&
      (parts[0].includes(",") ||
        /^(w_|h_|c_|q_|f_|e_|r_|ar_|g_|bo_|br_)/.test(parts[0]))
    ) {
      parts.shift();
    }

    // Remove version number
    if (/^v\d+$/.test(parts[0] || "")) {
      parts.shift();
    }

    filePath = parts.join("/");

    // Remove file extension
    return filePath.replace(/\.[^/.]+$/, "") || null;
  } catch {
    return null;
  }
};

const deleteCloudinaryImages = async (images = []) => {
  const publicIds = [
    ...new Set(
      images
        .map(getCloudinaryPublicId)
        .filter(Boolean)
    ),
  ];

  if (!publicIds.length) return;

  const results = await Promise.allSettled(
    publicIds.map((publicId) =>
      cloudinary.uploader.destroy(publicId)
    )
  );

  results.forEach((result) => {
    if (result.status === "rejected") {
      console.error("Cloudinary Delete Error:", result.reason);
    }
  });
};

const getProductImages = (product) => {
  return [
    ...(product.images || []),
    ...(product.bannerimages || []),
    ...(product.variants || []).flatMap(
      (variant) => [
        ...(variant.images || []),
        ...(variant.image ? [variant.image] : []),
      ]
    ),
  ];
};

// ======================================================
// CLOUDINARY UPLOAD
// ======================================================

async function uploadToCloudinary(files = []) {
  const uploadedImages = [];

  for (const file of files) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        use_filename: true,
        unique_filename: false,
        overwrite: false,
      });

      uploadedImages.push(result.secure_url);
    } finally {
      if (file.path && fs.existsSync(file.path)) {
        try {
          fs.unlinkSync(file.path);
        } catch (cleanupError) {
          console.error("Temporary File Cleanup Error:", cleanupError);
        }
      }
    }
  }

  return uploadedImages;
}

export async function uploadImages(request, response) {
  try {
    const uploadedImages = await uploadToCloudinary(
      request.files || []
    );

    return response.status(200).json({
      images: uploadedImages,
      success: true,
      error: false,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function uploadBannerImages(request, response) {
  try {
    const uploadedImages = await uploadToCloudinary(
      request.files || []
    );

    return response.status(200).json({
      images: uploadedImages,
      success: true,
      error: false,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// VARIANT HELPERS
// ======================================================

const formatEnabledVariants = (input) => {
  const enabled = parseArray(input)
    .map((item) => String(item).trim().toLowerCase())
    .filter(Boolean);

  const unique = [...new Set(enabled)];

  if (unique.some((item) => !ALLOWED_VARIANTS.includes(item))) {
    throw new Error("Invalid enabled variant");
  }

  return unique;
};

const formatVariantOptions = (input) => {
  return parseArray(input).map((item) => {
    const name = String(item.name ?? "")
      .trim()
      .toLowerCase();

    if (!ALLOWED_VARIANTS.includes(name)) {
      throw new Error("Invalid variant option name");
    }

    const values = parseArray(item.options, []);

    return {
      name,
      options: values
        .map((option) => {
          if (typeof option === "string") {
            return option.trim();
          }

          return {
            value: String(option.value ?? "").trim(),
            hex: String(option.hex ?? "").trim(),
          };
        })
        .filter((option) =>
          typeof option === "string"
            ? option.length > 0
            : option.value.length > 0
        ),
    };
  });
};

const formatVariantPrices = (input) => {
  const prices = parseArray(input).map((item) => ({
    value: String(item.value ?? "").trim(),
    price: Number(item.price),
  }));

  if (
    prices.some(
      (item) =>
        !item.value ||
        !Number.isFinite(item.price) ||
        item.price < 0
    )
  ) {
    throw new Error("Variant-এর সঠিক Price দিন");
  }

  return prices;
};

const formatColors = (input) => {
  const colors = parseArray(input).map((color) => ({
    name: String(color.name ?? "").trim(),
    hex: String(color.hex ?? "").trim(),
  }));

  if (
    colors.some(
      (color) =>
        !color.name ||
        !/^#[0-9A-Fa-f]{6}$/.test(color.hex)
    )
  ) {
    throw new Error("সঠিক Color Name এবং HEX Code দিন");
  }

  return colors;
};

const formatVariants = (input, variantType = "") => {
  const variants = parseArray(input);

  const formatted = variants.map((item) => {
    let attributes = parseArray(item.attributes);

    // Old frontend compatibility
    if (!attributes.length) {
      attributes = [];

      if (item.colorName) {
        attributes.push({
          name: "color",
          value: String(item.colorName).trim(),
          hex: String(item.colorHex ?? "").trim(),
        });
      }

      if (item.value && variantType) {
        attributes.push({
          name: variantType,
          value: String(item.value).trim(),
          hex: "",
        });
      }
    }

    attributes = attributes.map((attribute) => {
      const name = String(attribute.name ?? "")
        .trim()
        .toLowerCase();

      if (!ALLOWED_VARIANTS.includes(name)) {
        throw new Error("Invalid variant attribute");
      }

      return {
        name,
        value: String(attribute.value ?? "").trim(),
        hex: String(attribute.hex ?? "").trim(),
      };
    });

    if (attributes.some((item) => !item.value)) {
      throw new Error("Variant Attribute-এর Value দিতে হবে");
    }

    const names = attributes.map((item) => item.name);

    if (new Set(names).size !== names.length) {
      throw new Error(
        "একটি Variant-এ একই Attribute দুইবার দেওয়া যাবে না"
      );
    }

    const purchasePrice = Number(item.purchasePrice ?? 0);
    const price = Number(item.price ?? 0);
    const oldPrice = Number(item.oldPrice ?? 0);
    const stock = Number(item.stock ?? 0);

    const discount =
      item.discount !== undefined && item.discount !== ""
        ? Number(item.discount)
        : calculateVariantDiscount(oldPrice, price);

    const colorAttribute = attributes.find(
      (item) => item.name === "color"
    );

    const otherAttribute = attributes.find(
      (item) => item.name !== "color"
    );

    return {
      attributes,

      // Old frontend compatibility
      colorName: colorAttribute?.value || "",
      colorHex: colorAttribute?.hex || "",
      value: otherAttribute?.value || "",

      purchasePrice,
      price,
      oldPrice,
      discount,
      stock,

      images: parseArray(item.images).filter(
        (image) =>
          typeof image === "string" && image.trim()
      ),

      sku: String(item.sku ?? "").trim(),

      isActive:
        item.isActive !== false &&
        item.isActive !== "false",
    };
  });

  const invalid = formatted.some(
    (item) =>
      !Number.isFinite(item.purchasePrice) ||
      !Number.isFinite(item.price) ||
      !Number.isFinite(item.oldPrice) ||
      !Number.isFinite(item.discount) ||
      !Number.isFinite(item.stock) ||
      item.purchasePrice < 0 ||
      item.price < 0 ||
      item.oldPrice < 0 ||
      item.discount < 0 ||
      item.discount > 100 ||
      item.stock < 0
  );

  if (invalid) {
    throw new Error(
      "Variant-এর Price, Discount অথবা Stock সঠিক নয়"
    );
  }

  const combinationKeys = formatted.map((item) =>
    item.attributes
      .map(
        (attribute) =>
          `${attribute.name}:${attribute.value.toLowerCase()}`
      )
      .sort()
      .join("|")
  );

  if (
    new Set(combinationKeys).size !== combinationKeys.length
  ) {
    throw new Error(
      "একই Variant Combination একাধিকবার দেওয়া হয়েছে"
    );
  }

  return formatted;
};

// ======================================================
// CREATE PRODUCT
// ======================================================

export async function createProduct(request, response) {
  try {
    const body = request.body;

    const variantType = String(body.variantType ?? "")
      .trim()
      .toLowerCase();

    if (!["", "size", "weight", "ram"].includes(variantType)) {
      return response.status(400).json({
        success: false,
        error: true,
        message: "Invalid variant type",
      });
    }

    const enabledVariants = formatEnabledVariants(
      body.enabledVariants !== undefined
        ? body.enabledVariants
        : variantType
          ? [variantType]
          : []
    );

    const variantOptions = formatVariantOptions(
      body.variantOptions
    );

    const variantPrices = formatVariantPrices(
      body.variantPrices
    );

    const colors = formatColors(body.colors);

    const variants = formatVariants(
      body.variants,
      variantType
    );

    const firstVariant = variants[0];

const product = new productmodel({
  name: body.name,
  description: body.description,

  // SEO Fields
  seoTitle: String(body.seoTitle ?? "").trim(),
  metaDescription: String(body.metaDescription ?? "").trim(),
  seoKeywords: String(body.seoKeywords ?? "").trim(),

      images: parseArray(body.images),
      bannerimages: parseArray(body.bannerimages),

      bannerTitlename: body.bannerTitlename || "",

      isDisplayOnHomeBanner: parseBoolean(
        body.isDisplayOnHomeBanner
      ),

      brand: body.brand || "",
      youtubeVideo: body.youtubeVideo || "",

      purchasePrice: getNumber(
        body.purchasePrice,
        firstVariant?.purchasePrice ?? 0
      ),

      price: getNumber(
        body.price,
        firstVariant?.price ?? 0
      ),

      oldPrice: getNumber(
        body.oldPrice,
        firstVariant?.oldPrice ?? 0
      ),

      category: body.category || undefined,

      catName: body.catName || "",
      catId: body.catId || "",

      subCatId: body.subCatId || "",
      subCat: body.subCat || "",

      thirdsubCatId: body.thirdsubCatId || "",
      thirdsubCat: body.thirdsubCat || "",

      countInStock:
        variants.length > 0
          ? variants.reduce(
              (total, variant) =>
                total + variant.stock,
              0
            )
          : getNumber(body.countInStock, 0),

      rating: getNumber(body.rating, 0),

      isFeatured: parseBoolean(body.isFeatured),
isFreeDelivery: parseBoolean(body.isFreeDelivery),
      discount: getNumber(
        body.discount,
        firstVariant?.discount ?? 0
      ),

      productRam: parseArray(body.productRam),
      size: parseArray(body.size),
      productWeight: parseArray(body.productWeight),

      variantType,
      variantPrices,
      colors,

      enabledVariants,
      variantOptions,
      variants,
    });

    const savedProduct = await product.save();

    return response.status(201).json({
      message: "Product Created successfully",
      error: false,
      success: true,
      product: savedProduct,
    });
  } catch (error) {
    return sendError(response, error, 400);
  }
}

// ======================================================
// GET ALL PRODUCTS
// ======================================================

export async function getAllProducts(request, response) {
  try {
    const { page, limit } = getPagination(request.query);

    const filter = {};

    const totalPosts = await productmodel.countDocuments(filter);

    const totalPages = Math.ceil(totalPosts / limit);

    const products = await productmodel
      .find(filter)
      .populate("category")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return response.status(200).json({
      error: false,
      success: true,
      products,
      totalPosts,
      totalPages,
      page,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// GET PRODUCTS BY CATEGORY ID
// ======================================================

export async function getAllProductsByCatId(request, response) {
  try {
    const { page, limit } = getPagination(request.query);
    const catId = String(request.params.id || "").trim();

    if (!catId) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "Category ID is required",
      });
    }

    const filter = { catId };

    const totalPosts = await productmodel.countDocuments(filter);
    const totalPages = Math.ceil(totalPosts / limit);

    const products = await productmodel
      .find(filter)
      .populate("category")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return response.status(200).json({
      error: false,
      success: true,
      products,
      totalPosts,
      totalPages,
      page,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// GET PRODUCTS BY CATEGORY NAME
// ======================================================

export async function getAllProductsByName(request, response) {
  try {
    const { page, limit } = getPagination(request.query);
    const catName = String(request.query.catName || "").trim();

    if (!catName) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "Category name is required",
      });
    }

    const filter = { catName };

    const totalPosts = await productmodel.countDocuments(filter);
    const totalPages = Math.ceil(totalPosts / limit);

    const products = await productmodel
      .find(filter)
      .populate("category")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return response.status(200).json({
      error: false,
      success: true,
      products,
      totalPosts,
      totalPages,
      page,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// GET PRODUCTS BY SUBCATEGORY ID
// ======================================================

export async function getAllProductsBySubCatId(request, response) {
  try {
    const { page, limit } = getPagination(request.query);
    const subCatId = String(request.params.id || "").trim();

    if (!subCatId) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "Subcategory ID is required",
      });
    }

    const filter = { subCatId };

    const totalPosts = await productmodel.countDocuments(filter);
    const totalPages = Math.ceil(totalPosts / limit);

    const products = await productmodel
      .find(filter)
      .populate("category")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return response.status(200).json({
      error: false,
      success: true,
      products,
      totalPosts,
      totalPages,
      page,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// GET PRODUCTS BY SUBCATEGORY NAME
// ======================================================

export async function getAllProductsBySubCatName(request, response) {
  try {
    const { page, limit } = getPagination(request.query);
    const subCat = String(request.query.subCat || "").trim();

    if (!subCat) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "Subcategory name is required",
      });
    }

    const filter = { subCat };

    const totalPosts = await productmodel.countDocuments(filter);
    const totalPages = Math.ceil(totalPosts / limit);

    const products = await productmodel
      .find(filter)
      .populate("category")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return response.status(200).json({
      error: false,
      success: true,
      products,
      totalPosts,
      totalPages,
      page,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// GET PRODUCTS BY THIRD CATEGORY ID
// ======================================================

export async function getAllProductsByThirdCatId(request, response) {
  try {
    const { page, limit } = getPagination(request.query);
    const thirdsubCatId = String(
      request.params.id || ""
    ).trim();

    if (!thirdsubCatId) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "Third category ID is required",
      });
    }

    const filter = { thirdsubCatId };

    const totalPosts = await productmodel.countDocuments(filter);
    const totalPages = Math.ceil(totalPosts / limit);

    const products = await productmodel
      .find(filter)
      .populate("category")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return response.status(200).json({
      error: false,
      success: true,
      products,
      totalPosts,
      totalPages,
      page,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// GET PRODUCTS BY THIRD CATEGORY NAME
// ======================================================

export async function getAllProductsByThirdCatName(request, response) {
  try {
    const { page, limit } = getPagination(request.query);
    const thirdsubCat = String(
      request.query.thirdsubCat || ""
    ).trim();

    if (!thirdsubCat) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "Third category name is required",
      });
    }

    const filter = { thirdsubCat };

    const totalPosts = await productmodel.countDocuments(filter);
    const totalPages = Math.ceil(totalPosts / limit);

    const products = await productmodel
      .find(filter)
      .populate("category")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return response.status(200).json({
      error: false,
      success: true,
      products,
      totalPosts,
      totalPages,
      page,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// GET PRODUCTS BY PRICE
// ======================================================

export async function getAllProductsByPrice(request, response) {
  try {
    const {
      catId,
      subCatId,
      thirdsubCatId,
      minPrice,
      maxPrice,
    } = request.query;

    const { page, limit } = getPagination(request.query);

    const filter = {};

    if (catId) filter.catId = catId;
    if (subCatId) filter.subCatId = subCatId;
    if (thirdsubCatId) {
      filter.thirdsubCatId = thirdsubCatId;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const min = minPrice !== undefined ? Number(minPrice) : 0;
      const max =
        maxPrice !== undefined
          ? Number(maxPrice)
          : Number.MAX_SAFE_INTEGER;

      if (
        !Number.isFinite(min) ||
        !Number.isFinite(max) ||
        min < 0 ||
        max < min
      ) {
        return response.status(400).json({
          error: true,
          success: false,
          message: "Invalid price range",
        });
      }

      filter.price = {
        $gte: min,
        $lte: max,
      };
    }

    const totalPosts = await productmodel.countDocuments(filter);
    const totalPages = Math.ceil(totalPosts / limit);

    const products = await productmodel
      .find(filter)
      .populate("category")
      .sort({ price: 1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return response.status(200).json({
      error: false,
      success: true,
      products,
      totalPosts,
      totalPages,
      page,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// GET PRODUCTS BY RATING
// ======================================================

export async function getAllProductsByRating(request, response) {
  try {
    const { page, limit } = getPagination(request.query);

    const {
      catId,
      subCatId,
      thirdsubCatId,
      rating,
    } = request.query;

    const filter = {};

    if (catId) filter.catId = catId;
    if (subCatId) filter.subCatId = subCatId;
    if (thirdsubCatId) {
      filter.thirdsubCatId = thirdsubCatId;
    }

    if (rating !== undefined && rating !== "") {
      const ratingValue = Number(rating);

      if (
        !Number.isFinite(ratingValue) ||
        ratingValue < 0 ||
        ratingValue > 5
      ) {
        return response.status(400).json({
          error: true,
          success: false,
          message: "Invalid rating",
        });
      }

      filter.rating = ratingValue;
    }

    const totalPosts = await productmodel.countDocuments(filter);
    const totalPages = Math.ceil(totalPosts / limit);

    const products = await productmodel
      .find(filter)
      .populate("category")
      .sort({ rating: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return response.status(200).json({
      error: false,
      success: true,
      products,
      totalPosts,
      totalPages,
      page,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// GET PRODUCT COUNT
// ======================================================

export async function getAllProductsCount(request, response) {
  try {
    const productsCount = await productmodel.countDocuments();

    return response.status(200).json({
      error: false,
      success: true,
      productsCount,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// GET FEATURED PRODUCTS
// ======================================================

export async function getAllProductsFeatures(request, response) {
  try {
    const products = await productmodel
      .find({ isFeatured: true })
      .populate("category")
      .sort({ createdAt: -1 });

    return response.status(200).json({
      error: false,
      success: true,
      products,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// DELETE MULTIPLE PRODUCTS
// ======================================================



// ======================================================
// GET SINGLE PRODUCT
// ======================================================

export async function getProducts(request, response) {
  try {
    if (!isValidId(request.params.id)) {
      return response.status(400).json({
        message: "Invalid product ID",
        error: true,
        success: false,
      });
    }

    const products = await productmodel
      .findById(request.params.id)
      .populate("category");

    if (!products) {
      return response.status(404).json({
        message: "Product Not found",
        error: true,
        success: false,
      });
    }

    return response.status(200).json({
      error: false,
      success: true,
      products,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// REMOVE IMAGE FROM CLOUDINARY
// Note: Your current product.routes.js imports this
// function from category.controller.js, not this file.
// ======================================================

export async function removeimageFromCloudinary(request, response) {
  try {
    const imgUrl = request.query.img;

    if (!imgUrl) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "Image URL is required",
      });
    }

    const publicId = getCloudinaryPublicId(imgUrl);

    if (!publicId) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "Invalid Cloudinary image URL",
      });
    }

    const result = await cloudinary.uploader.destroy(publicId);

    return response.status(200).json({
      error: false,
      success: true,
      result,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// UPDATE PRODUCT
// ======================================================

export async function UpadteProduct(request, response) {
  try {
    const body = request.body;
    const productId = request.params.id;

    if (!isValidId(productId)) {
      return response.status(400).json({
        success: false,
        error: true,
        message: "Invalid product ID",
      });
    }

    const existingProduct = await productmodel.findById(productId);

    if (!existingProduct) {
      return response.status(404).json({
        success: false,
        error: true,
        message: "Product not found",
      });
    }

    const variantType =
      body.variantType !== undefined
        ? String(body.variantType).trim().toLowerCase()
        : existingProduct.variantType || "";

    if (!["", "size", "weight", "ram"].includes(variantType)) {
      throw new Error("Invalid variant type");
    }

    const enabledVariants = formatEnabledVariants(
      body.enabledVariants !== undefined
        ? body.enabledVariants
        : existingProduct.enabledVariants?.length
          ? existingProduct.enabledVariants
          : variantType
            ? [variantType]
            : []
    );

    const variantOptions =
      body.variantOptions !== undefined
        ? formatVariantOptions(body.variantOptions)
        : existingProduct.variantOptions || [];

    const variantPrices =
      body.variantPrices !== undefined
        ? formatVariantPrices(body.variantPrices)
        : existingProduct.variantPrices || [];

    const colors =
      body.colors !== undefined
        ? formatColors(body.colors)
        : existingProduct.colors || [];

    const variants =
      body.variants !== undefined
        ? formatVariants(body.variants, variantType)
        : existingProduct.variants || [];

    const firstVariant = variants[0];

const updateData = {
  name: body.name ?? existingProduct.name,

  description:
    body.description ?? existingProduct.description,

  // SEO Fields
  seoTitle:
    body.seoTitle !== undefined
      ? String(body.seoTitle).trim()
      : existingProduct.seoTitle || "",

  metaDescription:
    body.metaDescription !== undefined
      ? String(body.metaDescription).trim()
      : existingProduct.metaDescription || "",

  seoKeywords:
    body.seoKeywords !== undefined
      ? String(body.seoKeywords).trim()
      : existingProduct.seoKeywords || "",
      images:
        body.images !== undefined
          ? parseArray(body.images)
          : existingProduct.images || [],

      bannerimages:
        body.bannerimages !== undefined
          ? parseArray(body.bannerimages)
          : existingProduct.bannerimages || [],

      bannerTitlename:
        body.bannerTitlename ?? existingProduct.bannerTitlename,

      isDisplayOnHomeBanner:
        body.isDisplayOnHomeBanner !== undefined
          ? parseBoolean(body.isDisplayOnHomeBanner)
          : existingProduct.isDisplayOnHomeBanner,

      brand: body.brand ?? existingProduct.brand,

      youtubeVideo:
        body.youtubeVideo ?? existingProduct.youtubeVideo,

      purchasePrice: getNumber(
        body.purchasePrice,
        existingProduct.purchasePrice ??
          firstVariant?.purchasePrice ??
          0
      ),

      price: getNumber(
        body.price,
        existingProduct.price ?? firstVariant?.price ?? 0
      ),

      oldPrice: getNumber(
        body.oldPrice,
        existingProduct.oldPrice ??
          firstVariant?.oldPrice ??
          0
      ),

      discount: getNumber(
        body.discount,
        existingProduct.discount ??
          firstVariant?.discount ??
          0
      ),

      countInStock:
        variants.length > 0
          ? variants.reduce(
              (total, variant) =>
                total + variant.stock,
              0
            )
          : getNumber(
              body.countInStock,
              existingProduct.countInStock ?? 0
            ),

      category: body.category ?? existingProduct.category,

      catName: body.catName ?? existingProduct.catName,
      catId: body.catId ?? existingProduct.catId,

      subCatId: body.subCatId ?? existingProduct.subCatId,
      subCat: body.subCat ?? existingProduct.subCat,

      thirdsubCatId:
        body.thirdsubCatId ?? existingProduct.thirdsubCatId,

      thirdsubCat:
        body.thirdsubCat ?? existingProduct.thirdsubCat,

      rating: getNumber(
        body.rating,
        existingProduct.rating ?? 0
      ),

      isFeatured:
        body.isFeatured !== undefined
          ? parseBoolean(body.isFeatured)
          : existingProduct.isFeatured,
isFreeDelivery:
  body.isFreeDelivery !== undefined
    ? parseBoolean(body.isFreeDelivery)
    : existingProduct.isFreeDelivery,

      productRam:
        body.productRam !== undefined
          ? parseArray(body.productRam)
          : existingProduct.productRam || [],

      size:
        body.size !== undefined
          ? parseArray(body.size)
          : existingProduct.size || [],

      productWeight:
        body.productWeight !== undefined
          ? parseArray(body.productWeight)
          : existingProduct.productWeight || [],

      variantType,
      variantPrices,
      colors,
      enabledVariants,
      variantOptions,
      variants,
    };


    const oldImageUrls = getAllProductImageUrls(existingProduct);
   const updatedProduct = await productmodel.findByIdAndUpdate(
  productId,
  { $set: updateData },
  {
    new: true,
    runValidators: true,
  }
);

if (!updatedProduct) {
  return response.status(404).json({
    message: "Product not found",
    success: false,
    error: true,
  });
}

// Update-এর পর নতুন ছবির তালিকা
const newImageUrls = getAllProductImageUrls(updatedProduct);

const newImageSet = new Set(newImageUrls);

// আগের তালিকায় ছিল, নতুন তালিকায় নেই
const removedImageUrls = oldImageUrls.filter(
  (url) => !newImageSet.has(url)
);

// অন্য Product-এ ব্যবহার না থাকলে Cloudinary থেকে Delete
let cleanupResult = {
  deleted: 0,
  skipped: 0,
  failed: 0,
};

try {
  cleanupResult = await deleteUnusedProductImages(
    removedImageUrls,
    [updatedProduct._id]
  );
} catch (cleanupError) {
  console.error("Product image cleanup error:", cleanupError);
}

return response.status(200).json({
  message: "Product updated successfully",
  success: true,
  error: false,
  product: updatedProduct,
  imageCleanup: cleanupResult,
});

  } catch (error) {
    return sendError(response, error, 400);
  }
}

// ======================================================
// DELETE SINGLE PRODUCT
// ======================================================

export async function DeleteProducts(request, response) {
  try {
    const { id } = request.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response.status(400).json({
        message: "Invalid product ID",
        success: false,
        error: true,
      });
    }

    const product = await productmodel.findById(id);

    if (!product) {
      return response.status(404).json({
        message: "Product not found",
        success: false,
        error: true,
      });
    }

    const imageUrls = getAllProductImageUrls(product);

    // প্রথমে MongoDB থেকে Product Delete
    await productmodel.findByIdAndDelete(id);

    // এরপর অন্য Product-এ ব্যবহৃত নয় এমন ছবি Delete
    let imageCleanup = {
      deleted: 0,
      skipped: 0,
      failed: 0,
    };

    try {
      imageCleanup = await deleteUnusedProductImages(imageUrls);
    } catch (cleanupError) {
      console.error("Product delete image cleanup:", cleanupError);
    }

    return response.status(200).json({
      message: "Product deleted successfully",
      success: true,
      error: false,
      imageCleanup,
    });
  } catch (error) {
    return response.status(500).json({
      message: error.message || "Product delete failed",
      success: false,
      error: true,
    });
  }
}

// ======================================================
// RAM CRUD
// ======================================================

export async function createProductRams(request, response) {
  try {
    const name = String(request.body.name || "").trim();

    if (!name) {
      return response.status(400).json({
        message: "Product RAM name is required",
        error: true,
        success: false,
      });
    }

    const productRams = await productRamsmodel.create({ name });

    return response.status(201).json({
      message: "Product RAM created successfully",
      error: false,
      success: true,
      product: productRams,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function DeleteProductsRams(request, response) {
  try {
    if (!isValidId(request.params.id)) {
      return response.status(400).json({
        message: "Invalid RAM ID",
        error: true,
        success: false,
      });
    }

    const productRams = await productRamsmodel.findByIdAndDelete(
      request.params.id
    );

    if (!productRams) {
      return response.status(404).json({
        message: "Product RAM not found",
        error: true,
        success: false,
      });
    }

    return response.status(200).json({
      message: "Product RAM deleted successfully",
      error: false,
      success: true,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// DELETE MULTIPLE RAMS
// ======================================================

export async function deletemultipleProductsRams(request, response) {
  try {
    const ids = Array.isArray(request.body)
      ? request.body
      : request.body?.ids;

    if (!validateIds(ids)) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "ভুল RAM ID দেওয়া হয়েছে",
      });
    }

    const result = await productRamsmodel.deleteMany({
      _id: { $in: ids },
    });

    return response.status(200).json({
      error: false,
      success: true,
      deletedCount: result.deletedCount,
      message: "RAM গুলো সফলভাবে ডিলিট হয়েছে",
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function deletemultipleProducts(request, response) {
  try {
    const ids = request.body.ids || request.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return response.status(400).json({
        message: "Please provide product IDs",
        success: false,
        error: true,
      });
    }

    const validIds = ids.filter((id) =>
      mongoose.Types.ObjectId.isValid(id)
    );

    if (!validIds.length) {
      return response.status(400).json({
        message: "No valid product IDs found",
        success: false,
        error: true,
      });
    }

    const products = await productmodel.find({
      _id: { $in: validIds },
    });

    const imageUrls = [
      ...new Set(
        products.flatMap((product) =>
          getAllProductImageUrls(product)
        )
      ),
    ];

    const deletedProducts = await productmodel.deleteMany({
      _id: { $in: products.map((product) => product._id) },
    });

    let imageCleanup = {
      deleted: 0,
      skipped: 0,
      failed: 0,
    };

    try {
      imageCleanup = await deleteUnusedProductImages(imageUrls);
    } catch (cleanupError) {
      console.error("Multiple product image cleanup:", cleanupError);
    }

    return response.status(200).json({
      message: "Products deleted successfully",
      success: true,
      error: false,
      deletedCount: deletedProducts.deletedCount,
      imageCleanup,
    });
  } catch (error) {
    return response.status(500).json({
      message: error.message || "Multiple product delete failed",
      success: false,
      error: true,
    });
  }
}

export async function getProductsRams(request, response) {
  try {
    const productsRams = await productRamsmodel
      .find()
      .sort({ createdAt: -1 });

    return response.status(200).json({
      error: false,
      success: true,
      products: productsRams,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function getProductsRamsById(request, response) {
  try {
    if (!isValidId(request.params.id)) {
      return response.status(400).json({
        message: "Invalid RAM ID",
        error: true,
        success: false,
      });
    }

    const productsRams = await productRamsmodel.findById(
      request.params.id
    );

    if (!productsRams) {
      return response.status(404).json({
        message: "Product RAM not found",
        error: true,
        success: false,
      });
    }

    return response.status(200).json({
      error: false,
      success: true,
      products: productsRams,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function UpadteProductRams(request, response) {
  try {
    if (!isValidId(request.params.id)) {
      return response.status(400).json({
        message: "Invalid RAM ID",
        success: false,
        error: true,
      });
    }

    const name = String(request.body.name || "").trim();

    if (!name) {
      return response.status(400).json({
        message: "RAM name is required",
        success: false,
        error: true,
      });
    }

    const productRams = await productRamsmodel.findByIdAndUpdate(
      request.params.id,
      { name },
      { new: true, runValidators: true }
    );

    if (!productRams) {
      return response.status(404).json({
        message: "Product RAM not found",
        success: false,
        error: true,
      });
    }

    return response.status(200).json({
      success: true,
      error: false,
      product: productRams,
      message: "RAM updated successfully",
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// SIZE CRUD
// ======================================================

export async function createProductSize(request, response) {
  try {
    const name = String(request.body.name || "").trim();

    if (!name) {
      return response.status(400).json({
        message: "Product Size name is required",
        error: true,
        success: false,
      });
    }

    const productSize = await productSizesmodel.create({ name });

    return response.status(201).json({
      message: "Product Size created successfully",
      error: false,
      success: true,
      product: productSize,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function UpadteProductSize(request, response) {
  try {
    if (!isValidId(request.params.id)) {
      return response.status(400).json({
        message: "Invalid Size ID",
        success: false,
        error: true,
      });
    }

    const name = String(request.body.name || "").trim();

    if (!name) {
      return response.status(400).json({
        message: "Size name is required",
        success: false,
        error: true,
      });
    }

    const productSize = await productSizesmodel.findByIdAndUpdate(
      request.params.id,
      { name },
      { new: true, runValidators: true }
    );

    if (!productSize) {
      return response.status(404).json({
        message: "ProductSize not found",
        success: false,
        error: true,
      });
    }

    return response.status(200).json({
      success: true,
      error: false,
      product: productSize,
      message: "Size updated successfully",
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function DeleteProductsSize(request, response) {
  try {
    if (!isValidId(request.params.id)) {
      return response.status(400).json({
        message: "Invalid Size ID",
        error: true,
        success: false,
      });
    }

    const productsSize = await productSizesmodel.findByIdAndDelete(
      request.params.id
    );

    if (!productsSize) {
      return response.status(404).json({
        message: "ProductSize not found",
        error: true,
        success: false,
      });
    }

    return response.status(200).json({
      message: "ProductSize deleted",
      error: false,
      success: true,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function deletemultipleProductsSize(request, response) {
  try {
    const { ids } = request.body;

    if (!validateIds(ids)) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "ভুল Size ID দেওয়া হয়েছে",
      });
    }

    const result = await productSizesmodel.deleteMany({
      _id: { $in: ids },
    });

    return response.status(200).json({
      error: false,
      success: true,
      deletedCount: result.deletedCount,
      message: "প্রোডাক্টগুলো সফলভাবে ডিলিট হয়েছে",
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function getProductsSize(request, response) {
  try {
    const productsSize = await productSizesmodel
      .find()
      .sort({ createdAt: -1 });

    return response.status(200).json({
      error: false,
      success: true,
      products: productsSize,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function getProductsSizeById(request, response) {
  try {
    if (!isValidId(request.params.id)) {
      return response.status(400).json({
        message: "Invalid Size ID",
        error: true,
        success: false,
      });
    }

    const productsSize = await productSizesmodel.findById(
      request.params.id
    );

    if (!productsSize) {
      return response.status(404).json({
        message: "ProductSize not found",
        error: true,
        success: false,
      });
    }

    return response.status(200).json({
      error: false,
      success: true,
      products: productsSize,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// WEIGHT CRUD
// ======================================================

export async function createProductWieght(request, response) {
  try {
    const name = String(request.body.name || "").trim();

    if (!name) {
      return response.status(400).json({
        message: "Product Weight name is required",
        error: true,
        success: false,
      });
    }

    const productWieght = await productWeightmodel.create({
      name,
    });

    return response.status(201).json({
      message: "ProductWieght Created successfully",
      error: false,
      success: true,
      product: productWieght,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function UpadteProductWieght(request, response) {
  try {
    if (!isValidId(request.params.id)) {
      return response.status(400).json({
        message: "Invalid Weight ID",
        success: false,
        error: true,
      });
    }

    const name = String(request.body.name || "").trim();

    if (!name) {
      return response.status(400).json({
        message: "Weight name is required",
        success: false,
        error: true,
      });
    }

    const productWieght = await productWeightmodel.findByIdAndUpdate(
      request.params.id,
      { name },
      { new: true, runValidators: true }
    );

    if (!productWieght) {
      return response.status(404).json({
        message: "ProductWieght not found",
        success: false,
        error: true,
      });
    }

    return response.status(200).json({
      success: true,
      error: false,
      product: productWieght,
      message: "Weight updated successfully",
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function DeleteProductsWieght(request, response) {
  try {
    if (!isValidId(request.params.id)) {
      return response.status(400).json({
        message: "Invalid Weight ID",
        error: true,
        success: false,
      });
    }

    const productsWieght = await productWeightmodel.findByIdAndDelete(
      request.params.id
    );

    if (!productsWieght) {
      return response.status(404).json({
        message: "ProductWieght not found",
        error: true,
        success: false,
      });
    }

    return response.status(200).json({
      message: "ProductWieght deleted",
      error: false,
      success: true,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function deletemultipleProductsWieght(request, response) {
  try {
    const { ids } = request.body;

    if (!validateIds(ids)) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "ভুল Weight ID দেওয়া হয়েছে",
      });
    }

    const result = await productWeightmodel.deleteMany({
      _id: { $in: ids },
    });

    return response.status(200).json({
      error: false,
      success: true,
      deletedCount: result.deletedCount,
      message: "প্রোডাক্টগুলো সফলভাবে ডিলিট হয়েছে",
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function getProductsWieght(request, response) {
  try {
    const productsWieght = await productWeightmodel
      .find()
      .sort({ createdAt: -1 });

    return response.status(200).json({
      error: false,
      success: true,
      products: productsWieght,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

export async function getProductsWieghtById(request, response) {
  try {
    if (!isValidId(request.params.id)) {
      return response.status(400).json({
        message: "Invalid Weight ID",
        error: true,
        success: false,
      });
    }

    const productsWieght = await productWeightmodel.findById(
      request.params.id
    );

    if (!productsWieght) {
      return response.status(404).json({
        message: "ProductWieght not found",
        error: true,
        success: false,
      });
    }

    return response.status(200).json({
      error: false,
      success: true,
      products: productsWieght,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// FILTER PRODUCTS
// ======================================================

export async function filters(request, response) {
  try {
    const {
      catId,
      subCatId,
      thirdsubCatId,
      minPrice,
      maxPrice,
      rating,
    } = request.body;

    const { page, limit } = getPagination({
      page: request.body.page,
      limit: request.body.limit,
    });

    const filter = {};

    const categories = normalizeStringArray(catId);
    const subCategories = normalizeStringArray(subCatId);
    const thirdCategories = normalizeStringArray(thirdsubCatId);
    const ratings = normalizeStringArray(rating);

    if (categories.length) {
      filter.catId = { $in: categories };
    }

    if (subCategories.length) {
      filter.subCatId = { $in: subCategories };
    }

    if (thirdCategories.length) {
      filter.thirdsubCatId = { $in: thirdCategories };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const min =
        minPrice !== undefined && minPrice !== ""
          ? Number(minPrice)
          : 0;

      const max =
        maxPrice !== undefined && maxPrice !== ""
          ? Number(maxPrice)
          : Number.MAX_SAFE_INTEGER;

      if (
        !Number.isFinite(min) ||
        !Number.isFinite(max) ||
        min < 0 ||
        max < min
      ) {
        return response.status(400).json({
          error: true,
          success: false,
          message: "Invalid price range",
        });
      }

      filter.price = {
        $gte: min,
        $lte: max,
      };
    }

    if (ratings.length) {
      const numericRatings = ratings.map(Number);

      if (
        numericRatings.some(
          (value) =>
            !Number.isFinite(value) ||
            value < 0 ||
            value > 5
        )
      ) {
        return response.status(400).json({
          error: true,
          success: false,
          message: "Invalid rating filter",
        });
      }

      filter.rating = { $in: numericRatings };
    }

    const total = await productmodel.countDocuments(filter);

    const products = await productmodel
      .find(filter)
      .populate("category")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return response.status(200).json({
      error: false,
      success: true,
      products,
      total,
      totalPosts: total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// SORT PRODUCTS
// ======================================================

const sortItems = (products, sortBy, order) => {
  const direction = order === "asc" ? 1 : -1;

  return products.sort((a, b) => {
    if (sortBy === "name") {
      return (
        String(a.name || "").localeCompare(
          String(b.name || "")
        ) * direction
      );
    }

    if (sortBy === "price") {
      return (
        (Number(a.price || 0) - Number(b.price || 0)) *
        direction
      );
    }

    if (sortBy === "rating") {
      return (
        (Number(a.rating || 0) - Number(b.rating || 0)) *
        direction
      );
    }

    return 0;
  });
};

export async function sortBy(request, response) {
  try {
    const {
      products,
      sortBy: sortField,
      order,
    } = request.body;

    const productList = Array.isArray(products)
      ? products
      : Array.isArray(products?.products)
        ? products.products
        : [];

    if (!productList.length) {
      return response.status(200).json({
        error: false,
        success: true,
        products: [],
        page: 0,
        totalPages: 0,
      });
    }

    const allowedSortFields = ["name", "price", "rating"];

    if (!allowedSortFields.includes(sortField)) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "Invalid sort field",
      });
    }

    const sortedItems = sortItems(
      [...productList],
      sortField,
      order
    );

    return response.status(200).json({
      error: false,
      success: true,
      products: sortedItems,
      page: 0,
      totalPages: 0,
    });
  } catch (error) {
    return sendError(response, error);
  }
}

// ======================================================
// SEARCH PRODUCTS
// ======================================================

export async function searchProductController(request, response) {
  try {
    const query = String(request.query.q || "").trim();

    const { page, limit } = getPagination(request.query);

    if (!query) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "Query is required",
      });
    }

    const safeQuery = escapeRegex(query);

    const filter = {
      $or: [
        { name: { $regex: safeQuery, $options: "i" } },
        { brand: { $regex: safeQuery, $options: "i" } },
        { catName: { $regex: safeQuery, $options: "i" } },
        { subCat: { $regex: safeQuery, $options: "i" } },
        {
          thirdsubCat: {
            $regex: safeQuery,
            $options: "i",
          },
        },
      ],
    };

    const total = await productmodel.countDocuments(filter);

    const products = await productmodel
      .find(filter)
      .populate("category")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return response.status(200).json({
      message: "Products fetched successfully",
      error: false,
      success: true,
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    return sendError(response, error);
  }
}
