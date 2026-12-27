
import mongoose from "mongoose";

const deliverySettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "main",
      unique: true,
    },

    // Global Free Delivery
    globalFreeDelivery: {
      enabled: {
        type: Boolean,
        default: false,
      },
    },

    // Minimum order amount for free delivery
    minimumOrderFreeDelivery: {
      enabled: {
        type: Boolean,
        default: false,
      },
      minimumAmount: {
        type: Number,
        default: 1000,
        min: 0,
      },
    },

    // Special Day Free Delivery Campaign
    specialDay: {
      enabled: {
        type: Boolean,
        default: false,
      },
      title: {
        type: String,
        default: "",
      },
      startDate: {
        type: Date,
        default: null,
      },
      endDate: {
        type: Date,
        default: null,
      },
      minimumAmount: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

const deliverySettingsModel = mongoose.model(
  "DeliverySettings",
  deliverySettingsSchema
);

export default deliverySettingsModel;
