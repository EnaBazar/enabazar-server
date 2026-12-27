
import deliverySettingsModel from "../models/deliverySettings.model.js";

// Get Delivery Settings
export const getDeliverySettingsController = async (req, res) => {
  try {
    let settings = await deliverySettingsModel.findOne({ key: "main" });

    if (!settings) {
      settings = await deliverySettingsModel.create({
        key: "main",
      });
    }

    return res.status(200).json({
      success: true,
      error: false,
      data: settings,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Failed to get delivery settings",
      error: true,
      success: false,
    });
  }
};

// Update Delivery Settings
export const updateDeliverySettingsController = async (req, res) => {
  try {
    const {
      globalFreeDelivery,
      minimumOrderFreeDelivery,
      specialDay,
    } = req.body;

    const updateData = {};

    // Website-wide Free Delivery
    if (globalFreeDelivery !== undefined) {
      updateData.globalFreeDelivery = globalFreeDelivery;
    }

    // Minimum Order Free Delivery
    if (minimumOrderFreeDelivery !== undefined) {
      updateData.minimumOrderFreeDelivery = minimumOrderFreeDelivery;
    }

    // Special Day Free Delivery
    if (specialDay !== undefined) {
      updateData.specialDay = specialDay;
    }

    const settings = await deliverySettingsModel.findOneAndUpdate(
      { key: "main" },
      {
        $set: updateData,
        $setOnInsert: { key: "main" },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      message: "Delivery settings updated successfully",
      success: true,
      error: false,
      data: settings,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Failed to update delivery settings",
      error: true,
      success: false,
    });
  }
};
