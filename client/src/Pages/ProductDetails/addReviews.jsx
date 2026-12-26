
import React, { useState, useEffect, useContext, useCallback } from "react";
import Rating from "@mui/material/Rating";
import { Button } from "@mui/material";
import TextField from "@mui/material/TextField";
import {
  MdRateReview,
  MdVerified,
  MdSend,
  MdStar,
  MdChatBubbleOutline,
} from "react-icons/md";

import { MyContext } from "../../App";
import { fetchDataFromApi, postData } from "../../utils/api";

export const Reviews = (props) => {
  const context = useContext(MyContext);

  const [reviews, setReviews] = useState({
    image: "",
    userName: "",
    review: "",
    rating: 1,
    userId: "",
    productId: "",
  });

  const [reviewsData, setReviewsData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // User and product information
  useEffect(() => {
    setReviews((prev) => ({
      ...prev,
      image: context?.userData?.avatar || "",
      userName: context?.userData?.name || "",
      userId: context?.userData?._id || "",
      productId: props?.productId || "",
    }));
  }, [context?.userData, props?.productId]);

  // Get Reviews
  const getReviews = useCallback(() => {
    if (!props?.productId) return;

    setFetching(true);

    fetchDataFromApi(
      `/auth/getReviews?productId=${props.productId}`
    ).then((res) => {
      if (res?.error === false) {
        const data = res?.reviews || [];

        setReviewsData(data);
        props.setReviewsCount?.(data.length);
      }
    }).catch((error) => {
      console.error("Review Fetch Error:", error);
    }).finally(() => {
      setFetching(false);
    });
  }, [props?.productId, props?.setReviewsCount]);

  useEffect(() => {
    getReviews();
  }, [getReviews]);

  // Input Change
  const onChangeInput = (e) => {
    setReviews((prev) => ({
      ...prev,
      review: e.target.value,
    }));
  };

  // Submit Review
  const addReview = async (e) => {
    e.preventDefault();

    if (!context?.userData?._id) {
      context.openAlertBox("error", "Please login to submit a review.");
      return;
    }

    if (!reviews.review.trim()) {
      context.openAlertBox("error", "Please write your review.");
      return;
    }

    setLoading(true);

    try {
      const res = await postData("/auth/addReviews", reviews);

      if (res?.error === false) {
        context.openAlertBox("success", res?.message);

        setReviews((prev) => ({
          ...prev,
          review: "",
          rating: 1,
        }));

        getReviews();
      } else {
        context.openAlertBox("error", res?.message || "Something went wrong.");
      }
    } catch (error) {
      context.openAlertBox("error", "Review submit failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Format Date
  const formatDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <section className="w-full mt-8 sm:mt-10">

      {/* MAIN HEADING */}
      <div className="flex items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center">
              <MdRateReview className="text-[#FC8934] text-xl" />
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              Customer Reviews
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-gray-500 mt-2">
            আমাদের কাস্টমারদের অভিজ্ঞতা ও মতামত
          </p>
        </div>

        <div className="shrink-0 px-3 py-2 rounded-xl bg-orange-50 text-[#FC8934] text-xs sm:text-sm font-bold">
          {reviewsData.length} Reviews
        </div>
      </div>

      {/* REVIEWS LIST */}
      <div className="space-y-3">

        {fetching && (
          <div className="py-10 text-center text-sm text-gray-400">
            Loading reviews...
          </div>
        )}

        {!fetching && reviewsData.length === 0 && (
          <div className="border border-dashed border-orange-200 rounded-2xl bg-orange-50/40 py-10 px-4 text-center !mb-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-white flex items-center justify-center shadow-sm">
              <MdChatBubbleOutline className="text-[#FC8934] text-3xl" />
            </div>

            <h3 className="text-base font-bold text-gray-800 mt-4">
              No Reviews Yet
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              এই প্রোডাক্টটি সম্পর্কে আপনার অভিজ্ঞতা সবার সাথে শেয়ার করুন।
            </p>
          </div>
        )}

        {!fetching && reviewsData.map((review, index) => (
          <div
            key={review?._id || index}
            className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow duration-300"
          >
            <div className="flex items-start gap-3 sm:gap-4">

              {/* USER AVATAR */}
              <div className="w-11 h-11 sm:w-14 sm:h-14 shrink-0 rounded-full overflow-hidden bg-orange-50 border-2 border-orange-100">
                <img
                  src={review?.image || "/user.png"}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/user.png";
                  }}
                  alt={review?.userName || "Customer"}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* REVIEW INFO */}
              <div className="flex-1 min-w-0">

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="text-sm sm:text-base font-bold text-gray-900">
                        {review?.userName || "Customer"}
                      </h4>

                      <MdVerified className="text-[#FC8934] text-base" />
                    </div>

                    <p className="text-[11px] sm:text-xs text-gray-400 mt-1">
                      {formatDate(review?.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-orange-50">
                    <MdStar className="text-[#FC8934] text-sm" />
                    <span className="text-xs font-bold text-gray-800">
                      {review?.rating || 0}/5
                    </span>
                  </div>
                </div>

                <div className="mt-2">
                  <Rating
                    value={Number(review?.rating) || 0}
                    size="small"
                    readOnly
                    precision={0.5}
                  />
                </div>

                <p className="text-sm text-gray-600 leading-6 mt-2 break-words">
                  {review?.review}
                </p>

              </div>
            </div>
          </div>
        ))}

      </div>

      {/* ADD REVIEW FORM */}
      <div className="mt-7 sm:mt-9 bg-gradient-to-br from-[#fffaf6] to-white border border-orange-100 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm">

        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl bg-[#FC8934] flex items-center justify-center shadow-md shadow-orange-200">
            <MdRateReview className="text-white text-2xl" />
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900">
              Write a Review
            </h3>

            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              আপনার মূল্যবান মতামত আমাদের জানান
            </p>
          </div>
        </div>

        <form onSubmit={addReview} className="space-y-5">

          {/* RATING */}
          <div className="bg-white border border-orange-100 rounded-xl p-4 !mb-4">
            <p className="text-sm font-semibold text-gray-700 !mb-2">
              আপনার Rating দিন
            </p>

            <div className="flex items-center gap-3">
              <Rating
                name="product-rating"
                value={reviews.rating}
                onChange={(event, newValue) => {
                  setReviews((prev) => ({
                    ...prev,
                    rating: newValue || 1,
                  }));
                }}
                size="large"
                precision={1}
              />

              <span className="text-sm font-bold text-[#FC8934]">
                {reviews.rating}/5
              </span>
            </div>
          </div>

          {/* REVIEW INPUT */}
          <TextField
            fullWidth
            label="Write Your Review"
            placeholder="এই প্রোডাক্টটি সম্পর্কে আপনার অভিজ্ঞতা লিখুন..."
            multiline
            minRows={4}
            maxRows={7}
            name="review"
            value={reviews.review}
            onChange={onChangeInput}
            variant="outlined"
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "12px",
                backgroundColor: "#fff",
                fontSize: "14px",
                "&:hover fieldset": {
                  borderColor: "#FC8934",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "#FC8934",
                },
              },
              "& .MuiInputLabel-root.Mui-focused": {
                color: "#FC8934",
              },
            }}
          />

          {/* SUBMIT BUTTON */}
          <Button
          className="!mt-3"
            type="submit"
            disabled={loading}
            fullWidth
            variant="contained"
            disableElevation
            startIcon={<MdSend />}
            sx={{
              backgroundColor: "#FC8934",
              color: "#fff",
              borderRadius: "12px",
              padding: "12px 20px",
              fontWeight: 700,
              fontSize: "14px",
              textTransform: "none",
              "&:hover": {
                backgroundColor: "#e87520",
              },
              "&.Mui-disabled": {
                backgroundColor: "#f5b98e",
                color: "#fff",
              },
            }}
          >
            {loading ? "Submitting Review..." : "Submit Your Review"}
          </Button>

          <p className="text-[11px] text-gray-400 text-center">
            আপনার মতামত আমাদের সার্ভিস আরও উন্নত করতে সাহায্য করবে।
          </p>

        </form>
      </div>

    </section>
  );
};
