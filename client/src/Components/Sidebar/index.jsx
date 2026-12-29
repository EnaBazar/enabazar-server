
import React, { useContext, useEffect, useState } from "react";
import "../Sidebar/style.css";

import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Rating from "@mui/material/Rating";

import { Collapse } from "react-collapse";
import { FaAngleDown, FaAngleUp } from "react-icons/fa6";
import { IoCloseCircleOutline } from "react-icons/io5";
import { MdFilterAlt, MdRefresh } from "react-icons/md";

import RangeSlider from "react-range-slider-input";
import "react-range-slider-input/dist/style.css";

import { MyContext } from "../../App";
import { useLocation } from "react-router-dom";
import { postData } from "../../utils/api";

const Sidebar = (props) => {
  const context = useContext(MyContext);
  const location = useLocation();

  // Filter sections
  const [isOpenCategoryFilter, setIsOpenCategoryFilter] = useState(true);
  const [isOpenPriceFilter, setIsOpenPriceFilter] = useState(true);
  const [isOpenRatingFilter, setIsOpenRatingFilter] = useState(true);

  // Selected filters
  const [filters, setFilters] = useState({
    catId: [],
    subCatId: [],
    thirdsubCatId: [],
    minPrice: 100,
    maxPrice: 60000,
    rating: "",
    page: 1,
    limit: 25,
  });

  // Price range
  const [price, setPrice] = useState([100, 60000]);

  // URL category handling
  useEffect(() => {
    const params = new URLSearchParams(location.search);

    const categoryId = params.get("catId");
    const subCategoryId = params.get("subCatId");
    const thirdCategoryId = params.get("thirdsubCatId");

    context?.setSearchData([]);

    setFilters((prev) => ({
      ...prev,
      catId: categoryId ? [categoryId] : [],
      subCatId: subCategoryId ? [subCategoryId] : [],
      thirdsubCatId: thirdCategoryId ? [thirdCategoryId] : [],
      rating: "",
      page: 1,
    }));

    if (props.setPage) {
      props.setPage(1);
    }
  }, [location.search]);

  // Category checkbox
  const handleCheckboxChange = (field, value) => {
    context?.setSearchData([]);

    setFilters((prev) => {
      const currentValues = prev[field] || [];

      const updatedValues = currentValues.includes(value)
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value];

      return {
        ...prev,
        [field]: updatedValues,
        ...(field === "catId"
          ? {
              subCatId: [],
              thirdsubCatId: [],
            }
          : {}),
        page: 1,
      };
    });

    if (props.setPage) {
      props.setPage(1);
    }
  };

  // Price slider update with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) => ({
        ...prev,
        minPrice: price[0],
        maxPrice: price[1],
        page: 1,
      }));

      if (props.setPage) {
        props.setPage(1);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [price]);

  // Rating filter
  const handleRatingChange = (rating) => {
    context?.setSearchData([]);

    setFilters((prev) => ({
      ...prev,
      rating: prev.rating === rating ? "" : rating,
      page: 1,
    }));

    if (props.setPage) {
      props.setPage(1);
    }
  };

  // Fetch filtered products
  useEffect(() => {
    let isMounted = true;

    const fetchFilteredProducts = async () => {
      props.setIsLoading?.(true);

      try {
        const currentPage = props.page || filters.page || 1;

        // Existing search results
        if (context?.searchData?.products?.length > 0) {
          if (!isMounted) return;

          props.setProductsData?.(context.searchData);
          props.setTotalPage?.(context.searchData.totalPages || 1);
          props.setIsLoading?.(false);

          window.scrollTo({
            top: 0,
            behavior: "smooth",
          });

          return;
        }

        const payload = {
          ...filters,
          page: currentPage,
        };

        const res = await postData("/product/filters", payload);

        if (!isMounted) return;

        props.setProductsData?.(res);
        props.setTotalPage?.(res?.totalPages || 1);

        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      } catch (error) {
        console.error("Product filter error:", error);
      } finally {
        if (isMounted) {
          props.setIsLoading?.(false);
        }
      }
    };

    fetchFilteredProducts();

    return () => {
      isMounted = false;
    };
  }, [filters, props.page, context?.searchData]);

  // Clear all filters
  const clearAllFilters = () => {
    context?.setSearchData([]);

    setPrice([100, 60000]);

    setFilters({
      catId: [],
      subCatId: [],
      thirdsubCatId: [],
      minPrice: 100,
      maxPrice: 60000,
      rating: "",
      page: 1,
      limit: 25,
    });

    if (props.setPage) {
      props.setPage(1);
    }
  };

  const selectedCount =
    filters.catId.length +
    filters.subCatId.length +
    filters.thirdsubCatId.length +
    (filters.rating ? 1 : 0);

  return (
    <aside className="sidebar w-full rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:p-5">

      {/* Header */}
      <div className="mb-5 flex items-center justify-between border-b border-gray-100 pb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#FC8934]">
            <MdFilterAlt className="text-2xl" />
          </div>

          <div>
            <h3 className="text-base font-bold text-gray-900 !mb-3">
              Filters
            </h3>
            <p className="text-xs text-gray-400">
              Find your perfect product
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={clearAllFilters}
          className="flex items-center gap-1 text-xs font-semibold text-[#FC8934] transition hover:text-orange-700"
        >
          <MdRefresh className="text-base" />
          Clear All
        </button>
      </div>

      {/* Category Filter */}
      <div className="mb-5 border-b border-gray-100 pb-5">

        <button
          type="button"
          onClick={() =>
            setIsOpenCategoryFilter(!isOpenCategoryFilter)
          }
          className="flex w-full items-center justify-between"
        >
          <span className="text-sm font-bold text-gray-800 !mb-3">
            Categories
            {filters.catId.length > 0 && (
              <span className="ml-2 rounded-full bg-orange-50 px-2 py-0.5 text-xs text-[#FC8934]">
                {filters.catId.length}
              </span>
            )}
          </span>

          {isOpenCategoryFilter ? (
            <FaAngleUp className="text-gray-500" />
          ) : (
            <FaAngleDown className="text-gray-500" />
          )}
        </button>

        <Collapse isOpened={isOpenCategoryFilter}>
          <div className="mt-4 max-h-[280px] overflow-y-auto pr-2 sidebarCategoryList">
            {context?.catData?.length > 0 ? (
              context.catData.map((item) => (
                <FormControlLabel
                  key={item?._id}
                  control={
                    <Checkbox
                      size="small"
                      checked={filters.catId.includes(item?._id)}
                      onChange={() =>
                        handleCheckboxChange("catId", item?._id)
                      }
                      sx={{
                        color: "#d1d5db",
                        "&.Mui-checked": {
                          color: "#FC8934",
                        },
                      }}
                    />
                  }
                  label={
                    <span className="text-[13px] text-gray-600 transition hover:text-[#FC8934]">
                      {item?.name}
                    </span>
                  }
                  className="!m-0 !flex !w-full"
                />
              ))
            ) : (
              <p className="py-3 text-xs text-gray-400">
                No categories available.
              </p>
            )}
          </div>
        </Collapse>
      </div>

      {/* Price Filter */}
      <div className="mb-5 border-b border-gray-100 pb-5">

        <button
          type="button"
          onClick={() => setIsOpenPriceFilter(!isOpenPriceFilter)}
          className="flex w-full items-center justify-between"
        >
          <span className="text-sm font-bold text-gray-800 !mb-3">
            Price Range
          </span>

          {isOpenPriceFilter ? (
            <FaAngleUp className="text-gray-500" />
          ) : (
            <FaAngleDown className="text-gray-500" />
          )}
        </button>

        <Collapse isOpened={isOpenPriceFilter}>
          <div className="mt-6 px-1">

            <RangeSlider
              value={price}
              onInput={setPrice}
              min={100}
              max={60000}
              step={100}
              className="sidebarPriceSlider !mb-3"
            />

            <div className="mt-5 flex items-center justify-between gap-2">

              <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                <span className="mb-1 block text-[10px] text-gray-400">
                  Minimum
                </span>
                <strong className="text-xs text-gray-800">
                  ৳ {price[0].toLocaleString("en-BD")}
                </strong>
              </div>

              <span className="text-gray-300">—</span>

              <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-right">
                <span className="mb-1 block text-[10px] text-gray-400">
                  Maximum
                </span>
                <strong className="text-xs text-gray-800">
                  ৳ {price[1].toLocaleString("en-BD")}
                </strong>
              </div>

            </div>
          </div>
        </Collapse>
      </div>

      {/* Rating Filter */}
      <div className="mb-2">

        <button
          type="button"
          onClick={() => setIsOpenRatingFilter(!isOpenRatingFilter)}
          className="flex w-full items-center justify-between"
        >
          <span className="text-sm font-bold text-gray-800">
            Customer Rating
          </span>

          {isOpenRatingFilter ? (
            <FaAngleUp className="text-gray-500" />
          ) : (
            <FaAngleDown className="text-gray-500" />
          )}
        </button>

        <Collapse isOpened={isOpenRatingFilter}>
          <div className="mt-4 flex flex-col gap-2">

            {[5, 4, 3, 2, 1].map((rating) => (
              <button
                key={rating}
                type="button"
                onClick={() => handleRatingChange(rating)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-left transition ${
                  filters.rating === rating
                    ? "bg-orange-50 ring-1 ring-orange-200"
                    : "hover:bg-gray-50"
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                    filters.rating === rating
                      ? "border-[#FC8934]"
                      : "border-gray-300"
                  }`}
                >
                  {filters.rating === rating && (
                    <span className="h-2 w-2 rounded-full bg-[#FC8934]" />
                  )}
                </span>

                <Rating
                  value={rating}
                  size="small"
                  readOnly
                  sx={{
                    color: "#FC8934",
                    fontSize: "18px",
                  }}
                />

                <span className="text-xs text-gray-500">
                  {rating === 5 ? "& Up" : ""}
                </span>
              </button>
            ))}

          </div>
        </Collapse>
      </div>

      {/* Selected Filter Info */}
      {selectedCount > 0 && (
        <div className="mt-5 flex items-center justify-between rounded-lg bg-orange-50 px-3 py-2">
          <span className="text-xs font-medium text-orange-700">
            {selectedCount} filter(s) selected
          </span>

          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-bold text-[#FC8934]"
          >
            Reset
          </button>
        </div>
      )}

      {/* Custom Styles */}
      <style>{`
        .sidebarPriceSlider {
          height: 5px !important;
          background: #f3f4f6 !important;
          border-radius: 20px !important;
        }

        .sidebarPriceSlider .range-slider__range {
          background: #FC8934 !important;
        }

        .sidebarPriceSlider .range-slider__thumb {
          width: 16px !important;
          height: 16px !important;
          background: #FC8934 !important;
          border: 3px solid #fff !important;
          box-shadow: 0 1px 6px rgba(0,0,0,0.18);
        }

        .sidebarCategoryList::-webkit-scrollbar {
          width: 4px;
        }

        .sidebarCategoryList::-webkit-scrollbar-thumb {
          background: #e5e7eb;
          border-radius: 10px;
        }
      `}</style>

    </aside>
  );
};

export default Sidebar;
