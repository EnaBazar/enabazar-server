import React, {
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Rating from "@mui/material/Rating";
import Button from "@mui/material/Button";
import Switch from "@mui/material/Switch";
import CircularProgress from "@mui/material/CircularProgress";
import { Chip, Divider, Paper } from "@mui/material";

import UploadBox from "../../Components/UploadBox";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/blur.css";

import { IoMdClose } from "react-icons/io";
import {
  FaCloudUploadAlt,
  FaPlus,
  FaBoxOpen,
  FaTag,
} from "react-icons/fa";

import { MyContext } from "../../App";

import {
  fetchDataFromApi,
  editData,
} from "../../utils/api";
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import Editor from "react-simple-wysiwyg";

const ATTRIBUTE_LABELS = {
  color: "Color",
  weight: "Weight",
  size: "Size",
  ram: "RAM",
};

const ATTRIBUTE_ORDER = ["color", "weight", "size", "ram"];

const initialFields = {
  name: "",
  description: "",
    // SEO Fields
  seoTitle: "",
  metaDescription: "",
  seoKeywords: "",
  images: [],
  brand: "",
  purchasePrice: "",
  price: "",
  oldPrice: "",
  category: "",
  catName: "",
  catId: "",
  subCatId: "",
  subCat: "",
  thirdsubCatId: "",
  thirdsubCat: "",
  countInStock: "",
  rating: "",
  isFeatured: false,
  isFreeDelivery: false,
  discount: "",
  productRam: [],
  size: [],
  productWeight: [],
  bannerTitlename: "",
  bannerimages: [],
  youtubeVideo: "",
  isDisplayOnHomeBanner: false,
};

const makeEmptyPricing = (attributes = []) => ({
  attributes,
  purchasePrice: "",
  price: "",
  oldPrice: "",
  discount: "",
  stock: "",
  images: [],
  isActive: true,
  sku: "",
});

const getCombinationKey = (attributes = []) =>
  attributes
    .map((item) => `${item.name}:${item.value}`)
    .sort()
    .join("|");

const generateCombinations = (enabledVariants, selectedOptions) => {
  if (!enabledVariants.length) return [];

  let combinations = [[]];

  for (const name of enabledVariants) {
    const values = selectedOptions[name] || [];

    if (!values.length) return [];

    combinations = combinations.flatMap((current) =>
      values.map((option) => [
        ...current,
        {
          name,
          value:
            typeof option === "string"
              ? option
              : option.value,
          ...(name === "color"
            ? { hex: option.hex || "" }
            : {}),
        },
      ])
    );
  }

  return combinations;
};

const getId = (value) => {
  if (!value) return "";

  if (typeof value === "object") {
    return value._id || value.id || "";
  }

  return value;
};

const EditProduct = () => {
  const context = useContext(MyContext);
  const navigate = useNavigate();
  const params = useParams();
const productId =
  params.id ||
  params.productId ||
  params.product_id ||
  params._id ||
  context?.isOpenFullScreenPanel?.id ||
  "";

  const [html, setHtml] = useState("");

  const [previews, setPreviews] = useState([]);

  const [bannerpreviews, setBannerPreviews] = useState([]);

  const [productCat, setProductCat] = useState("");
  const [productsubCat, setProductsubCat] = useState("");
  const [productThirdLavelCat, setProductThirdLavelCat] =
    useState("");

  const [productRamData, setProductRamData] = useState([]);
  const [productwightData, setProductwightData] = useState([]);
  const [productsizeData, setProductsizeData] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  const [checkedSwitch, setCheckedSwitch] = useState(false);

  const [enabledVariants, setEnabledVariants] = useState([]);

  const [selectedOptions, setSelectedOptions] = useState({
    color: [],
    weight: [],
    size: [],
    ram: [],
  });

  const [variantRows, setVariantRows] = useState([]);

  const [colorName, setColorName] = useState("");
  const [colorHex, setColorHex] = useState("#FC8934");

  const [formFields, setFormFields] = useState(initialFields);

  const fieldClass =
    "w-full h-[42px] border border-slate-200 rounded-lg px-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100 bg-white";

  const labelClass =
    "block text-[13px] font-semibold text-slate-700 mb-2";

  const SectionHeading = ({ icon: Icon, title, subtitle }) => (
    <div className="flex items-center gap-3 mb-5">
      <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
        <Icon />
      </div>

      <div>
        <h3 className="text-[17px] font-bold text-slate-800">
          {title}
        </h3>

        {subtitle && (
          <p className="text-xs text-slate-500 mt-1">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );

  // Variant Master Options
  const variantOptionsData = useMemo(
    () => ({
      color: selectedOptions.color,
      weight: productwightData.map((item) => item.name),
      size: productsizeData.map((item) => item.name),
      ram: productRamData.map((item) => item.name),
    }),
    [
      selectedOptions.color,
      productwightData,
      productsizeData,
      productRamData,
    ]
  );

  // Generate Combinations
  const combinations = useMemo(
    () =>
      generateCombinations(
        enabledVariants,
        selectedOptions
      ),
    [enabledVariants, selectedOptions]
  );

  // Preserve Existing Combination Data
  useEffect(() => {
    setVariantRows((previous) => {
      return combinations.map((attributes) => {
        const key = getCombinationKey(attributes);

        const existing = previous.find(
          (item) =>
            getCombinationKey(item.attributes) === key
        );

        if (existing) {
          return {
            ...existing,
            attributes,
          };
        }

        return makeEmptyPricing(attributes);
      });
    });
  }, [combinations]);

  // Input Change
  const onChangeInput = (e) => {
    const { name, value } = e.target;

    setFormFields((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Description Change
  const onchangeDescription = (e) => {
    setHtml(e.target.value);

    setFormFields((prev) => ({
      ...prev,
      description: e.target.value,
    }));
  };

  // Load Master Variant Data
  useEffect(() => {
    const loadVariantData = async () => {
      try {
        const [ramRes, sizeRes, weightRes] =
          await Promise.all([
            fetchDataFromApi("/product/productRAMS/get"),
            fetchDataFromApi("/product/productSize/get"),
            fetchDataFromApi("/product/productWieght/get"),
          ]);

        if (ramRes?.error === false) {
          setProductRamData(ramRes.products || []);
        }

        if (sizeRes?.error === false) {
          setProductsizeData(sizeRes.products || []);
        }

        if (weightRes?.error === false) {
          setProductwightData(weightRes.products || []);
        }
      } catch (error) {
        console.error("Variant data loading error:", error);
      }
    };

    loadVariantData();
  }, []);

  // Load Existing Product
  useEffect(() => {
    if (!productId) {
      context.openAlertBox("error", "Product ID পাওয়া যায়নি");
      setIsFetching(false);
      return;
    }

    const loadProduct = async () => {
      try {
        setIsFetching(true);

        const res = await fetchDataFromApi(
          `/product/${productId}`
        );

        const product =
          res?.products ||
          res?.product ||
          res?.data?.products ||
          res?.data?.product ||
          res?.data ||
          null;

        if (res?.error === true || !product?._id) {
          context.openAlertBox(
            "error",
            res?.message || "Product পাওয়া যায়নি"
          );
          setIsFetching(false);
          return;
        }

        // Category IDs
        const categoryId = getId(
          product.catId || product.category
        );

        const subCategoryId = getId(product.subCatId);
        const thirdCategoryId = getId(product.thirdsubCatId);

        setProductCat(categoryId);
        setProductsubCat(subCategoryId);
        setProductThirdLavelCat(thirdCategoryId);

        // Main Images
        const mainImages = Array.isArray(product.images)
          ? product.images
          : [];

        setPreviews(mainImages);

        // Banner Images
        const bannerImages = Array.isArray(product.bannerimages)
          ? product.bannerimages
          : [];

        setBannerPreviews(bannerImages);

        // Description
        setHtml(product.description || "");

        // Banner Switch
        setCheckedSwitch(
          Boolean(product.isDisplayOnHomeBanner)
        );

        // Detect Enabled Attributes
        let enabled = Array.isArray(product.enabledVariants)
          ? [...product.enabledVariants]
          : [];

        // Legacy Variant Support
        if (!enabled.length && product.variantType) {
          if (
            ["weight", "size", "ram"].includes(
              product.variantType
            )
          ) {
            enabled = [product.variantType];
          }
        }

        // Detect From Existing Combinations
        if (
          !enabled.length &&
          Array.isArray(product.variants) &&
          product.variants.length
        ) {
          const detected = new Set();

          product.variants.forEach((variant) => {
            (variant.attributes || []).forEach((attribute) => {
              if (ATTRIBUTE_ORDER.includes(attribute.name)) {
                detected.add(attribute.name);
              }
            });
          });

          enabled = ATTRIBUTE_ORDER.filter((name) =>
            detected.has(name)
          );
        }

        enabled = ATTRIBUTE_ORDER.filter((name) =>
          enabled.includes(name)
        );

        // Read Variant Options
        const optionsObject = {
          color: [],
          weight: [],
          size: [],
          ram: [],
        };

        if (Array.isArray(product.variantOptions)) {
          product.variantOptions.forEach((group) => {
            const name = group.name;

            if (!optionsObject[name]) return;

            optionsObject[name] = (group.options || []).map(
              (option) => {
                if (name === "color") {
                  return typeof option === "string"
                    ? {
                        value: option,
                        hex: "",
                      }
                    : {
                        value: option.value || option.name || "",
                        hex: option.hex || "",
                      };
                }

                return typeof option === "string"
                  ? option
                  : option.value || option.name || "";
              }
            );
          });
        }

        // Legacy Colors
        if (
          !optionsObject.color.length &&
          Array.isArray(product.colors)
        ) {
          optionsObject.color = product.colors.map((color) => ({
            value: color.name || color.value || "",
            hex: color.hex || "",
          }));
        }

        // Legacy Weight / Size / RAM
        if (!optionsObject.weight.length) {
          optionsObject.weight = product.productWeight || [];
        }

        if (!optionsObject.size.length) {
          optionsObject.size = product.size || [];
        }

        if (!optionsObject.ram.length) {
          optionsObject.ram = product.productRam || [];
        }

        // Fallback From Existing Variant Attributes
        (product.variants || []).forEach((variant) => {
          (variant.attributes || []).forEach((attribute) => {
            const name = attribute.name;

            if (!optionsObject[name]) return;

            if (name === "color") {
              const exists = optionsObject.color.some(
                (item) => item.value === attribute.value
              );

              if (!exists) {
                optionsObject.color.push({
                  value: attribute.value,
                  hex: attribute.hex || "",
                });
              }
            } else if (
              !optionsObject[name].includes(attribute.value)
            ) {
              optionsObject[name].push(attribute.value);
            }
          });
        });

        // Legacy Variant Values
        if (
          product.variantType &&
          Array.isArray(product.variantPrices) &&
          !optionsObject[product.variantType]?.length
        ) {
          optionsObject[product.variantType] =
            product.variantPrices.map((item) => item.value);
        }

        setEnabledVariants(enabled);
        setSelectedOptions(optionsObject);

        // Existing Combination Rows
        const existingVariants = Array.isArray(product.variants)
          ? product.variants
          : [];

        const loadedRows = existingVariants.map((variant) => {
          const attributes = (variant.attributes || []).map(
            (attribute) => ({
              name: attribute.name,
              value: attribute.value,
              ...(attribute.name === "color"
                ? { hex: attribute.hex || "" }
                : {}),
            })
          );

          return {
            attributes,
            purchasePrice: variant.purchasePrice ?? "",
            price: variant.price ?? "",
            oldPrice: variant.oldPrice ?? "",
            discount: variant.discount ?? "",
            stock: variant.stock ?? "",
            images: Array.isArray(variant.images)
              ? [...variant.images]
              : [],
            isActive: variant.isActive ?? true,
            sku: variant.sku || "",
          };
        });

        setVariantRows(loadedRows);

        // Product Fields
        const loadedFields = {
          ...initialFields,
          ...product,

          name: product.name || "",
          description: product.description || "",
          seoTitle: product.seoTitle || "",
metaDescription: product.metaDescription || "",
seoKeywords: product.seoKeywords || "",
          images: mainImages,
          bannerimages: bannerImages,

          category: categoryId,
          catId: categoryId,
          catName:
            product.catName ||
            product.category?.name ||
            "",

          subCatId: subCategoryId,
          subCat:
            product.subCat ||
            product.subCatId?.name ||
            "",

          thirdsubCatId: thirdCategoryId,
          thirdsubCat:
            product.thirdsubCat ||
            product.thirdsubCatId?.name ||
            "",

          purchasePrice: product.purchasePrice ?? "",
          price: product.price ?? "",
          oldPrice: product.oldPrice ?? "",
          countInStock: product.countInStock ?? "",
          discount: product.discount ?? "",
          rating: product.rating ?? "",
          brand: product.brand || "",
          isFeatured: Boolean(product.isFeatured),
          isFreeDelivery: Boolean(product.isFreeDelivery),

          productRam: product.productRam || [],
          size: product.size || [],
          productWeight: product.productWeight || [],

          isDisplayOnHomeBanner: Boolean(
            product.isDisplayOnHomeBanner
          ),
        };

        setFormFields(loadedFields);
        setIsFetching(false);
      } catch (error) {
        console.error("Product loading error:", error);

        context.openAlertBox(
          "error",
          "Product Load করতে সমস্যা হয়েছে"
        );

        setIsFetching(false);
      }
    };

    loadProduct();
  }, [productId]);

  // Category Data
  const filteredSubCats =
    context?.catData?.find(
      (cat) => cat._id === productCat
    )?.children || [];

  const filteredThirdCats =
    filteredSubCats.find(
      (sub) => sub._id === productsubCat
    )?.children || [];

  // Category Change
  const handleChangeProductCat = (event) => {
    const id = event.target.value;

    const selected = context?.catData?.find(
      (cat) => cat._id === id
    );

    setProductCat(id);
    setProductsubCat("");
    setProductThirdLavelCat("");

    setFormFields((prev) => ({
      ...prev,
      catId: id,
      category: id,
      catName: selected?.name || "",
      subCatId: "",
      subCat: "",
      thirdsubCatId: "",
      thirdsubCat: "",
    }));
  };

  const handleChangeProductsubCat = (event) => {
    const id = event.target.value;

    const selected = filteredSubCats.find(
      (item) => item._id === id
    );

    setProductsubCat(id);
    setProductThirdLavelCat("");

    setFormFields((prev) => ({
      ...prev,
      subCatId: id,
      subCat: selected?.name || "",
      thirdsubCatId: "",
      thirdsubCat: "",
    }));
  };

  const handleChangeProductThirdLavelCat = (event) => {
    const id = event.target.value;

    const selected = filteredThirdCats.find(
      (item) => item._id === id
    );

    setProductThirdLavelCat(id);

    setFormFields((prev) => ({
      ...prev,
      thirdsubCatId: id,
      thirdsubCat: selected?.name || "",
    }));
  };

  // Enable / Disable Attributes
  const handleEnabledVariants = (event) => {
    const values = event.target.value;

    const orderedValues = ATTRIBUTE_ORDER.filter((name) =>
      values.includes(name)
    );

    setEnabledVariants(orderedValues);

    setSelectedOptions((previous) => {
      const updated = { ...previous };

      ATTRIBUTE_ORDER.forEach((name) => {
        if (!orderedValues.includes(name)) {
          updated[name] = [];
        }
      });

      return updated;
    });
  };

  // Option Selection
  const handleOptionSelection = (name, values) => {
    setSelectedOptions((previous) => ({
      ...previous,
      [name]: values,
    }));
  };

  // Add Color
  const addColorOption = () => {
    const name = colorName.trim();

    if (!name) {
      context.openAlertBox("error", "Color Name দিন");
      return;
    }

    const exists = selectedOptions.color.some(
      (item) =>
        item.value.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
      context.openAlertBox(
        "error",
        "এই Color আগে যোগ করা হয়েছে"
      );
      return;
    }

    setSelectedOptions((previous) => ({
      ...previous,
      color: [
        ...previous.color,
        {
          value: name,
          hex: colorHex,
        },
      ],
    }));

    setColorName("");
    setColorHex("#FC8934");
  };

  // Remove Color
  const removeColorOption = (value) => {
    setSelectedOptions((previous) => ({
      ...previous,
      color: previous.color.filter(
        (item) => item.value !== value
      ),
    }));
  };

  // Combination Field Update
  const handleVariantChange = (rowIndex, field, value) => {
    setVariantRows((previous) =>
      previous.map((item, index) =>
        index === rowIndex
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  };

  // Combination Images Upload
  const setVariantImages = (rowIndex, urls) => {
    if (!Array.isArray(urls)) return;

    setVariantRows((previous) =>
      previous.map((item, index) => {
        if (index !== rowIndex) return item;

        const existing = item.images || [];

        const newImages = urls.filter(
          (url) => !existing.includes(url)
        );

        return {
          ...item,
          images: [...existing, ...newImages],
        };
      })
    );
  };

// Track Images Removed From UI


// Remove Combination Image

const removeVariantImage = (
  rowIndex,
  image,
  imageIndex
) => {
  setVariantRows((previous) =>
    previous.map((item, index) =>
      index === rowIndex
        ? {
            ...item,
            images: (item.images || []).filter(
              (_, i) => i !== imageIndex
            ),
          }
        : item
    )
  );
};
  // Rating
  const onChangeRating = (event, value) => {
    setFormFields((prev) => ({
      ...prev,
      rating: value || "",
    }));
  };

  // Featured
  const handleChangeProductFeatured = (event) => {
    setFormFields((prev) => ({
      ...prev,
      isFeatured: event.target.value === "true",
    }));
  };

  // Banner Switch
  const handleChangeSwitch = (event) => {
    const checked = event.target.checked;

    setCheckedSwitch(checked);

    setFormFields((prev) => ({
      ...prev,
      isDisplayOnHomeBanner: checked,
    }));
  };

  // Main Image Upload
  const setPreviewsFun = (previewsArr) => {
    if (!Array.isArray(previewsArr)) return;

    setPreviews((previous) => {
      const updated = [
        ...previous,
        ...previewsArr.filter(
          (url) => !previous.includes(url)
        ),
      ];

      setFormFields((old) => ({
        ...old,
        images: updated,
      }));

      return updated;
    });
  };

  // Banner Image Upload
  const setBannerImagesFun = (previewsArr) => {
    if (!Array.isArray(previewsArr)) return;

    setBannerPreviews((previous) => {
      const updated = [
        ...previous,
        ...previewsArr.filter(
          (url) => !previous.includes(url)
        ),
      ];

      setFormFields((old) => ({
        ...old,
        bannerimages: updated,
      }));

      return updated;
    });
  };

// Remove Main Image
const removeImg = (image, index) => {
  const updated = previews.filter(
    (_, i) => i !== index
  );

  setPreviews(updated);

  setFormFields((previous) => ({
    ...previous,
    images: updated,
  }));
};

// Remove Banner Image
const removeBannerImg = (image, index) => {
  const updated = bannerpreviews.filter(
    (_, i) => i !== index
  );

  setBannerPreviews(updated);

  setFormFields((previous) => ({
    ...previous,
    bannerimages: updated,
  }));
};

  // Discount Calculation
  const calculateDiscount = (oldPrice, price) => {
    const oldValue = Number(oldPrice);
    const sellingValue = Number(price);

    if (
      !Number.isFinite(oldValue) ||
      !Number.isFinite(sellingValue) ||
      oldValue <= 0 ||
      sellingValue >= oldValue
    ) {
      return 0;
    }

    return Math.round(
      ((oldValue - sellingValue) / oldValue) * 100
    );
  };

  // Variant Options Payload
  const getVariantOptionsPayload = () => {
    return enabledVariants.map((name) => ({
      name,
      options: (selectedOptions[name] || []).map((option) =>
        name === "color"
          ? {
              value: option.value,
              hex: option.hex || "",
            }
          : option
      ),
    }));
  };

  // Update Product

const handleSubmit = async (e) => {
  e.preventDefault();

  if (!productId) {
    context.openAlertBox("error", "Product ID পাওয়া যায়নি");
    return;
  }

  if (isLoading || isFetching) return;

  const requiredFields = [
    ["name", "Product Name দিন"],
    ["description", "Description দিন"],
    ["catId", "Category নির্বাচন করুন"],
    ["brand", "Brand Name দিন"],
    ["rating", "Rating নির্বাচন করুন"],
  ];

  for (const [field, message] of requiredFields) {
    if (
      formFields[field] === "" ||
      formFields[field] === null ||
      formFields[field] === undefined
    ) {
      context.openAlertBox("error", message);
      return;
    }
  }

  if (!previews.length) {
    context.openAlertBox("error", "Main Product Image Upload করুন");
    return;
  }

  // Variant Validation
  if (enabledVariants.length && !combinations.length) {
    context.openAlertBox(
      "error",
      "প্রতিটি নির্বাচিত Variant-এর Option নির্বাচন করুন"
    );
    return;
  }

  if (enabledVariants.length) {
    if (variantRows.length !== combinations.length) {
      context.openAlertBox(
        "error",
        "Variant Combination তৈরি হয়নি। আবার Option নির্বাচন করুন।"
      );
      return;
    }

    const incomplete = variantRows.some(
      (item) =>
        item.purchasePrice === "" ||
        item.price === "" ||
        item.oldPrice === "" ||
        item.stock === ""
    );

    if (incomplete) {
      context.openAlertBox(
        "error",
        "প্রতিটি Combination-এর Purchase Price, Selling Price, Old Price ও Stock দিন"
      );
      return;
    }

    const missingImage = variantRows.some(
      (item) => !item.images || item.images.length === 0
    );

    if (missingImage) {
      context.openAlertBox(
        "error",
        "প্রতিটি Variant Combination-এর কমপক্ষে একটি Image Upload করুন"
      );
      return;
    }
  } else {
    const normalRequired = [
      ["purchasePrice", "Purchase Price দিন"],
      ["price", "Selling Price দিন"],
      ["oldPrice", "Old Price দিন"],
      ["countInStock", "Stock Quantity দিন"],
    ];

    for (const [field, message] of normalRequired) {
      if (
        formFields[field] === "" ||
        formFields[field] === null ||
        formFields[field] === undefined
      ) {
        context.openAlertBox("error", message);
        return;
      }
    }
  }

  // Normal Product Pricing
  const normalPrice = {
    purchasePrice: Number(formFields.purchasePrice),
    price: Number(formFields.price),
    oldPrice: Number(formFields.oldPrice),
    stock: Number(formFields.countInStock),

    discount:
      formFields.discount !== ""
        ? Number(formFields.discount)
        : calculateDiscount(
            formFields.oldPrice,
            formFields.price
          ),
  };

  // Variant Payload
  const variants = enabledVariants.length
    ? variantRows.map((item) => {
        const purchasePrice = Number(item.purchasePrice);
        const price = Number(item.price);
        const oldPrice = Number(item.oldPrice);
        const stock = Number(item.stock);

        return {
          attributes: item.attributes.map((attribute) => ({
            name: attribute.name,
            value: attribute.value,

            ...(attribute.name === "color"
              ? { hex: attribute.hex || "" }
              : {}),
          })),

          purchasePrice,
          price,
          oldPrice,

          discount:
            item.discount !== ""
              ? Number(item.discount)
              : calculateDiscount(oldPrice, price),

          stock,
          images: [...(item.images || [])],
          isActive: item.isActive ?? true,

          ...(item.sku ? { sku: item.sku } : {}),
        };
      })
    : [];

  // Number Validation
  const pricingList = enabledVariants.length
    ? variants
    : [normalPrice];

  const invalidPrice = pricingList.some((item) => {
    const stockValue = item.stock ?? item.countInStock;

    return (
      !Number.isFinite(item.purchasePrice) ||
      !Number.isFinite(item.price) ||
      !Number.isFinite(item.oldPrice) ||
      !Number.isFinite(item.discount) ||
      !Number.isFinite(stockValue) ||
      item.purchasePrice < 0 ||
      item.price <= 0 ||
      item.oldPrice < 0 ||
      item.discount < 0 ||
      item.discount > 100 ||
      stockValue < 0
    );
  });

  if (invalidPrice) {
    context.openAlertBox(
      "error",
      "Price, Discount ও Stock সঠিকভাবে দিন"
    );
    return;
  }

  // Duplicate Combination Check
  if (enabledVariants.length) {
    const combinationKeys = variants.map((item) =>
      getCombinationKey(item.attributes)
    );

    if (
      new Set(combinationKeys).size !== combinationKeys.length
    ) {
      context.openAlertBox(
        "error",
        "Duplicate Variant Combination পাওয়া গেছে"
      );
      return;
    }
  }

  // Default Price
  const firstVariant = variants[0];

  const defaultPricing = enabledVariants.length
    ? {
        purchasePrice: firstVariant.purchasePrice,
        price: firstVariant.price,
        oldPrice: firstVariant.oldPrice,
        discount: firstVariant.discount,
        countInStock: firstVariant.stock,
      }
    : {
        purchasePrice: normalPrice.purchasePrice,
        price: normalPrice.price,
        oldPrice: normalPrice.oldPrice,
        discount: normalPrice.discount,
        countInStock: normalPrice.stock,
      };

  // Legacy Compatibility
  const selectedWeight = enabledVariants.includes("weight")
    ? selectedOptions.weight
    : [];

  const selectedSize = enabledVariants.includes("size")
    ? selectedOptions.size
    : [];

  const selectedRam = enabledVariants.includes("ram")
    ? selectedOptions.ram
    : [];

  const legacyVariantType =
    enabledVariants.length === 1 &&
    ["weight", "size", "ram"].includes(enabledVariants[0])
      ? enabledVariants[0]
      : "";

  const legacySelectedValues = legacyVariantType
    ? selectedOptions[legacyVariantType]
    : [];

  const variantPrices = legacySelectedValues.map((value) => {
    const matching = variants.find((item) =>
      item.attributes.some(
        (attribute) =>
          attribute.name === legacyVariantType &&
          attribute.value === value
      )
    );

    return {
      value,
      price: matching?.price ?? 0,
    };
  });

  // Final Update Payload
  const productPayload = {
    ...formFields,

    images: [...previews],
    bannerimages: [...bannerpreviews],

    ...defaultPricing,

    enabledVariants: [...enabledVariants],
    variantOptions: getVariantOptionsPayload(),
    variants,

    variantType: legacyVariantType,
    variantPrices,

    productRam: selectedRam,
    size: selectedSize,
    productWeight: selectedWeight,

    colors: (selectedOptions.color || []).map((item) => ({
      name: item.value,
      hex: item.hex || "",
    })),
  };
try {
  setIsLoading(true);

  console.log("UPDATE PRODUCT PAYLOAD:", productPayload);

  // প্রথমে MongoDB-তে Product Update
  const response = await editData(
    `/product/updateProduct/${productId}`,
    productPayload
  );

  const res = response?.data || response;

  console.log("UPDATED PRODUCT:", response);

  if (res?.success === true || res?.error === false) {
    context.openAlertBox(
      "success",
      res?.message || "Product Updated Successfully"
    );

    // Backend নিজেই পুরোনো অব্যবহৃত Image Cloudinary থেকে Delete করবে

    context.setIsOpenFullScreenPanel({
      open: false,
    });

    navigate("/products");
  } else {
    context.openAlertBox(
      "error",
      res?.message || "Product Update Failed"
    );
  }
} catch (error) {
  console.error("Product Update Error:", error);

  context.openAlertBox(
    "error",
    error?.response?.data?.message ||
      error?.message ||
      "Product Update করতে সমস্যা হয়েছে"
  );
} finally {
  setIsLoading(false);
}

}; // handleSubmit function শেষ

return (
  <section className="min-h-screen bg-slate-50 p-3 sm:p-5 lg:p-7">
      <form
        onSubmit={handleSubmit}
        className="max-w-[1500px] mx-auto"
      >
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">
            Edit Product
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            আপনার Product-এর তথ্য পরিবর্তন করুন
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 space-y-5">
            {/* Basic Information */}
            <Paper
              elevation={0}
              className="!rounded-xl !border !border-slate-200 !p-4 sm:!p-6"
            >
              <SectionHeading
                icon={FaBoxOpen}
                title="Basic Information"
                subtitle="প্রোডাক্টের নাম এবং বিস্তারিত তথ্য"
              />

              <label className={labelClass}>
                Product Name *
              </label>

              <input
                name="name"
                value={formFields.name}
                onChange={onChangeInput}
                className={fieldClass}
                placeholder="Enter product name"
              />

              <div className="mt-5">
                <label className={labelClass}>
                  Description *
                </label>

                <Editor
                  value={html}
                  onChange={onchangeDescription}
                  containerProps={{
                    style: {
                      minHeight: "200px",
                      background: "#fff",
                    },
                  }}
                />
              </div>
            </Paper>

{/* SEO SETTINGS */}
<Paper
  elevation={0}
  className="!rounded-xl !border !border-blue-200 !p-4 sm:!p-6"
>
  <SectionHeading
    icon={FaTag}
    title="SEO Settings"
    subtitle="Google Search-এর জন্য Product SEO তথ্য"
  />

  <div className="space-y-5">

    {/* SEO Title */}
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className={labelClass}>
          SEO Title
        </label>

        <span
          className={`text-xs ${
            (formFields.seoTitle || "").length >= 60
              ? "text-orange-600"
              : "text-slate-400"
          }`}
        >
          {(formFields.seoTitle || "").length}/60
        </span>
      </div>

      <input
        name="seoTitle"
        value={formFields.seoTitle || ""}
        onChange={onChangeInput}
        maxLength={60}
        className={fieldClass}
        placeholder="যেমন: খাঁটি হলুদ গুঁড়া ৫০০ গ্রাম | InaBazar"
      />

      <p className="text-xs text-slate-500 mt-1">
        Product-এর জন্য সংক্ষিপ্ত ও প্রাসঙ্গিক SEO Title লিখুন।
      </p>
    </div>

    {/* Meta Description */}
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className={labelClass}>
          Meta Description
        </label>

        <span
          className={`text-xs ${
            (formFields.metaDescription || "").length >= 160
              ? "text-orange-600"
              : "text-slate-400"
          }`}
        >
          {(formFields.metaDescription || "").length}/160
        </span>
      </div>

      <textarea
        name="metaDescription"
        value={formFields.metaDescription || ""}
        onChange={onChangeInput}
        maxLength={160}
        rows={4}
        className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100 bg-white resize-y"
        placeholder="পণ্যের সংক্ষিপ্ত ও আকর্ষণীয় বিবরণ লিখুন..."
      />

      <p className="text-xs text-slate-500 mt-1">
        Google Search-এর জন্য পণ্যের গুরুত্বপূর্ণ তথ্য সংক্ষেপে লিখুন।
      </p>
    </div>

    {/* SEO Keywords */}
    <div>
      <label className={labelClass}>
        SEO Keywords
      </label>

      <textarea
        name="seoKeywords"
        value={formFields.seoKeywords || ""}
        onChange={onChangeInput}
        rows={3}
        className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100 bg-white resize-y"
        placeholder="Turmeric Powder 500g, Holuder Gura, Pure Turmeric Powder Bangladesh"
      />

      <p className="text-xs text-slate-500 mt-1">
        একাধিক Keyword কমা (,) দিয়ে আলাদা করুন।
        অপ্রাসঙ্গিক Keyword ব্যবহার করবেন না।
      </p>
    </div>

  </div>
</Paper>


            {/* Category */}
            <Paper
              elevation={0}
              className="!rounded-xl !border !border-slate-200 !p-4 sm:!p-6"
            >
              <SectionHeading
                icon={FaTag}
                title="Product Category"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>
                    Category *
                  </label>

                  <Select
                    fullWidth
                    size="small"
                    displayEmpty
                    value={productCat}
                    onChange={handleChangeProductCat}
                  >
                    <MenuItem value="" disabled>
                      Select Category
                    </MenuItem>

                    {context?.catData?.map((cat) => (
                      <MenuItem
                        key={cat._id}
                        value={cat._id}
                      >
                        {cat.name}
                      </MenuItem>
                    ))}
                  </Select>
                </div>

                <div>
                  <label className={labelClass}>
                    Sub Category
                  </label>

                  <Select
                    fullWidth
                    size="small"
                    displayEmpty
                    value={productsubCat}
                    onChange={handleChangeProductsubCat}
                  >
                    <MenuItem value="">
                      Select Sub Category
                    </MenuItem>

                    {filteredSubCats.map((sub) => (
                      <MenuItem
                        key={sub._id}
                        value={sub._id}
                      >
                        {sub.name}
                      </MenuItem>
                    ))}
                  </Select>
                </div>

                <div>
                  <label className={labelClass}>
                    Third Category
                  </label>

                  <Select
                    fullWidth
                    size="small"
                    displayEmpty
                    value={productThirdLavelCat}
                    onChange={handleChangeProductThirdLavelCat}
                  >
                    <MenuItem value="">
                      Select Third Category
                    </MenuItem>

                    {filteredThirdCats.map((item) => (
                      <MenuItem
                        key={item._id}
                        value={item._id}
                      >
                        {item.name}
                      </MenuItem>
                    ))}
                  </Select>
                </div>
              </div>
            </Paper>

            {/* Product Information */}
            <Paper
              elevation={0}
              className="!rounded-xl !border !border-slate-200 !p-4 sm:!p-6"
            >
              <SectionHeading
                icon={FaTag}
                title="Product Information"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>
                    Brand Name *
                  </label>

                  <input
                    name="brand"
                    value={formFields.brand}
                    onChange={onChangeInput}
                    className={fieldClass}
                    placeholder="Enter brand"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Featured Product
                  </label>

                  <Select
                    fullWidth
                    size="small"
                    value={String(formFields.isFeatured)}
                    onChange={handleChangeProductFeatured}
                  >
                    <MenuItem value="false">No</MenuItem>
                    <MenuItem value="true">Yes</MenuItem>
                  </Select>
                </div>

<div className="flex items-center justify-between border border-orange-200 bg-orange-50 rounded-xl p-4">
  <div>
    <h4 className="text-sm font-bold text-slate-800">
      Free Delivery
    </h4>

    <p className="text-xs text-slate-500 mt-1">
      এই Product কিনলে Free Delivery সুবিধা থাকবে
    </p>
  </div>

  <Switch
    checked={Boolean(formFields.isFreeDelivery)}
    onChange={(event) =>
      setFormFields((prev) => ({
        ...prev,
        isFreeDelivery: event.target.checked,
      }))
    }
    sx={{
      "& .MuiSwitch-switchBase.Mui-checked": {
        color: "#FC8934",
      },
      "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
        backgroundColor: "#FC8934",
      },
    }}
  />
</div>

                <div>
                  <label className={labelClass}>
                    Rating *
                  </label>

                  <Rating
                    value={Number(formFields.rating) || 0}
                    precision={0.5}
                    onChange={onChangeRating}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    YouTube Video Link
                  </label>

                  <input
                    name="youtubeVideo"
                    value={formFields.youtubeVideo}
                    onChange={onChangeInput}
                    className={fieldClass}
                    placeholder="YouTube URL"
                  />
                </div>
              </div>
            </Paper>

            {/* Variant Selection */}
            <Paper
              elevation={0}
              className="!rounded-xl !border !border-orange-200 !p-4 sm:!p-6"
            >
              <SectionHeading
                icon={FaBoxOpen}
                title="Product Variants"
                subtitle="প্রয়োজন অনুযায়ী এক বা একাধিক Variant নির্বাচন করুন"
              />

              <label className={labelClass}>
                Select Variant Attributes
              </label>

              <Select
                fullWidth
                multiple
                size="small"
                value={enabledVariants}
                onChange={handleEnabledVariants}
                renderValue={(selected) => (
                  <div className="flex flex-wrap gap-1">
                    {selected.map((name) => (
                      <Chip
                        key={name}
                        label={ATTRIBUTE_LABELS[name]}
                        color="warning"
                        size="small"
                      />
                    ))}
                  </div>
                )}
              >
                {ATTRIBUTE_ORDER.map((name) => (
                  <MenuItem key={name} value={name}>
                    {ATTRIBUTE_LABELS[name]}
                  </MenuItem>
                ))}
              </Select>

              <p className="text-xs text-slate-500 mt-2">
                কোনো Variant প্রয়োজন না হলে কিছু নির্বাচন করবেন না।
              </p>

              {/* Color Options */}
              {enabledVariants.includes("color") && (
                <div className="mt-5 p-4 bg-orange-50 rounded-xl">
                  <h4 className="font-bold text-sm mb-3">
                    Color Options
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_100px_auto] gap-3 items-end">
                    <div>
                      <label className={labelClass}>
                        Color Name
                      </label>

                      <input
                        value={colorName}
                        onChange={(e) =>
                          setColorName(e.target.value)
                        }
                        placeholder="Black, Red, Blue"
                        className={fieldClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Color Code
                      </label>

                      <div className="h-[42px] border rounded-lg flex items-center justify-center bg-white">
                        <input
                          type="color"
                          value={colorHex}
                          onChange={(e) =>
                            setColorHex(e.target.value)
                          }
                          className="w-10 h-8 cursor-pointer"
                        />
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="contained"
                      onClick={addColorOption}
                      startIcon={<FaPlus />}
                      sx={{
                        height: 42,
                        backgroundColor: "#FC8934",
                        textTransform: "none",
                      }}
                    >
                      Add Color
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-3">
                    {selectedOptions.color.map((item) => (
                      <Chip
                        key={item.value}
                        label={item.value}
                        avatar={
                          <span
                            className="w-4 h-4 rounded-full border"
                            style={{
                              backgroundColor: item.hex,
                            }}
                          />
                        }
                        onDelete={() =>
                          removeColorOption(item.value)
                        }
                        color="warning"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Other Attribute Options */}
              {enabledVariants
                .filter((name) => name !== "color")
                .map((name) => {
                  const options =
                    variantOptionsData[name] || [];

                  return (
                    <div key={name} className="mt-5">
                      <label className={labelClass}>
                        Select {ATTRIBUTE_LABELS[name]} Options
                      </label>

                      <Select
                        fullWidth
                        multiple
                        size="small"
                        value={selectedOptions[name]}
                        onChange={(event) =>
                          handleOptionSelection(
                            name,
                            event.target.value
                          )
                        }
                        renderValue={(selected) => (
                          <div className="flex flex-wrap gap-1">
                            {selected.map((value) => (
                              <Chip
                                key={value}
                                label={value}
                                size="small"
                                color="warning"
                              />
                            ))}
                          </div>
                        )}
                      >
                        {options.map((value) => (
                          <MenuItem
                            key={value}
                            value={value}
                          >
                            {value}
                          </MenuItem>
                        ))}
                      </Select>

                      {!options.length && (
                        <p className="text-xs text-red-500 mt-2">
                          Variant Management থেকে আগে{" "}
                          {ATTRIBUTE_LABELS[name]} Option যোগ করুন।
                        </p>
                      )}
                    </div>
                  );
                })}
            </Paper>

            {/* Normal Product Pricing */}
            {!enabledVariants.length && (
              <Paper
                elevation={0}
                className="!rounded-xl !border !border-slate-200 !p-4 sm:!p-6"
              >
                <SectionHeading
                  icon={FaTag}
                  title="Product Pricing & Inventory"
                  subtitle="সাধারণ Product-এর মূল্য ও Stock"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    ["purchasePrice", "Purchase Price"],
                    ["price", "Selling Price"],
                    ["oldPrice", "Old Price"],
                    ["countInStock", "Stock Quantity"],
                    ["discount", "Discount (%)"],
                  ].map(([name, label]) => (
                    <div key={name}>
                      <label className={labelClass}>
                        {label}
                      </label>

                      <input
                        type="number"
                        min="0"
                        name={name}
                        value={formFields[name]}
                        onChange={onChangeInput}
                        className={fieldClass}
                        placeholder="0"
                      />
                    </div>
                  ))}
                </div>
              </Paper>
            )}

            {/* Combination Pricing */}
            {enabledVariants.length > 0 && (
              <Paper
                elevation={0}
                className="!rounded-xl !border !border-orange-200 !p-4 sm:!p-6"
              >
                <SectionHeading
                  icon={FaTag}
                  title="Combination Pricing & Inventory"
                  subtitle="প্রতিটি Combination-এর আলাদা মূল্য, Stock ও Image"
                />

                <div className="flex flex-wrap gap-2 mb-4">
                  {enabledVariants.map((name) => (
                    <Chip
                      key={name}
                      label={ATTRIBUTE_LABELS[name]}
                      color="warning"
                    />
                  ))}

                  <Chip
                    label={`${combinations.length} Combinations`}
                    color="success"
                  />
                </div>

                {!combinations.length && (
                  <p className="text-sm text-orange-600">
                    Combination তৈরি করতে উপরের Attribute Option নির্বাচন করুন।
                  </p>
                )}

                <div className="space-y-5">
                  {variantRows.map((item, rowIndex) => {
                    const title = item.attributes
                      .map((attribute) => attribute.value)
                      .join(" / ");

                    return (
                      <div
                        key={getCombinationKey(item.attributes)}
                        className="border border-orange-200 rounded-xl overflow-hidden"
                      >
                        <div className="bg-orange-50 p-3">
                          <h4 className="font-bold text-orange-700">
                            {title}
                          </h4>
                        </div>

                        <div className="p-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {[
                              ["purchasePrice", "Purchase Price"],
                              ["price", "Selling Price"],
                              ["oldPrice", "Old Price"],
                              ["discount", "Discount (%)"],
                              ["stock", "Stock Quantity"],
                            ].map(([field, label]) => (
                              <div key={field}>
                                <label className={labelClass}>
                                  {label}
                                  {field !== "discount" && " *"}
                                </label>

                                <input
                                  type="number"
                                  min="0"
                                  max={
                                    field === "discount"
                                      ? "100"
                                      : undefined
                                  }
                                  value={item[field]}
                                  onChange={(e) =>
                                    handleVariantChange(
                                      rowIndex,
                                      field,
                                      e.target.value
                                    )
                                  }
                                  className={fieldClass}
                                  placeholder="0"
                                />
                              </div>
                            ))}
                          </div>

                          {item.oldPrice !== "" &&
                            item.price !== "" &&
                            Number(item.oldPrice) >
                              Number(item.price) && (
                              <p className="text-xs text-green-700 mt-3">
                                Calculated Discount:{" "}
                                {calculateDiscount(
                                  item.oldPrice,
                                  item.price
                                )}
                                %
                              </p>
                            )}

                          <Divider className="!my-4" />

                          <h5 className="font-semibold text-sm mb-3">
                            Combination Images
                          </h5>

                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {(item.images || []).map(
                              (image, imageIndex) => (
                                <div
                                  key={`${image}-${imageIndex}`}
                                  className="relative h-[110px] rounded-lg overflow-hidden border"
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeVariantImage(
                                        rowIndex,
                                        image,
                                        imageIndex
                                      )
                                    }
                                    className="absolute top-1 right-1 z-10 w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center"
                                  >
                                    <IoMdClose />
                                  </button>

                                  <LazyLoadImage
                                    src={image}
                                    alt={title}
                                    effect="blur"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              )
                            )}

                            <div className="min-h-[110px]">
                              <UploadBox
                                multiple={true}
                                name="images"
                                url="/product/uploadimages"
                                setPreviewsFun={(urls) =>
                                  setVariantImages(
                                    rowIndex,
                                    urls
                                  )
                                }
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Paper>
            )}
          </div>

          {/* RIGHT SIDE */}
          <div className="space-y-5">
            {/* Main Images */}
            <Paper
              elevation={0}
              className="!rounded-xl !border !border-slate-200 !p-4"
            >
              <SectionHeading
                icon={FaCloudUploadAlt}
                title="Main Product Images"
                subtitle="Product-এর প্রধান ছবি"
              />

              <div className="grid grid-cols-2 gap-3">
                {previews.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="relative h-[120px] rounded-lg overflow-hidden border"
                  >
                    <button
                      type="button"
                      onClick={() => removeImg(image, index)}
                      className="absolute top-1 right-1 z-10 w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center"
                    >
                      <IoMdClose />
                    </button>

                    <LazyLoadImage
                      src={image}
                      alt="Product"
                      effect="blur"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}

                <UploadBox
                  multiple={true}
                  name="images"
                  url="/product/uploadimages"
                  setPreviewsFun={setPreviewsFun}
                />
              </div>
            </Paper>

            {/* Home Banner */}
            <Paper
              elevation={0}
              className="!rounded-xl !border !border-slate-200 !p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-slate-800">
                    Home Banner
                  </h3>

                  <p className="text-xs text-slate-500">
                    Homepage-এ দেখানোর জন্য
                  </p>
                </div>

                <Switch
                  checked={checkedSwitch}
                  onChange={handleChangeSwitch}
                />
              </div>

              <Divider />

              <div className="grid grid-cols-2 gap-3 mt-4">
                {bannerpreviews.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="relative h-[100px] rounded-lg overflow-hidden border"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        removeBannerImg(image, index)
                      }
                      className="absolute top-1 right-1 z-10 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center"
                    >
                      <IoMdClose />
                    </button>

                    <LazyLoadImage
                      src={image}
                      alt="Banner"
                      effect="blur"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}

                <UploadBox
                  multiple={true}
                  name="bannerimages"
                  url="/product/uploadBannerimages"
                  setPreviewsFun={setBannerImagesFun}
                />
              </div>

              <div className="mt-5">
                <label className={labelClass}>
                  Banner Title
                </label>

                <input
                  name="bannerTitlename"
                  value={formFields.bannerTitlename}
                  onChange={onChangeInput}
                  className={fieldClass}
                  placeholder="Enter banner title"
                />
              </div>
            </Paper>

            {/* Product Summary */}
            <Paper
              elevation={0}
              className="!rounded-xl !border !border-slate-200 !p-4"
            >
              <h3 className="font-bold text-slate-800 mb-4">
                Product Summary
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    Main Images
                  </span>
                  <b>{previews.length}</b>
                </div>

                <Divider />

                <div className="flex justify-between">
                  <span className="text-slate-500">
                    Enabled Attributes
                  </span>
                  <b>{enabledVariants.length}</b>
                </div>

                <Divider />

                <div className="flex justify-between">
                  <span className="text-slate-500">
                    Selected Options
                  </span>
                  <b>
                    {enabledVariants.reduce(
                      (total, name) =>
                        total +
                        (selectedOptions[name]?.length || 0),
                      0
                    )}
                  </b>
                </div>

                <Divider />

                <div className="flex justify-between">
                  <span className="text-slate-500">
                    Total Combinations
                  </span>
                  <b>{combinations.length}</b>
                </div>

                <Divider />

                <div className="flex justify-between">
                  <span className="text-slate-500">
                    Banner
                  </span>

                  <b>
                    {checkedSwitch ? "Enabled" : "Disabled"}
                  </b>
                </div>
              </div>
            </Paper>
          </div>
        </div>

        {/* Update Button */}
        <div className="sticky bottom-0 z-20 bg-white border border-slate-200 rounded-xl shadow-lg p-4 mt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-slate-500">
            Update করার আগে সব তথ্য যাচাই করে নিন।
          </p>

          <Button
            type="submit"
            disabled={isLoading || isFetching}
            variant="contained"
            startIcon={
              !isLoading && <FaCloudUploadAlt />
            }
            sx={{
              width: {
                xs: "100%",
                sm: "220px",
              },
              height: 45,
              borderRadius: "9px",
              backgroundColor: "#FC8934",
              fontWeight: 700,
              textTransform: "none",
              "&:hover": {
                backgroundColor: "#e97725",
              },
            }}
          >
            {isLoading ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              "Update Product"
            )}
          </Button>
        </div>
      </form>
    </section>
  );
};

export default EditProduct;