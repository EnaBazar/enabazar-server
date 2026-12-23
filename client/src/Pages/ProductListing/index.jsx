
import React, { useEffect, useState } from "react";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Pagination from "@mui/material/Pagination";

import { IoGridSharp } from "react-icons/io5";
import { LuMenu, LuSlidersHorizontal } from "react-icons/lu";
import { MdKeyboardArrowDown, MdOutlineSort } from "react-icons/md";
import { HiOutlineShoppingBag } from "react-icons/hi2";

import ProductItem from "../../Components/ProductItem";
import ProductItemListView from "../../Components/ProductItemListView";
import ProductLodingGrid from "../../Components/ProductLoding/ProductLoadingGrid";
import Sidebar from "../../Components/Sidebar";

import {
  useLocation,
  useParams,
  Link as RouterLink,
} from "react-router-dom";

import { postData } from "../../utils/api";

const DynamicBreadcrumbs = ({ categoryName }) => {
  const location = useLocation();
  const pathnames = location.pathname.split("/").filter(Boolean);

  return (
    <Breadcrumbs aria-label="breadcrumb">
      <Link
        underline="hover"
        component={RouterLink}
        to="/"
        className="!text-[#FC8934] !font-semibold !text-sm"
      >
        Home
      </Link>

      {pathnames.map((value, index) => {
        const to = `/${pathnames.slice(0, index + 1).join("/")}`;
        const isLast = index === pathnames.length - 1;

        const label =
          isLast && categoryName
            ? categoryName
            : value.charAt(0).toUpperCase() + value.slice(1);

        return isLast ? (
          <Typography
            key={to}
            className="!text-gray-700 !text-sm !font-semibold"
          >
            {label}
          </Typography>
        ) : (
          <Link
            underline="hover"
            component={RouterLink}
            to={to}
            key={to}
            className="!text-[#FC8934] !text-sm"
          >
            {label}
          </Link>
        );
      })}
    </Breadcrumbs>
  );
};

