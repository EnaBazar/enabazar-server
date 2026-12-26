
import React, { useState, useEffect } from "react";
import ProductItem from "../../Components/ProductItem";
import { Grid, Pagination, useMediaQuery } from "@mui/material";
import {
  MdArrowBackIos,
  MdArrowForwardIos,
} from "react-icons/md";

const ProductsSlider = (props) => {
  const [page, setPage] = useState(1);

  const isXs = useMediaQuery("(max-width:599px)");
  const isSm = useMediaQuery("(min-width:600px) and (max-width:899px)");
  const isMd = useMediaQuery("(min-width:900px) and (max-width:1199px)");

  let itemsPerRow = 5;

  if (isMd) itemsPerRow = 4;
  else if (isSm) itemsPerRow = 3;
  else if (isXs) itemsPerRow = 2;

  const itemsPerPage = itemsPerRow * 2;
  const products = props?.data || [];

  const pageCount = Math.ceil(products.length / itemsPerPage);

  const safePage = Math.min(page, Math.max(pageCount, 1));
  const startIndex = (safePage - 1) * itemsPerPage;

  const paginatedData = products.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  useEffect(() => {
    setPage(1);
  }, [itemsPerPage, products.length]);

  const handlePageChange = (event, value) => {
    setPage(value);

    requestAnimationFrame(() => {
      document.getElementById("products-slider")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  if (!products.length) return null;

  return (
    <section
      id="products-slider"
      className="w-full rounded-2xl bg-white"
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
            <div className="h-full w-full transition-all duration-300 hover:-translate-y-1">
              <ProductItem item={item} />
            </div>
          </Grid>
        ))}
      </Grid>

      {/* Pagination */}
      {pageCount > 1 && (
        <div className="mt-7 flex flex-col items-center justify-between gap-4 border-t border-gray-100 pt-5 sm:flex-row">

          <p className="text-center text-[12px] text-gray-500">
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

            {/* Previous */}
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => handlePageChange(null, safePage - 1)}
              aria-label="Previous page"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:border-[#FC8934] hover:bg-[#FC8934] hover:text-white disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-gray-200 disabled:hover:bg-white disabled:hover:text-gray-600"
            >
              <MdArrowBackIos size={13} />
            </button>

            {/* Page Numbers */}
            <Pagination
              count={pageCount}
              page={safePage}
              onChange={handlePageChange}
              shape="rounded"
              size="small"
              hidePrevButton
              hideNextButton
              siblingCount={1}
              boundaryCount={1}
              sx={{
                "& .MuiPaginationItem-root": {
                  minWidth: "34px",
                  height: "34px",
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#555",
                },
                "& .MuiPaginationItem-root:hover": {
                  backgroundColor: "#fff1e7",
                  color: "#FC8934",
                },
                "& .Mui-selected": {
                  backgroundColor: "#FC8934 !important",
                  color: "#fff !important",
                  boxShadow: "0 3px 8px rgba(252,137,52,0.25)",
                },
              }}
            />

            {/* Next */}
            <button
              type="button"
              disabled={safePage === pageCount}
              onClick={() => handlePageChange(null, safePage + 1)}
              aria-label="Next page"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:border-[#FC8934] hover:bg-[#FC8934] hover:text-white disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-gray-200 disabled:hover:bg-white disabled:hover:text-gray-600"
            >
              <MdArrowForwardIos size={13} />
            </button>

          </div>
        </div>
      )}
    </section>
  );
};

export default ProductsSlider;
