
import React, { useState, useEffect } from "react";
import ProductItem from "../../Components/ProductItem";
import {
  Grid,
  Pagination,
  useMediaQuery,
} from "@mui/material";
import { MdArrowBackIos, MdArrowForwardIos } from "react-icons/md";

const ProductsSlider = (props) => {
  const [page, setPage] = useState(1);

  const isXs = useMediaQuery("(max-width:600px)");
  const isSm = useMediaQuery("(min-width:600px) and (max-width:900px)");
  const isMd = useMediaQuery("(min-width:900px) and (max-width:1200px)");

  let itemsPerRow = 5;

  if (isMd) itemsPerRow = 4;
  else if (isSm) itemsPerRow = 3;
  else if (isXs) itemsPerRow = 2;

  const itemsPerPage = itemsPerRow * 2;

  const products = props?.data || [];

  const startIndex = (page - 1) * itemsPerPage;

  const paginatedData = products.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const pageCount = Math.ceil(products.length / itemsPerPage);

  useEffect(() => {
    setPage(1);
  }, [itemsPerPage, products.length]);

  const handlePageChange = (event, value) => {
    setPage(value);

    const slider = document.getElementById("products-slider");

    if (slider) {
      slider.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  if (!products.length) return null;

  return (
    <div
      id="products-slider"
      className="w-full bg-white rounded-2xl"
    >
      {/* Product Grid */}
      <Grid container spacing={{ xs: 1.2, sm: 2, md: 2.5 }}>
        {paginatedData.map((item) => (
          <Grid
            item
            xs={6}
            sm={4}
            md={3}
            lg={2.4}
            key={item?._id}
            className="!flex"
          >
            <div className="w-full h-full transition-all duration-300 hover:-translate-y-1">
              <ProductItem item={item} />
            </div>
          </Grid>
        ))}
      </Grid>

      {/* Pagination */}
      {pageCount > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-100 !mt-7 !pt-5">
          <p className="text-[12px] text-gray-500">
            Showing{" "}
            <span className="font-bold text-gray-800">
              {startIndex + 1} -{" "}
              {Math.min(startIndex + itemsPerPage, products.length)}
            </span>{" "}
            of{" "}
            <span className="font-bold text-gray-800">
              {products.length}
            </span>{" "}
            products
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => handlePageChange(null, page - 1)}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-[#FC8934] hover:text-white hover:border-[#FC8934] disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-gray-600 transition"
            >
              <MdArrowBackIos size={14} />
            </button>

            <Pagination
              count={pageCount}
              page={page}
              onChange={handlePageChange}
              shape="rounded"
              hidePrevButton
              hideNextButton
              sx={{
                "& .MuiPaginationItem-root": {
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#555",
                },
                "& .Mui-selected": {
                  backgroundColor: "#FC8934 !important",
                  color: "#fff !important",
                },
              }}
            />

            <button
              type="button"
              disabled={page === pageCount}
              onClick={() => handlePageChange(null, page + 1)}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-[#FC8934] hover:text-white hover:border-[#FC8934] disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-gray-600 transition"
            >
              <MdArrowForwardIos size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsSlider;