const ProductListing = () => {
  const [itemView, setItemView] = useState("grid");
  const [anchorEl, setAnchorEl] = useState(null);
  const [productsData, setProductsData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalpage, setTotalPage] = useState(1);
  const [selectedSortVal, setSelectedSortVal] = useState("Name, A to Z");
  const [categoryName, setCategoryName] = useState("");

  const { id } = useParams();
  const open = Boolean(anchorEl);

  const handleClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  // Sorting
  const handleSortBy = (name, order, products, value) => {
    setSelectedSortVal(value);
    setIsLoading(true);

    postData(`/product/sortBy`, {
      products,
      sortBy: name,
      order,
    })
      .then((res) => {
        setProductsData(res);
      })
      .catch((error) => {
        console.error("Sorting error:", error);
      })
      .finally(() => {
        setIsLoading(false);
        setAnchorEl(null);
      });
  };

  // Fetch Products
  useEffect(() => {
    if (!id) return;

    let isMounted = true;

    setIsLoading(true);

    postData(`/product/list`, {
      categoryId: id,
      page,
    })
      .then((res) => {
        if (!isMounted) return;

        setProductsData(res);
        setTotalPage(res?.totalPages || 1);
        setCategoryName(res?.categoryName || "Products");
      })
      .catch((error) => {
        if (!isMounted) return;
        console.error("Product loading error:", error);
        setProductsData({ products: [] });
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id, page]);

  const productCount = productsData?.products?.length || 0;

  return (
    <section className="bg-[#fffaf7] min-h-screen pb-12">

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="container mx-auto px-4">
          <DynamicBreadcrumbs categoryName={categoryName} />
        </div>
      </div>

      <div className="container mx-auto px-4 pt-6">

        {/* Category Header */}
        <div className="!mb-6 bg-gradient-to-r from-[#fff0e5] to-white rounded-2xl p-5 md:p-7 border border-orange-100">
          <div className="flex items-center gap-3 !mb-4">
            <div className="w-12 h-12 rounded-xl bg-[#FC8934] text-white flex items-center justify-center">
              <HiOutlineShoppingBag className="text-2xl" />
            </div>S

            <div>
              <p className="text-xs font-bold text-[#FC8934] uppercase tracking-wider">
                Explore Our Collection
              </p>
              <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 mt-1">
                {categoryName || "Our Products"}
              </h1>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">

          {/* Sidebar */}
          <aside className="w-full lg:w-[260px] xl:w-[280px] flex-shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 sticky top-[110px]">
              <div className="flex items-center gap-2 px-2 py-3 mb-2 border-b border-gray-100">
                <LuSlidersHorizontal className="text-[#FC8934] text-xl" />
                <h2 className="font-bold text-gray-800">
                  Filter Products
                </h2>
              </div>

              <Sidebar
                productsData={productsData}
                setProductsData={setProductsData}
                isLoading={isLoading}
                setIsLoading={setIsLoading}
                page={page}
                setTotalPage={setTotalPage}
              />
            </div>
          </aside>

          {/* Product Content */}
          <main className="flex-1 min-w-0">

            {/* Toolbar */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 md:p-4 mb-5 flex flex-wrap items-center justify-between gap-3">

              <div className="flex items-center gap-3 !mb-4">
                <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                  <button
                    onClick={() => setItemView("grid")}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center transition ${
                      itemView === "grid"
                        ? "bg-[#FC8934] text-white shadow-sm"
                        : "text-gray-500 hover:bg-white"
                    }`}
                    title="Grid View"
                  >
                    <IoGridSharp className="text-lg" />
                  </button>

                  <button
                    onClick={() => setItemView("list")}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center transition ${
                      itemView === "list"
                        ? "bg-[#FC8934] text-white shadow-sm"
                        : "text-gray-500 hover:bg-white"
                    }`}
                    title="List View"
                  >
                    <LuMenu className="text-xl" />
                  </button>
                </div>

                <div>
                  <p className="text-xs text-gray-400">
                    Showing products
                  </p>
                  <p className="text-sm font-bold text-gray-800">
                    {productCount} Products
                  </p>
                </div>
              </div>

              {/* Sorting */}
              <div className="flex items-center gap-2 ml-auto">
                <MdOutlineSort className="text-xl text-[#FC8934]" />

                <span className="hidden sm:block text-sm font-medium text-gray-500">
                  Sort By:
                </span>

                <Button
                  onClick={handleClick}
                  endIcon={<MdKeyboardArrowDown />}
                  className="!bg-gray-50 !border !border-gray-200 !rounded-xl !text-gray-700 !normal-case !font-semibold !px-3 !py-2"
                >
                  {selectedSortVal}
                </Button>

                <Menu
                  anchorEl={anchorEl}
                  open={open}
                  onClose={handleClose}
                  PaperProps={{
                    sx: {
                      borderRadius: "12px",
                      minWidth: "190px",
                      mt: 1,
                    },
                  }}
                >
                  <MenuItem
                    onClick={() =>
                      handleSortBy("name", "asc", productsData, "Name, A to Z")
                    }
                  >
                    Name, A to Z
                  </MenuItem>

                  <MenuItem
                    onClick={() =>
                      handleSortBy("name", "desc", productsData, "Name, Z to A")
                    }
                  >
                    Name, Z to A
                  </MenuItem>

                  <MenuItem
                    onClick={() =>
                      handleSortBy("price", "desc", productsData, "Price, High to Low")
                    }
                  >
                    Price, High to Low
                  </MenuItem>

                  <MenuItem
                    onClick={() =>
                      handleSortBy("price", "asc", productsData, "Price, Low to High")
                    }
                  >
                    Price, Low to High
                  </MenuItem>
                </Menu>
              </div>
            </div>

            {/* Products */}
            <div
              className={`grid ${
                itemView === "grid"
                  ? "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4"
                  : "grid-cols-1 gap-4"
              }`}
            >
              {isLoading ? (
                <ProductLodingGrid view={itemView} />
              ) : productsData?.products?.length > 0 ? (
                productsData.products.map((item) =>
                  itemView === "grid" ? (
                    <ProductItem key={item?._id} item={item} />
                  ) : (
                    <ProductItemListView key={item?._id} item={item} />
                  )
                )
              ) : (
                <div className="col-span-full bg-white rounded-2xl border border-gray-100 py-16 px-5 text-center">
                  <div className="w-16 h-16 mx-auto bg-orange-50 rounded-full flex items-center justify-center mb-4">
                    <HiOutlineShoppingBag className="text-3xl text-[#FC8934]" />
                  </div>

                  <h3 className="text-lg font-bold text-gray-800">
                    No Products Found
                  </h3>

                  <p className="text-sm text-gray-500 mt-2">
                    No products are available in this category right now.
                  </p>
                </div>
              )}
            </div>

            {/* Pagination */}
            {!isLoading && totalpage > 1 && (
              <div className="flex justify-center mt-10">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-3 py-3">
                  <Pagination
                    showFirstButton
                    showLastButton
                    count={totalpage}
                    page={page}
                    onChange={(e, value) => {
                      setPage(value);
                      window.scrollTo({
                        top: 0,
                        behavior: "smooth",
                      });
                    }}
                    sx={{
                      "& .MuiPaginationItem-root": {
                        borderRadius: "10px",
                        fontWeight: 600,
                      },
                      "& .Mui-selected": {
                        backgroundColor: "#FC8934 !important",
                        color: "#fff",
                      },
                    }}
                  />
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </section>
  );
};

export default ProductListing;