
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

  const [isLoading, setIsLoading] = useState(true);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [relatedproductData, setRelatedproductData] = useState([]);
 const [selectedVariantImage, setSelectedVariantImage] = useState("");

  const { id } = useParams();
  const reviewSec = useRef();

  useEffect(() => {
    fetchDataFromApi(`/auth/getReviews?productId=${id}`)
      .then((res) => {
        setReviewsCount(
          res?.error === false ? res?.reviews?.length || 0 : 0
        );
      })
      .catch((error) => {
        console.log("Reviews Error:", error);
      });
  }, [id]);

  useEffect(() => {
    let isMounted = true;

    const getProductDetails = async () => {
      window.scrollTo(0, 0);

      setIsLoading(true);
      setProductData(null);
      setRelatedproductData([]);
 
      setActiveTab(0);

      try {
        const res = await fetchDataFromApi(`/product/${id}`);

        if (!isMounted) return;

        if (res?.error === false && res?.products) {
          const product = res.products;

          setProductData(product);
     

          if (product?.subCatId) {
            const res2 = await fetchDataFromApi(
              `/product/getAllProductBySubCatId/${product.subCatId}`
            );

            if (!isMounted) return;

            if (res2?.error === false) {
              const filteredData = (res2?.products || []).filter(
                (item) => String(item?._id) !== String(product?._id)
              );

              setRelatedproductData(filteredData);
            }
          }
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

  const gotoreviews = () => {
    if (!reviewSec.current) return;

    window.scrollTo({
      top: reviewSec.current.offsetTop - 170,
      behavior: "smooth",
    });

    setActiveTab(1);
  };

  return (
    <>
      <div className="py-4 sm:py-5 bg-gray-50">
        <div className="container">
          <Breadcrumbs aria-label="breadcrumb">
            <Link
              to="/"
              className="text-[13px] text-gray-500 hover:text-[#FC8934]"
            >
              Home
            </Link>

            <span className="text-[13px] text-gray-800 font-medium">
              {productData?.name || "Product Details"}
            </span>
          </Breadcrumbs>
        </div>
      </div>

      <section className="bg-white py-5 sm:py-8">
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[350px]">
            <CircularProgress sx={{ color: "#FC8934" }} />
          </div>
        ) : !productData ? (
          <div className="container py-16 text-center">
            <h2 className="text-xl font-bold text-gray-700">
              Product Not Found
            </h2>

            <Link to="/" className="text-[#FC8934] mt-3 inline-block">
              Back to Home
            </Link>
          </div>
        ) : (
          <>
            <div className="container flex flex-col lg:flex-row gap-6 lg:gap-10 items-start !mb-10">

              {/* PRODUCT IMAGES */}
              <div className="w-full lg:w-[42%] lg:sticky lg:top-24">
                <div className="bg-white border border-gray-100 rounded-2xl p-3 sm:p-5 shadow-sm">
<ProductZoom
  key={productData?._id}
  images={allGalleryImages}
  selectedImage={selectedVariantImage}
/>
                </div>
              </div>

              {/* PRODUCT DETAILS */}
              <div className="w-full lg:w-[58%] lg:pl-3">
          <ProductDetailsComponant
  item={productData}
  reviewsCount={reviewsCount}
  gotoreviews={gotoreviews}
  onVariantImageChange={setSelectedVariantImage}
/>
              </div>
            </div>

            {/* DESCRIPTION AND REVIEWS */}
            <div className="container !mt-8">

              <div className="flex items-center gap-7 border-b border-gray-200 !mb-5">
                <button
                  type="button"
                  onClick={() => setActiveTab(0)}
                  className={`pb-3 text-[14px] sm:text-[16px] font-bold transition ${
                    activeTab === 0
                      ? "text-[#FC8934] border-b-2 border-[#FC8934]"
                      : "text-gray-500"
                  }`}
                >
                  Description
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab(1)}
                  ref={reviewSec}
                  className={`pb-3 text-[14px] sm:text-[16px] font-bold transition ${
                    activeTab === 1
                      ? "text-[#FC8934] border-b-2 border-[#FC8934]"
                      : "text-gray-500"
                  }`}
                >
                  Reviews ({reviewsCount})
                </button>
              </div>

              {activeTab === 0 && (
                <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4 sm:p-7">
                  <div
                    className="product-description text-[14px] sm:text-[15px] leading-7 text-gray-600"
                    dangerouslySetInnerHTML={{
                      __html: productData?.description || "",
                    }}
                  />
                </div>
              )}

              {activeTab === 1 && (
                <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4 sm:p-7 w-full lg:w-[85%]">
                  <Reviews
                    productId={productData?._id}
                    setReviewsCount={setReviewsCount}
                  />
                </div>
              )}
            </div>

            {/* RELATED PRODUCTS */}
            {relatedproductData?.length > 0 && (
              <div className="container !mt-12 sm:!mt-16">

                <div className="flex items-end justify-between gap-3 !mb-5">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#FC8934]">
                      Recommended For You
                    </span>

                    <h2 className="text-[21px] sm:text-[25px] font-extrabold text-gray-900 !mt-1">
                      Related Products
                    </h2>

                    <p className="text-[12px] sm:text-[13px] text-gray-500 !mt-1">
                      একই ক্যাটাগরির আরও পছন্দের পণ্য দেখুন।
                    </p>
                  </div>

                  <span className="hidden sm:block text-[12px] text-gray-400">
                    {relatedproductData.length} Products
                  </span>
                </div>

                <div className="bg-gray-50 rounded-2xl p-2 sm:p-4">
                  <ProductsSlider data={relatedproductData} />
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
};

export default ProductDetails;
