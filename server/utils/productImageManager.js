
import { v2 as cloudinary } from "cloudinary";
import productmodel from "../models/product.model.js";

cloudinary.config({
  cloud_name: process.env.cloudinary_Config_Cloud_Name,
  api_key: process.env.cloudinary_Config_api_key,
  api_secret: process.env.cloudinary_Config_api_secret,
  secure: true,
});

// ======================================================
// CLOUDINARY IMAGE PUBLIC ID
// ======================================================

export function getProductImagePublicId(imageUrl) {
  if (typeof imageUrl !== "string" || !imageUrl.trim()) {
    return null;
  }

  try {
    const url = new URL(imageUrl);

    // শুধু Cloudinary URL গ্রহণ করবে
    if (url.hostname !== "res.cloudinary.com") {
      return null;
    }

    const configuredCloud =
      process.env.cloudinary_Config_Cloud_Name;

    if (!configuredCloud) {
      return null;
    }

    const segments = url.pathname
      .split("/")
      .filter(Boolean);

    // Cloud name যাচাই
    if (segments[0] !== configuredCloud) {
      return null;
    }

    // Upload path খুঁজে বের করা
    const uploadIndex = segments.indexOf("upload");

    if (uploadIndex === -1) {
      return null;
    }

    // Upload-এর পরের অংশ
    let assetSegments = segments.slice(uploadIndex + 1);

    if (!assetSegments.length) {
      return null;
    }

    // Version থাকলে version এবং তার আগের transformation বাদ
    const versionIndex = assetSegments.findIndex((segment) =>
      /^v\d+$/.test(segment)
    );

    if (versionIndex !== -1) {
      assetSegments = assetSegments.slice(versionIndex + 1);
    } else {
      // Version না থাকলে পরিচিত transformation segment বাদ
      const transformationPattern =
        /^(?:c_|f_|q_|w_|h_|dpr_|g_|ar_|e_|fl_|t_|r_|a_|b_|bo_|so_|du_|ac_|vc_|br_|eo_|fps_|vs_|ki_|dn_|cs_|sp_|pg_|x_|y_|z_|if_|u_|n_|o_)/;

      while (
        assetSegments.length &&
        transformationPattern.test(assetSegments[0])
      ) {
        assetSegments.shift();
      }
    }

    if (!assetSegments.length) {
      return null;
    }

    let publicId = assetSegments.join("/");

    // File extension বাদ
    publicId = publicId.replace(/\.[^/.]+$/, "");

    return publicId || null;
  } catch (error) {
    console.error("Cloudinary public ID parsing error:", error);
    return null;
  }
}

// ======================================================
// GET ALL PRODUCT IMAGE URLS
// ======================================================

export function getAllProductImageUrls(product) {
  if (!product) return [];

  const variantImages = (product.variants || []).flatMap(
    (variant) => [
      ...(variant.images || []),
      ...(variant.image ? [variant.image] : []),
    ]
  );

  return [
    ...(product.images || []),
    ...(product.bannerimages || []),
    ...variantImages,
  ].filter(
    (url) =>
      typeof url === "string" &&
      url.trim()
  );
}

// ======================================================
// CHECK IMAGE USED BY OTHER PRODUCTS
// ======================================================

async function findImagesUsedByOtherProducts(
  imageUrls,
  excludeProductIds = []
) {
  if (!imageUrls.length) {
    return new Set();
  }

  const query = {
    $or: [
      { images: { $in: imageUrls } },
      { bannerimages: { $in: imageUrls } },
      { "variants.images": { $in: imageUrls } },
      { "variants.image": { $in: imageUrls } },
    ],
  };

  if (excludeProductIds.length) {
    query._id = {
      $nin: excludeProductIds,
    };
  }

  const products = await productmodel
    .find(query)
    .select("images bannerimages variants.images variants.image")
    .lean();

  const usedUrls = new Set();

  for (const product of products) {
    getAllProductImageUrls(product).forEach((url) => {
      if (imageUrls.includes(url)) {
        usedUrls.add(url);
      }
    });
  }

  return usedUrls;
}

// ======================================================
// DELETE UNUSED CLOUDINARY IMAGES
// ======================================================

export async function deleteUnusedProductImages(
  candidateUrls = [],
  excludeProductIds = []
) {
  const uniqueUrls = [
    ...new Set(candidateUrls),
  ].filter(
    (url) =>
      typeof url === "string" &&
      url.trim()
  );

  if (!uniqueUrls.length) {
    return {
      deleted: 0,
      skipped: 0,
      failed: 0,
    };
  }

  // অন্য Product-এ ব্যবহৃত ছবি খুঁজবে
  const usedUrls = await findImagesUsedByOtherProducts(
    uniqueUrls,
    excludeProductIds
  );

  const safeUrls = uniqueUrls.filter(
    (url) => !usedUrls.has(url)
  );

  let deleted = 0;
  let skipped = uniqueUrls.length - safeUrls.length;
  let failed = 0;

  const publicIds = new Set();

  for (const url of safeUrls) {
    const publicId = getProductImagePublicId(url);

    if (!publicId) {
      skipped++;
      console.warn(
        "Skipped unsupported Cloudinary image URL:",
        url
      );
      continue;
    }

    publicIds.add(publicId);
  }

  const results = await Promise.allSettled(
    [...publicIds].map((publicId) =>
      cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
        invalidate: true,
      })
    )
  );

  results.forEach((result) => {
    if (result.status === "fulfilled") {
      const cloudinaryResult = result.value?.result;

      if (
        cloudinaryResult === "ok" ||
        cloudinaryResult === "not found"
      ) {
        deleted++;
      } else {
        failed++;

        console.error(
          "Cloudinary delete response:",
          result.value
        );
      }
    } else {
      failed++;

      console.error(
        "Cloudinary delete error:",
        result.reason
      );
    }
  });

  return {
    deleted,
    skipped,
    failed,
  };
}
