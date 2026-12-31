
import mongoose from "mongoose";

// প্রতিটি Variant-এর বৈশিষ্ট্য
const variantAttributeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      enum: ["color", "weight", "size", "ram"],
    },

    value: {
      type: String,
      required: true,
      trim: true,
    },

    hex: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

// Product-এর প্রতিটি আলাদা Variant
const productVariantSchema = new mongoose.Schema(
  {
    // নতুন Flexible Attribute System
    attributes: {
      type: [variantAttributeSchema],
      default: [],
    },

    // পুরোনো কোডের Compatibility
    colorName: {
      type: String,
      default: "",
    },

    colorHex: {
      type: String,
      default: "",
    },

    value: {
      type: String,
      default: "",
    },

    purchasePrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    price: {
      type: Number,
      default: 0,
      min: 0,
    },

    oldPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    images: {
      type: [String],
      default: [],
    },

    sku: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { _id: true }
);

// Product Schema
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

seoTitle: {
  type: String,
  trim: true,
  default: "",
},

metaDescription: {
  type: String,
  trim: true,
  default: "",
},

seoKeywords: {
  type: String,
  trim: true,
  default: "",
},

    images: {
      type: [String],
      default: [],
    },

    brand: {
      type: String,
      default: "",
    },

    purchasePrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    price: {
      type: Number,
      default: 0,
      min: 0,
    },

    oldPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    catName: {
      type: String,
      default: "",
    },

    catId: {
      type: String,
      default: "",
    },

    subCatId: {
      type: String,
      default: "",
    },

    subCat: {
      type: String,
      default: "",
    },

    thirdsubCatId: {
      type: String,
      default: "",
    },

    thirdsubCat: {
      type: String,
      default: "",
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },

    countInStock: {
      type: Number,
      default: 0,
      min: 0,
    },

    rating: {
      type: Number,
      default: 0,
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },
// Product-wise Free Delivery
isFreeDelivery: {
  type: Boolean,
  default: false,
},
    discount: {
      type: Number,
      default: 0,
    },

    sale: {
      type: Number,
      default: 0,
    },

    // পুরোনো Variant Fields
    productRam: {
      type: [String],
      default: [],
    },

    size: {
      type: [String],
      default: [],
    },

    productWeight: {
      type: [String],
      default: [],
    },

    variantType: {
      type: String,
      enum: ["", "size", "weight", "ram"],
      default: "",
    },

    variantPrices: [
      {
        value: {
          type: String,
          required: true,
        },

        price: {
          type: Number,
          required: true,
        },
      },
    ],

    colors: [
      {
        name: {
          type: String,
          required: true,
        },

        hex: {
          type: String,
          required: true,
        },
      },
    ],

    // কোন কোন Variant চালু থাকবে
    enabledVariants: {
      type: [String],
      enum: ["color", "weight", "size", "ram"],
      default: [],
    },

    // Variant-এর সব অপশন
    variantOptions: [
      {
        name: {
          type: String,
          enum: ["color", "weight", "size", "ram"],
          required: true,
        },

        options: {
          type: [mongoose.Schema.Types.Mixed],
          default: [],
        },
      },
    ],

    // প্রতিটি Combination-এর আলাদা Price, Image ও Stock
    variants: {
      type: [productVariantSchema],
      default: [],
    },

    bannerimages: {
      type: [String],
      default: [],
    },

    bannerTitlename: {
      type: String,
      default: "",
    },

    isDisplayOnHomeBanner: {
      type: Boolean,
      default: false,
    },

    youtubeVideo: {
      type: String,
      default: "",
    },

    dateCreated: {
      type: Date,
      default: Date.now,
    },

    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const productmodel = mongoose.model("Product", productSchema);

export default productmodel;
