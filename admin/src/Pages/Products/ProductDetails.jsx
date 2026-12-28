
import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import InnerImageZoom from "react-inner-image-zoom";
import "react-inner-image-zoom/lib/styles.min.css";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation } from "swiper/modules";
import { fetchDataFromApi } from "../../utils/api";
import {
  MdBrandingWatermark,
  MdCategory,
  MdInventory2,
  MdOutlineDescription,
  MdArrowBack,
  MdRateReview,
  MdOutlineStar,
  MdOutlineCalendarToday,
} from "react-icons/md";
import Rating from "@mui/material/Rating";
import { Button, CircularProgress } from "@mui/material";

const ProductDetails = () => {
  const [product, setProduct] = useState(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [reviewsData, setReviewsData] = useState([]);
  const [loading, setLoading] = useState(true);

  const zoomSliderBig = useRef(null);
  const zoomSliderSml = useRef(null);

  const navigate = useNavigate();
  const { id } = useParams();

  const goto = (index) => {
    setSlideIndex(index);
    zoomSliderBig.current?.swiper?.slideTo(index);
    zoomSliderSml.current?.swiper?.slideTo(index);
  };

  // Fetch Reviews
  const getReviews = async () => {
    try {
      const res = await fetchDataFromApi(
        `/auth/getReviews?productId=${id}`
      );

      if (res?.error === false) {
        setReviewsData(res?.reviews || []);
      } else {
        setReviewsData([]);
      }
    } catch (error) {
      console.error("Reviews Error:", error);
      setReviewsData([]);
    }
  };

  // Fetch Product
  useEffect(() => {
    const getProduct = async () => {
      setLoading(true);
      setProduct(null);

      try {
        const res = await fetchDataFromApi(`/product/${id}`);

        if (res?.error === false) {
          setProduct(res?.products);
        } else {
          setProduct(null);
        }
      } catch (error) {
        console.error("Product Error:", error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      getProduct();
      getReviews();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="w-full min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <CircularProgress />
        <p className="text-sm text-gray-500">Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-4 bg-white rounded-xl">
        <MdInventory2 className="text-5xl text-gray-300" />
        <h2 className="text-lg font-semibold text-gray-700">
          No Product Found
        </h2>
        <Button
          variant="contained"
          onClick={() => navigate("/products")}
        >
          Back to Products
        </Button>
      </div>
    );
  }

  const images = product?.images || [];

  return (
    <div className="w-full pb-8">

      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-800">
            Product Details
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            View complete product information and customer feedback.
          </p>
        </div>

        <Button
          variant="outlined"
          startIcon={<MdArrowBack />}
          onClick={() => navigate("/products")}
          sx={{
            textTransform: "none",
            borderRadius: "9px",
            fontWeight: 600,
          }}
        >
          Back to Products
        </Button>
      </div>

      {/* MAIN PRODUCT CARD */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 p-4 md:p-7">

          {/* LEFT: PRODUCT GALLERY */}
          <div className="w-full">

            <div className="relative bg-[#f8f9fb] rounded-xl border border-gray-100 overflow-hidden">

              {images.length > 0 ? (
                <Swiper
                  ref={zoomSliderBig}
                  slidesPerView={1}
                  onSlideChange={(swiper) => setSlideIndex(swiper.activeIndex)}
                  className="w-full"
                >
                  {images.map((item, index) => (
                    <SwiperSlide key={index}>
                      <div className="h-[300px] sm:h-[380px] lg:h-[440px] flex items-center justify-center p-4">
                        <InnerImageZoom
                          zoomType="hover"
                          zoomScale={1}
                          src={item}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              ) : (
                <div className="h-[300px] sm:h-[380px] flex flex-col items-center justify-center text-gray-400">
                  <MdInventory2 className="text-6xl mb-2" />
                  <span className="text-sm">No product image available</span>
                </div>
              )}

              {images.length > 0 && (
                <div className="absolute top-3 left-3 z-10 bg-white/90 backdrop-blur-sm text-gray-600 text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm">
                  {slideIndex + 1} / {images.length}
                </div>
              )}
            </div>

            {/* THUMBNAILS */}
            {images.length > 1 && (
              <div className="mt-4">
                <Swiper
                  ref={zoomSliderSml}
                  slidesPerView={4}
                  spaceBetween={10}
                  navigation={true}
                  modules={[Navigation]}
                  breakpoints={{
                    480: { slidesPerView: 5 },
                    768: { slidesPerView: 5 },
                  }}
                  className="productDetailsThumbs"
                >
                  {images.map((item, index) => (
                    <SwiperSlide key={index}>
                      <button
                        type="button"
                        onClick={() => goto(index)}
                        className={`w-full h-[75px] md:h-[90px] rounded-lg overflow-hidden border-2 transition-all bg-gray-50 ${
                          slideIndex === index
                            ? "border-orange-500 shadow-sm"
                            : "border-gray-100 hover:border-gray-300"
                        }`}
                      >
                        <img
                          src={item}
                          alt={`Product ${index + 1}`}
                          className="w-full h-full object-contain p-1"
                        />
                      </button>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            )}
          </div>

          {/* RIGHT: PRODUCT INFORMATION */}
          <div className="flex flex-col">

            <div className="border-b border-gray-100 pb-5">
              <span className="inline-flex items-center gap-1.5 bg-orange-50 text-orange-600 text-xs font-semibold px-3 py-1.5 rounded-full mb-3">
                <MdInventory2 />
                Product Information
              </span>

              <h1 className="text-xl md:text-2xl font-bold text-gray-800 leading-snug">
                {product?.name || "Unnamed Product"}
              </h1>
            </div>

            {/* PRICE */}
            <div className="py-5 border-b border-gray-100">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                Product Price
              </p>

              <div className="flex items-center flex-wrap gap-3">
                <span className="text-3xl font-bold text-orange-600">
                  ৳ {product?.price ?? 0}
                </span>

                {product?.oldPrice != null &&
                  Number(product.oldPrice) > Number(product.price) && (
                    <span className="text-base text-gray-400 line-through">
                      ৳ {product.oldPrice}
                    </span>
                  )}

                {product?.oldPrice != null &&
                  Number(product.oldPrice) > Number(product.price) &&
                  Number(product.oldPrice) > 0 && (
                    <span className="bg-green-50 text-green-600 text-xs font-bold px-2.5 py-1 rounded-full">
                      {Math.round(
                        ((Number(product.oldPrice) - Number(product.price)) /
                          Number(product.oldPrice)) *
                          100
                      )}
                      % OFF
                    </span>
                  )}
              </div>
            </div>

            {/* DETAILS */}
            <div className="py-4 space-y-4">

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 shrink-0 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                  <MdBrandingWatermark className="text-xl" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400 font-medium">Brand</p>
                  <p className="text-sm font-semibold text-gray-700">
                    {product?.brand || "Not specified"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 shrink-0 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
                  <MdCategory className="text-xl" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400 font-medium">Category</p>
                  <p className="text-sm font-semibold text-gray-700">
                    {product?.catName || "Not specified"}
                  </p>
                </div>
              </div>

              {product?.productRam?.length > 0 && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 shrink-0 rounded-lg bg-green-50 flex items-center justify-center text-green-600">
                    <MdInventory2 className="text-xl" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-400 font-medium">RAM / Options</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {product.productRam.map((ram, index) => (
                        <span
                          key={index}
                          className="text-xs font-semibold text-gray-600 bg-gray-100 px-2.5 py-1 rounded-md"
                        >
                          {ram}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* PRODUCT SUMMARY */}
            <div className="mt-auto bg-orange-50/70 border border-orange-100 rounded-xl p-4">
              <div className="flex items-center gap-2 text-orange-700 mb-1">
                <MdOutlineDescription className="text-lg" />
                <span className="text-sm font-bold">Product Overview</span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Complete product information, pricing, category and available
                options are shown here.
              </p>
            </div>

          </div>
        </div>

        {/* PRODUCT DESCRIPTION */}
        <div className="border-t border-gray-100 p-4 md:p-7">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
              <MdOutlineDescription className="text-xl" />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-bold text-gray-800">
                Product Description
              </h2>
              <p className="text-xs text-gray-400">
                Detailed information about this product
              </p>
            </div>
          </div>

          <div
            className="product-description text-sm text-gray-600 leading-7 overflow-hidden"
            dangerouslySetInnerHTML={{
              __html: product?.description || "<p>No description available.</p>",
            }}
          />
        </div>
      </div>

      {/* CUSTOMER REVIEWS */}
      <div className="mt-7 bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

        <div className="flex flex-wrap items-center justify-between gap-3 p-4 md:p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <MdRateReview className="text-xl" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Customer Reviews
              </h2>
              <p className="text-xs text-gray-400">
                Customer feedback for this product
              </p>
            </div>
          </div>

          <span className="bg-gray-100 text-gray-600 text-xs font-semibold px-3 py-1.5 rounded-full">
            {reviewsData.length} Reviews
          </span>
        </div>

        <div className="p-4 md:p-6">

          {reviewsData.length > 0 ? (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {reviewsData.map((review, index) => (
                <div
                  key={review?._id || index}
                  className="flex items-start gap-3 md:gap-4 p-3 md:p-4 rounded-xl border border-gray-100 hover:border-orange-100 hover:bg-orange-50/30 transition-all"
                >
                  {/* AVATAR */}
                  <img
                    src={review?.image || "/user.png"}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/user.png";
                    }}
                    alt={review?.userName || "Customer"}
                    className="w-11 h-11 md:w-14 md:h-14 rounded-full object-cover border border-gray-200 shrink-0"
                  />

                  {/* REVIEW INFO */}
                  <div className="flex-1 min-w-0">

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-gray-800">
                        {review?.userName || "Anonymous Customer"}
                      </h4>

                      <Rating
                        value={Number(review?.rating) || 0}
                        readOnly
                        size="small"
                        precision={0.5}
                      />
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-gray-400 mt-1">
                      <MdOutlineCalendarToday />
                      {review?.createdAt
                        ? new Date(review.createdAt).toLocaleDateString("en-GB")
                        : "Date unavailable"}
                    </div>

                    <p className="text-sm text-gray-600 leading-6 mt-3 break-words">
                      {review?.review || "No review text provided."}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-3">
                <MdOutlineStar className="text-3xl text-gray-300" />
              </div>
              <h3 className="text-sm font-bold text-gray-700">
                No Reviews Yet
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                Customer reviews will appear here.
              </p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default ProductDetails;
