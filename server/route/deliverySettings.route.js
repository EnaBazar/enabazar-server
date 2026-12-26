
import express from "express";

import auth from "../middleware/auth.js";
import adminAuth from "../middleware/adminAuth.js";

import {
  getDeliverySettingsController,
  updateDeliverySettingsController,
} from "../controllers/deliverySettings.controller.js";

const deliverySettingsRoutes = express.Router();

// Get Delivery Settings
deliverySettingsRoutes.get(
  "/",
  getDeliverySettingsController
);

// Update Delivery Settings (Admin Only)
deliverySettingsRoutes.put(
  "/update",
  auth,
  adminAuth,
  updateDeliverySettingsController
);

export default deliverySettingsRoutes;

