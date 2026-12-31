
import express from "express";
import upload from "../middleware/multer.js";
import auth from "../middleware/auth.js";

import {
  createProduct,
  createProductRams,
  createProductSize,
  createProductWieght,

  deletemultipleProducts,
  deletemultipleProductsRams,
  deletemultipleProductsSize,
  deletemultipleProductsWieght,

  DeleteProducts,
  DeleteProductsRams,
  DeleteProductsSize,
  DeleteProductsWieght,

  getAllProducts,
  getAllProductsByCatId,
  getAllProductsByName,
  getAllProductsByPrice,
  getAllProductsByRating,
  getAllProductsBySubCatId,
  getAllProductsBySubCatName,
  getAllProductsByThirdCatId,
  getAllProductsByThirdCatName,
  getAllProductsCount,
  getAllProductsFeatures,

  getProducts,
  getProductsRams,
  getProductsRamsById,
  getProductsSize,
  getProductsSizeById,
  getProductsWieght,
  getProductsWieghtById,

  UpadteProduct,
  UpadteProductRams,
  UpadteProductSize,
  UpadteProductWieght,

  uploadImages,
  uploadBannerImages,

  filters,
  sortBy,
  searchProductController,
} from "../controllers/product.controller.js";

const productRoutes = express.Router();

// ========================================
// PRODUCT IMAGE UPLOAD
// ========================================

productRoutes.post(
  "/uploadimages",
  auth,
  upload.array("images"),
  uploadImages
);

productRoutes.post(
  "/uploadBannerimages",
  auth,
  upload.array("bannerimages"),
  uploadBannerImages
);

// ========================================
// PRODUCT CREATE / UPDATE
// ========================================

productRoutes.post("/create", auth, createProduct);

productRoutes.put(
  "/updateProduct/:id",
  auth,
  UpadteProduct
);

// ========================================
// PRODUCT MULTIPLE DELETE
// Static route must come before /:id
// ========================================

productRoutes.delete(
  "/deleteMultiple",
  auth,
  deletemultipleProducts
);

// ========================================
// PRODUCT DELETE
// ========================================

productRoutes.delete(
  "/:id",
  auth,
  DeleteProducts
);

// ========================================
// PRODUCT GET
// ========================================

productRoutes.get("/getAllProduct", getAllProducts);

productRoutes.get(
  "/getAllProductByCatId/:id",
  getAllProductsByCatId
);

productRoutes.get(
  "/getAllProductByCatName",
  getAllProductsByName
);

productRoutes.get(
  "/getAllProductBySubCatId/:id",
  getAllProductsBySubCatId
);

productRoutes.get(
  "/getAllProductBySubCatName",
  getAllProductsBySubCatName
);

productRoutes.get(
  "/getAllProductByThirdCatId/:id",
  getAllProductsByThirdCatId
);

productRoutes.get(
  "/getAllProductByThirdCatName",
  getAllProductsByThirdCatName
);

productRoutes.get(
  "/getAllProductByPrice",
  getAllProductsByPrice
);

productRoutes.get(
  "/getAllProductByRating",
  getAllProductsByRating
);

productRoutes.get(
  "/getAllProductCount",
  getAllProductsCount
);

productRoutes.get(
  "/getAllProductFeatured",
  getAllProductsFeatures
);

productRoutes.get("/search/get", searchProductController);

productRoutes.get("/:id", getProducts);

// ========================================
// RAMS
// ========================================

productRoutes.post(
  "/productRAMS/create",
  auth,
  createProductRams
);

productRoutes.put(
  "/productRAMS/updateProductRams/:id",
  auth,
  UpadteProductRams
);

productRoutes.delete(
  "/productRAMS/deleteMultipleRams",
  auth,
  deletemultipleProductsRams
);

productRoutes.delete(
  "/productRAMS/:id",
  auth,
  DeleteProductsRams
);

productRoutes.get("/productRAMS/get", getProductsRams);

productRoutes.get(
  "/productRAMS/:id",
  getProductsRamsById
);

// ========================================
// SIZE
// ========================================

productRoutes.post(
  "/productSize/create",
  auth,
  createProductSize
);

productRoutes.put(
  "/productSize/updateProductSize/:id",
  auth,
  UpadteProductSize
);

productRoutes.delete(
  "/productSize/deleteMultipleSize",
  auth,
  deletemultipleProductsSize
);

productRoutes.delete(
  "/productSize/:id",
  auth,
  DeleteProductsSize
);

productRoutes.get("/productSize/get", getProductsSize);

productRoutes.get(
  "/productSize/:id",
  getProductsSizeById
);

// ========================================
// WEIGHT
// ========================================

productRoutes.post(
  "/productWieght/create",
  auth,
  createProductWieght
);

productRoutes.put(
  "/productWieght/updateProductWieght/:id",
  auth,
  UpadteProductWieght
);

productRoutes.delete(
  "/productWieght/deleteMultipleWieght",
  auth,
  deletemultipleProductsWieght
);

productRoutes.delete(
  "/productWieght/:id",
  auth,
  DeleteProductsWieght
);

productRoutes.get("/productWieght/get", getProductsWieght);

productRoutes.get(
  "/productWieght/:id",
  getProductsWieghtById
);

// ========================================
// FILTER / SORT
// ========================================

productRoutes.post("/filters", filters);

productRoutes.post("/sortBy", sortBy);

export default productRoutes;
