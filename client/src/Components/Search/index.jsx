
import React, { useState, useContext, useRef, useEffect } from "react";
import "../Search/style.css";
import { Button } from "@mui/material";
import { IoSearch } from "react-icons/io5";
import { MyContext } from "../../App";
import { fetchDataFromApi } from "../../utils/api";
import { useNavigate } from "react-router-dom";

const Search = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [openList, setOpenList] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const context = useContext(MyContext);
  const navigate = useNavigate();

  const timerRef = useRef(null);
  const requestIdRef = useRef(0);
  const searchRef = useRef(null);

  // Clear search when mobile search panel closes
  useEffect(() => {
    if (!context?.isOpenSearchPanel) {
      setSearchQuery("");
      setSuggestions([]);
      setOpenList(false);
      setHasSearched(false);
      setIsLoading(false);

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      requestIdRef.current += 1;
    }
  }, [context?.isOpenSearchPanel]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setOpenList(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Search input
  const onChangeInput = (e) => {
    const value = e.target.value;

    setSearchQuery(value);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    const requestId = ++requestIdRef.current;

    if (!value.trim()) {
      setSuggestions([]);
      setOpenList(false);
      setIsLoading(false);
      setHasSearched(false);
      return;
    }

    setOpenList(true);
    setIsLoading(true);
    setHasSearched(false);

    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetchDataFromApi(
          `/product/search/get?q=${encodeURIComponent(value.trim())}&page=1&limit=5`
        );

        if (requestId !== requestIdRef.current) return;

        const products = res?.products || [];

        setSuggestions(products);
        setHasSearched(true);
      } catch (err) {
        if (requestId !== requestIdRef.current) return;

        console.error("Search error:", err);
        setSuggestions([]);
        setHasSearched(true);
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    }, 350);
  };

  // Select product
  const handleSelect = (item) => {
    if (!item?.name) return;

    setSearchQuery("");
    setSuggestions([]);
    setOpenList(false);
    setHasSearched(false);

    context?.setIsOpenSearchPanel?.(false);

    navigate(`/search/${encodeURIComponent(item.name)}`);
  };

  // Search button
  const handleSearch = () => {
    if (!searchQuery.trim()) return;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    requestIdRef.current += 1;

    setOpenList(false);
    setSuggestions([]);
    setIsLoading(false);

    context?.setIsOpenSearchPanel?.(false);

    navigate(`/search/${encodeURIComponent(searchQuery.trim())}`);
  };

  // Product image
  const getProductImage = (item) => {
    if (Array.isArray(item?.images)) {
      return item.images[0] || "/placeholder.png";
    }

    if (typeof item?.images === "string") {
      return item.images || "/placeholder.png";
    }

    return "/placeholder.png";
  };

  return (
    <div
      ref={searchRef}
      className="relative mx-auto w-full max-w-xl px-3 md:px-0"
    >
      {/* Search Box */}
      <div className="flex h-[46px] items-center overflow-hidden rounded-full border border-gray-200 bg-white shadow-sm transition-all duration-300 focus-within:border-[#FC8934] focus-within:shadow-[0_0_0_3px_rgba(252,137,52,0.10)]">

        <IoSearch className="ml-4 shrink-0 text-[19px] text-gray-400" />

        <input
          type="text"
          placeholder="Search products..."
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[13px] outline-none placeholder:text-gray-400"
          value={searchQuery}
          onChange={onChangeInput}
          onFocus={() => {
            if (searchQuery.trim()) setOpenList(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
            if (e.key === "Escape") setOpenList(false);
          }}
        />

        <Button
          onClick={handleSearch}
          disabled={!searchQuery.trim()}
          className="!mr-1 !h-[38px] !min-w-[75px] !rounded-full !bg-[#FC8934] !px-4 !text-[12px] !font-bold !normal-case !text-white hover:!bg-[#ed7826] disabled:!bg-gray-200"
        >
          Search
        </Button>
      </div>

      {/* Autocomplete */}
      {openList && searchQuery.trim() && (
        <div className="absolute left-3 right-3 top-full z-[99999] mt-2 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-[0_10px_35px_rgba(0,0,0,0.12)] md:left-0 md:right-0">

          {/* Loading */}
          {isLoading && (
            <div className="flex items-center justify-center gap-2 px-4 py-5 text-[12px] text-gray-500">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-orange-200 border-t-[#FC8934]" />
              Searching products...
            </div>
          )}

          {/* Products */}
          {!isLoading && suggestions.length > 0 && (
            <div className="max-h-[350px] overflow-y-auto p-2">
              {suggestions.map((item) => (
                <button
                  type="button"
                  key={item?._id}
                  onClick={() => handleSelect(item)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-orange-50"
                >
                  <img
                    src={getProductImage(item)}
                    alt={item?.name || "Product"}
                    onError={(e) => {
                      e.currentTarget.src = "/placeholder.png";
                    }}
                    className="h-12 w-12 shrink-0 rounded-lg border border-gray-100 bg-gray-50 object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[12px] font-semibold text-gray-800">
                      {item?.name}
                    </p>

                    <p className="mt-1 text-[12px] font-bold text-[#FC8934]">
                      ৳{item?.price}
                    </p>
                  </div>

                  <IoSearch className="shrink-0 text-[16px] text-gray-300" />
                </button>
              ))}
            </div>
          )}

          {/* No Results */}
          {!isLoading &&
            hasSearched &&
            suggestions.length === 0 && (
              <div className="px-4 py-7 text-center">
                <IoSearch className="mx-auto mb-2 text-[25px] text-gray-300" />

                <p className="text-[13px] font-semibold text-gray-700">
                  No products found
                </p>

                <p className="mt-1 text-[11px] text-gray-400">
                  Try searching with another keyword.
                </p>
              </div>
            )}
        </div>
      )}
    </div>
  );
};

export default Search;
