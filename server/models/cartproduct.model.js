
import mongoose from "mongoose";

const cartProductSchema = new mongoose.Schema(
  {
    productTitle: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      required: true,
    },

    rating: {
      type: Number,
      default: 0,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    oldprice: {
      type: Number,
      default: 0,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    size: {
      type: String,
      default: "",
    },

    weight: {
      type: String,
      default: "",
    },

    Ram: {
      type: String,
      default: "",
    },

    color: {
      type: String,
      default: "",
    },

    selectedOptions: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    variantId: {
      type: String,
      default: null,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    subTotal: {
      type: Number,
      required: true,
      min: 0,
    },

    productId: {
      type: String,
      required: true,
    },

    countInStock: {
      type: Number,
      required: true,
      min: 0,
    },

    userId: {
      type: String,
      required: true,
    },

    brand: {
      type: String,
      default: "",
    },
isFreeDelivery: {
  type: Boolean,
  default: false,
},

  },
  {
    timestamps: true,
  }
);

const CartProductModel = mongoose.model(
  "cartProduct",
  cartProductSchema
);

export default CartProductModel;
