
import React, { useEffect, useState, useRef, useMemo } from "react";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import { Link, useParams } from "react-router-dom";
import ProductZoom from "../../Components/ProductZoom";
import ProductsSlider from "../../Components/ProductsSlider";
import ProductDetailsComponant from "../../Components/ProductDetailsComponant";
import { fetchDataFromApi } from "../../utils/api";
import CircularProgress from "@mui/material/CircularProgress";
import { Reviews } from "./addReviews";

const ProductDetails = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [productData, setProductData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [relatedproductData, setRelatedproductData] = useState([]);
  const [selectedVariantImage, setSelectedVariantImage] = useState("");

  const { id } = useParams();
  const reviewSec = useRef();

  // PRODUCT GALLERY
  const allGalleryImages = useMemo(() => {
    const productImages = productData?.images || [];

    const variantImages = (productData?.variants || []).flatMap(
      (variant) => variant?.images || []
    );

    return [
      ...new Set(
        [...productImages, ...variantImages].filter(
          (image) => typeof image === "string" && image.trim()
        )
      ),
    ];
  }, [productData]);

  // CATEGORY NAME
  const categoryName = useMemo(() => {
    const category = productData?.category;

    if (typeof category === "string") return category;

    return (
      category?.name ||
      category?.catName ||
      category?.categoryName ||
      productData?.catName ||
      productData?.categoryName ||
      ""
    );
  }, [productData]);

  // FETCH REVIEWS
  useEffect(() => {
    let isMounted = true;

    fetchDataFromApi(`/auth/getReviews?productId=${id}`)
      .then((res) => {
        if (!isMounted) return;

        setReviewsCount(
          res?.error === false ? res?.reviews?.length || 0 : 0
        );
      })
      .catch((error) => {
        console.log("Reviews Error:", error);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  // FETCH PRODUCT + RELATED PRODUCTS
  useEffect(() => {
    let isMounted = true;

    const getProductDetails = async () => {
      window.scrollTo({ top: 0, behavior: "instant" });

      setIsLoading(true);
      setProductData(null);
      setRelatedproductData([]);
      setSelectedVariantImage("");
      setActiveTab(0);

      try {
        // GET CURRENT PRODUCT
        const res = await fetchDataFromApi(`/product/${id}`);

        if (!isMounted) return;

        if (res?.error !== false || !res?.products) {
          setProductData(null);
          return;
        }

        const product = res.products;
        setProductData(product);

        const currentProductId = String(product?._id || "");
        let relatedProducts = [];

        // 1. FIRST TRY SAME SUBCATEGORY
        if (product?.subCatId) {
          try {
            const subRes = await fetchDataFromApi(
              `/product/getAllProductBySubCatId/${product.subCatId}`
            );

            if (!isMounted) return;

            if (
              subRes?.error === false &&
              Array.isArray(subRes?.products)
            ) {
              relatedProducts = subRes.products.filter(
                (item) =>
                  String(item?._id) !== currentProductId
              );
            }
          } catch (error) {
            console.log("Subcategory Related Products Error:", error);
          }
        }

        // 2. IF NO OTHER PRODUCT, TRY SAME MAIN CATEGORY
        if (relatedProducts.length === 0 && product?.catId) {
          try {
            const catRes = await fetchDataFromApi(
              `/product/getAllProductByCatId/${product.catId}`
            );

            if (!isMounted) return;

            if (
              catRes?.error === false &&
              Array.isArray(catRes?.products)
            ) {
              relatedProducts = catRes.products.filter(
                (item) =>
                  String(item?._id) !== currentProductId
              );
            }
          } catch (error) {
            console.log("Category Related Products Error:", error);
          }
        }

        // 3. SAVE RELATED PRODUCTS
        if (isMounted) {
          setRelatedproductData(relatedProducts);
        }

      } catch (error) {
        console.log("Product Details Error:", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    getProductDetails();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // GO TO REVIEWS
  const gotoreviews = () => {
    if (!reviewSec.current) return;

    window.scrollTo({
      top:
        reviewSec.current.getBoundingClientRect().top +
        window.scrollY -
        120,
      behavior: "smooth",
    });

    setActiveTab(1);
  };

  return (
    <main className="min-h-screen bg-[#f8f8f8]">

      {/* BREADCRUMB */}
      <div className="bg-white border-b border-gray-100">
        <div className="container py-3">
          <Breadcrumbs
            aria-label="breadcrumb"
            separator="›"
            className="!text-[12px]"
          >
            <Link
              to="/"
              className="text-gray-500 hover:text-[#FC8934] transition"
            >
              Home
            </Link>

            {categoryName && (
              <span className="text-gray-500">
                {categoryName}
              </span>
            )}

            <span className="text-gray-800 font-semibold line-clamp-1">
              {productData?.name || "Product Details"}
            </span>
          </Breadcrumbs>
        </div>
      </div>

      <section className="py-4 sm:py-7">
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[350px]">
            <CircularProgress sx={{ color: "#FC8934" }} />
          </div>
        ) : !productData ? (
          <div className="container py-16 text-center bg-white rounded-2xl">
            <h2 className="text-xl font-bold text-gray-700">
              Product Not Found
            </h2>

            <Link
              to="/"
              className="inline-block mt-4 text-[#FC8934] font-semibold"
            >
              Back to Home
            </Link>
          </div>
        ) : (
          <>
            {/* PRODUCT SECTION */}
            <div className="container">
         <div className="grid grid-cols-1 min-w-0 w-full lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-4 sm:gap-6 lg:gap-8 items-start">
                {/* PRODUCT IMAGES */}
                <div className="w-full lg:sticky lg:top-24">
                  <div className="bg-white border border-gray-100 rounded-xl sm:rounded-2xl p-2 sm:p-5 shadow-sm">
                    <ProductZoom
                      key={productData?._id}
                      images={allGalleryImages}
                      selectedImage={selectedVariantImage}
                    />
                  </div>
                </div>

                {/* PRODUCT DETAILS */}
<div className="w-full min-w-0 max-w-full overflow-hidden bg-white border border-gray-100 rounded-xl sm:rounded-2xl p-3 sm:p-5 lg:p-6 shadow-sm !mb-4">

                  {categoryName && (
                    <div className="mb-3">
                      <span className="inline-flex items-center gap-2 bg-orange-50 text-[#e97822] border border-orange-100 px-3 py-1.5 rounded-full text-[11px] font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FC8934]" />
                        {categoryName}
                      </span>
                    </div>
                  )}

                  <ProductDetailsComponant
                    item={productData}
                    relatedProducts={relatedproductData}
                    reviewsCount={reviewsCount}
                    gotoreviews={gotoreviews}
                    onVariantImageChange={setSelectedVariantImage}
                  />
                </div>
              </div>
            </div>

            {/* DESCRIPTION AND REVIEWS */}
            <div className="container mt-6 sm:mt-10 !mb-4">
              <div className="bg-white border border-gray-100 rounded-xl sm:rounded-2xl shadow-sm overflow-hidden">

                {/* TABS */}
                <div className="flex items-center border-b border-gray-100 px-3 sm:px-6">
                  <button
                    type="button"
                    onClick={() => setActiveTab(0)}
                    className={`relative py-4 px-3 sm:px-5 text-[13px] sm:text-[15px] font-bold transition ${
                      activeTab === 0
                        ? "text-[#FC8934]"
                        : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    Description

                    {activeTab === 0 && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FC8934] rounded-full" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab(1)}
                    ref={reviewSec}
                    className={`relative py-4 px-3 sm:px-5 text-[13px] sm:text-[15px] font-bold transition ${
                      activeTab === 1
                        ? "text-[#FC8934]"
                        : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    Reviews ({reviewsCount})

                    {activeTab === 1 && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FC8934] rounded-full" />
                    )}
                  </button>
                </div>

                {/* DESCRIPTION */}
                {activeTab === 0 && (
                  <div className="p-4 sm:p-7 lg:p-8">
                    {productData?.description ? (
                      <div
                        className="product-description text-[13px] sm:text-[15px] leading-7 sm:leading-8 text-gray-600 break-words"
                        dangerouslySetInnerHTML={{
                          __html: productData.description,
                        }}
                      />
                    ) : (
                      <p className="text-sm text-gray-400">
                        এই পণ্যের বিস্তারিত Description পাওয়া যায়নি।
                      </p>
                    )}
                  </div>
                )}

                {/* REVIEWS */}
                {activeTab === 1 && (
                  <div className="p-4 sm:p-7 lg:p-8">
                    <Reviews
                      productId={productData?._id}
                      setReviewsCount={setReviewsCount}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* RELATED PRODUCTS */}
            {relatedproductData.length > 0 && (
              <div className="container mt-7 sm:mt-12">

                <div className="flex items-end justify-between gap-3 mb-4 sm:mb-6">
                  <div>
                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#FC8934]">
                      Recommended For You
                    </span>

                    <h2 className="text-[19px] sm:text-[25px] font-extrabold text-gray-900 mt-1">
                      Related Products
                    </h2>

                    <p className="text-[11px] sm:text-[13px] text-gray-500 mt-1">
                      {categoryName
                        ? `${categoryName} ক্যাটাগরির আরও পছন্দের পণ্য দেখুন।`
                        : "আপনার পছন্দের আরও পণ্য দেখুন।"}
                    </p>
                  </div>

                  <span className="text-[11px] sm:text-[12px] text-gray-400 whitespace-nowrap">
                    {relatedproductData.length} Products
                  </span>
                </div>

                <div className="bg-white border border-gray-100 rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-sm">
                  <ProductsSlider data={relatedproductData} />
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
};

export default ProductDetails;
