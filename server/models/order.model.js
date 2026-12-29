
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      unique: true,
    },

    userId: {
      type: mongoose.Schema.ObjectId,
      ref: "user",
    },

    products: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },

        productTitle: {
          type: String,
        },

        quantity: {
          type: Number,
        },

        price: {
          type: Number,
        },
purchasePrice: {
  type: Number,
  default: 0,
  min: 0,
},
        image: {
          type: String,
        },

        subTotal: {
          type: Number,
        },

        // Product Variant Information
        variantId: {
          type: String,
          default: null,
        },

        variantValue: {
          type: String,
          default: "",
        },

        selectedOptions: {
          type: mongoose.Schema.Types.Mixed,
          default: {},
        },
      },
    ],

    paymentId: {
      type: String,
      default: "",
    },

    payment_status: {
      type: String,
      default: "",
    },

    order_status: {
      type: String,
      default: "pending",
    },

    
deliveredAt: {
  type: Date,
  default: null,
},

returnedAt: {
  type: Date,
  default: null,
},

    delivery_address: {
      type: mongoose.Schema.ObjectId,
      ref: "address",
    },

    subTotalAmt: {
      type: Number,
    },

    delivery_charge: {
      type: String,
    },

    // Delivery Information
    delivery_type: {
      type: String,
      default: "Regular Delivery",
    },

    isFreeDelivery: {
      type: Boolean,
      default: false,
    },

    totalAmt: {
      type: Number,
    },

    // Notification
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const ordermodel =
  mongoose.models.Order || mongoose.model("Order", orderSchema);

export default ordermodel;
