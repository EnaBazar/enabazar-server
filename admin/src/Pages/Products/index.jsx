
import React, { useContext, useEffect, useMemo, useState } from "react";

import {
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Paper,
  Rating,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from "@mui/material";

import { Link, useNavigate } from "react-router-dom";

import { IoMdAdd, IoMdRefresh } from "react-icons/io";
import { AiOutlineEdit } from "react-icons/ai";
import { FaRegEye } from "react-icons/fa6";
import { GoTrash } from "react-icons/go";
import {
  FaBoxOpen,
  FaSearch,
  FaTags,
  FaLayerGroup,
} from "react-icons/fa";

import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/blur.css";

import { MyContext } from "../../App";
import { deleteData, fetchDataFromApi } from "../../utils/api";

const columns = [
  { id: "product", label: "PRODUCT", minWidth: 250 },
  { id: "category", label: "CATEGORY", minWidth: 120 },
  { id: "subcategory", label: "SUB CATEGORY", minWidth: 130 },
  { id: "price", label: "PRICE", minWidth: 120 },
  { id: "sale", label: "SALES", minWidth: 90 },
  { id: "rating", label: "RATING", minWidth: 120 },
  { id: "action", label: "ACTION", minWidth: 140 },
];

const Products = () => {
  const context = useContext(MyContext);
  const navigate = useNavigate();

  const [productData, setProductData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");

  const [productCat, setProductCat] = useState("");
  const [productsubCat, setProductsubCat] = useState("");
  const [productThirdLevelCat, setProductThirdLevelCat] = useState("");

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [sortedIds, setSortedIds] = useState([]);
  const [loading, setLoading] = useState(false);

  const [openConfirm, setOpenConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteMode, setDeleteMode] = useState("single");
  const [deleting, setDeleting] = useState(false);

  // ==============================
  // GET ALL PRODUCTS
  // ==============================

  const getProducts = async () => {
    setLoading(true);

    try {
      const res = await fetchDataFromApi("/product/getAllProduct");

      if (res?.error === false) {
        const products = (res.products || [])
          .map((product) => ({
            ...product,
            checked: false,
          }))
          .reverse();

        setProductData(products);
        setFilteredData(products);
        setSortedIds([]);
        setPage(0);
      } else {
        setProductData([]);
        setFilteredData([]);
      }
    } catch (error) {
      console.error("Get Products Error:", error);

      context.openAlertBox(
        "error",
        "Products Load করতে সমস্যা হয়েছে"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();
  }, [context?.isOpenFullScreenPanel]);

  // ==============================
  // SEARCH
  // ==============================

  useEffect(() => {
    let result = [...productData];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase().trim();

      result = result.filter((product) =>
        [
          product.name,
          product.brand,
          product.catName,
          product.subCat,
          product.thirdsubCat,
        ].some((value) =>
          String(value || "").toLowerCase().includes(search)
        )
      );
    }

    setFilteredData(result);
    setPage(0);
  }, [searchTerm, productData]);

  // ==============================
  // REFRESH
  // ==============================

  const handleRefresh = () => {
    setSearchTerm("");
    setProductCat("");
    setProductsubCat("");
    setProductThirdLevelCat("");
    setSortedIds([]);
    setPage(0);

    getProducts();
  };

  // ==============================
  // CATEGORY FILTER
  // ==============================

  const fetchByCategory = async (url) => {
    setLoading(true);

    try {
      const res = await fetchDataFromApi(url);

      if (res?.error === false) {
        const products = (res.products || [])
          .map((product) => ({
            ...product,
            checked: false,
          }))
          .reverse();

        setProductData(products);
        setFilteredData(products);
        setSortedIds([]);
        setSearchTerm("");
        setPage(0);
      } else {
        setProductData([]);
        setFilteredData([]);
      }
    } catch (error) {
      console.error("Category Filter Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeProductCat = (e) => {
    const id = e.target.value;

    setProductCat(id);
    setProductsubCat("");
    setProductThirdLevelCat("");

    if (id) {
      fetchByCategory(`/product/getAllProductByCatId/${id}`);
    } else {
      getProducts();
    }
  };

  const handleChangeProductsubCat = (e) => {
    const id = e.target.value;

    setProductsubCat(id);
    setProductThirdLevelCat("");

    if (id) {
      fetchByCategory(`/product/getAllProductBySubCatId/${id}`);
    } else if (productCat) {
      fetchByCategory(`/product/getAllProductByCatId/${productCat}`);
    } else {
      getProducts();
    }
  };

  const handleChangeProductThirdLevelCat = (e) => {
    const id = e.target.value;

    setProductThirdLevelCat(id);

    if (id) {
      fetchByCategory(`/product/getAllProductByThirdCatId/${id}`);
    } else if (productsubCat) {
      fetchByCategory(`/product/getAllProductBySubCatId/${productsubCat}`);
    } else if (productCat) {
      fetchByCategory(`/product/getAllProductByCatId/${productCat}`);
    } else {
      getProducts();
    }
  };

  // ==============================
  // SELECT PRODUCTS
  // ==============================

  const handleSelectAll = (e) => {
    const checked = e.target.checked;

    const updated = filteredData.map((product) => ({
      ...product,
      checked,
    }));

    setFilteredData(updated);

    setSortedIds(
      checked ? updated.map((product) => product._id).sort() : []
    );
  };

  const handleCheckedboxChange = (e, id) => {
    const checked = e.target.checked;

    const updated = filteredData.map((product) =>
      product._id === id
        ? { ...product, checked }
        : product
    );

    setFilteredData(updated);

    setSortedIds(
      updated
        .filter((product) => product.checked)
        .map((product) => product._id)
        .sort()
    );
  };

  // ==============================
  // DELETE
  // ==============================

  const handleOpenConfirm = (id = null, mode = "single") => {
    setDeleteId(id);
    setDeleteMode(mode);
    setOpenConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (deleting) return;

    setDeleting(true);

    try {
      if (deleteMode === "single" && deleteId) {
        await deleteData(`/product/${deleteId}`);

        context.openAlertBox("success", "Product Deleted Successfully");
      }

      if (deleteMode === "multiple" && sortedIds.length > 0) {
        for (const id of sortedIds) {
          await deleteData(`/product/${id}`);
        }

        context.openAlertBox(
          "success",
          "Selected Products Deleted Successfully"
        );
      }

      setSortedIds([]);
      setDeleteId(null);
      setOpenConfirm(false);

      await getProducts();
    } catch (error) {
      console.error("Delete Product Error:", error);

      context.openAlertBox(
        "error",
        "Product Delete Failed"
      );
    } finally {
      setDeleting(false);
    }
  };

  // ==============================
  // EDIT PRODUCT
  // ==============================

  const handleEditProduct = (id) => {
    if (!id) {
      context.openAlertBox("error", "Product ID not found");
      return;
    }

    navigate(`/product/edit/${id}`);
  };

  // ==============================
  // PAGINATION
  // ==============================

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(Number(event.target.value));
    setPage(0);
  };

  // ==============================
  // STATISTICS
  // ==============================

  const statistics = useMemo(() => {
    const total = productData.length;

    const featured = productData.filter(
      (product) => product.isFeatured
    ).length;

    const totalStock = productData.reduce(
      (sum, product) =>
        sum + (Number(product.countInStock) || 0),
      0
    );

    return {
      total,
      featured,
      totalStock,
    };
  }, [productData]);

  const isAllSelected =
    filteredData.length > 0 &&
    filteredData.every((product) => product.checked);

  const paginatedProducts = filteredData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // ==============================
  // STAT CARD
  // ==============================

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <Paper
      elevation={0}
      className="!rounded-2xl !border !border-slate-200 !p-4 sm:!p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="text-2xl sm:text-3xl font-bold text-slate-800 mt-2">
            {value.toLocaleString()}
          </h3>
        </div>

        <div
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center ${color}`}
        >
          <Icon className="text-xl sm:text-2xl" />
        </div>
      </div>
    </Paper>
  );

  return (
    <section className="min-h-screen bg-[#f6f7fb] p-3 sm:p-5 lg:p-7">

      <div className="max-w-[1600px] mx-auto">

        {/* HEADER */}

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">

          <div>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <FaBoxOpen className="text-xl" />
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-800">
                  Products
                </h2>

                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Manage your store products and inventory
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">

            <Button
              onClick={handleRefresh}
              variant="outlined"
              startIcon={<IoMdRefresh />}
              disabled={loading}
              sx={{
                height: 42,
                borderRadius: "10px",
                textTransform: "none",
                color: "#475569",
                borderColor: "#e2e8f0",
                backgroundColor: "#fff",
              }}
            >
              Refresh
            </Button>

            {sortedIds.length > 0 && (
              <Button
                variant="contained"
                color="error"
                onClick={() => handleOpenConfirm(null, "multiple")}
                sx={{
                  height: 42,
                  borderRadius: "10px",
                  textTransform: "none",
                  boxShadow: "none",
                }}
              >
                <GoTrash className="mr-2" />
                Delete ({sortedIds.length})
              </Button>
            )}

            <Button
              variant="contained"
              onClick={() =>
                context.setIsOpenFullScreenPanel({
                  open: true,
                  model: "Add Product",
                })
              }
              startIcon={<IoMdAdd />}
              sx={{
                height: 42,
                px: 2.5,
                borderRadius: "10px",
                backgroundColor: "#f47b28",
                textTransform: "none",
                fontWeight: 700,
                boxShadow: "0 4px 12px rgba(244,123,40,0.20)",
                "&:hover": {
                  backgroundColor: "#df691c",
                },
              }}
            >
              Add Product
            </Button>

          </div>
        </div>

        {/* STATISTICS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">

          <StatCard
            title="Total Products"
            value={statistics.total}
            icon={FaBoxOpen}
            color="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Featured Products"
            value={statistics.featured}
            icon={FaTags}
            color="bg-orange-50 text-orange-600"
          />

          <StatCard
            title="Total Stock"
            value={statistics.totalStock}
            icon={FaLayerGroup}
            color="bg-green-50 text-green-600"
          />

        </div>

        {/* FILTER PANEL */}

        <Paper
          elevation={0}
          className="!rounded-2xl !border !border-slate-200 !p-4 sm:!p-5 mb-5"
        >

          <div className="flex items-center justify-between flex-wrap gap-2 mb-4">

            <div>
              <h3 className="font-bold text-slate-800">
                Product Management
              </h3>

              <p className="text-xs text-slate-500 mt-1">
                Search and filter your products
              </p>
            </div>

            <Chip
              label={`${filteredData.length} Products`}
              color="warning"
              variant="outlined"
              size="small"
            />

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">

            {/* CATEGORY */}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                Category
              </label>

              <Select
                fullWidth
                size="small"
                displayEmpty
                value={productCat}
                onChange={handleChangeProductCat}
                sx={{
                  backgroundColor: "#fff",
                  borderRadius: "10px",
                }}
              >
                <MenuItem value="">All Categories</MenuItem>

                {context.catData?.map((cat) => (
                  <MenuItem key={cat._id} value={cat._id}>
                    {cat.name}
                  </MenuItem>
                ))}
              </Select>
            </div>

            {/* SUB CATEGORY */}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                Sub Category
              </label>

              <Select
                fullWidth
                size="small"
                displayEmpty
                value={productsubCat}
                onChange={handleChangeProductsubCat}
                sx={{
                  backgroundColor: "#fff",
                  borderRadius: "10px",
                }}
              >
                <MenuItem value="">All Sub Categories</MenuItem>

                {context.catData?.flatMap((cat) =>
                  cat.children?.map((sub) => (
                    <MenuItem key={sub._id} value={sub._id}>
                      {sub.name}
                    </MenuItem>
                  ))
                )}
              </Select>
            </div>

            {/* THIRD CATEGORY */}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                Third Category
              </label>

              <Select
                fullWidth
                size="small"
                displayEmpty
                value={productThirdLevelCat}
                onChange={handleChangeProductThirdLevelCat}
                sx={{
                  backgroundColor: "#fff",
                  borderRadius: "10px",
                }}
              >
                <MenuItem value="">All Third Categories</MenuItem>

                {context.catData?.flatMap((cat) =>
                  cat.children?.flatMap((sub) =>
                    sub.children?.map((third) => (
                      <MenuItem key={third._id} value={third._id}>
                        {third.name}
                      </MenuItem>
                    ))
                  )
                )}
              </Select>
            </div>

            {/* SEARCH */}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                Search Product
              </label>

              <div className="relative">

                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />

                <input
                  type="text"
                  placeholder="Search name, brand..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full h-[40px] pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />

              </div>
            </div>

          </div>

        </Paper>

        {/* PRODUCT TABLE */}

        <Paper
          elevation={0}
          className="!rounded-2xl !border !border-slate-200 overflow-hidden"
        >

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 sm:px-5 py-4 border-b border-slate-100">

            <div>
              <h3 className="font-bold text-slate-800">
                All Products
              </h3>

              <p className="text-xs text-slate-500 mt-1">
                View and manage your products
              </p>
            </div>

            {sortedIds.length > 0 && (
              <Chip
                label={`${sortedIds.length} Selected`}
                color="warning"
                size="small"
              />
            )}

          </div>

          {loading ? (

            <div className="min-h-[350px] flex flex-col items-center justify-center gap-3">

              <CircularProgress sx={{ color: "#f47b28" }} />

              <p className="text-sm text-slate-500">
                Loading Products...
              </p>

            </div>

          ) : (

            <>

              <TableContainer sx={{ maxHeight: 600 }}>

                <Table stickyHeader>

                  <TableHead>

                    <TableRow>

                      <TableCell
                        padding="checkbox"
                        sx={{
                          backgroundColor: "#f8fafc",
                        }}
                      >
                        <Checkbox
                          size="small"
                          checked={isAllSelected}
                          onChange={handleSelectAll}
                        />
                      </TableCell>

                      {columns.map((column) => (
                        <TableCell
                          key={column.id}
                          sx={{
                            minWidth: column.minWidth,
                            backgroundColor: "#f8fafc",
                            color: "#64748b",
                            fontSize: "11px",
                            fontWeight: 800,
                            letterSpacing: "0.5px",
                            py: 2,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {column.label}
                        </TableCell>
                      ))}

                    </TableRow>

                  </TableHead>

                  <TableBody>

                    {paginatedProducts.length === 0 ? (

                      <TableRow>

                        <TableCell
                          colSpan={8}
                          align="center"
                          sx={{ py: 9 }}
                        >

                          <div className="flex flex-col items-center gap-3">

                            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                              <FaBoxOpen className="text-3xl" />
                            </div>

                            <h3 className="font-bold text-slate-700">
                              No Products Found
                            </h3>

                            <p className="text-xs text-slate-400">
                              Try changing your search or filters.
                            </p>

                          </div>

                        </TableCell>

                      </TableRow>

                    ) : (

                      paginatedProducts.map((product) => (

                        <TableRow
                          key={product._id}
                          hover
                          sx={{
                            "&:hover": {
                              backgroundColor: "#fffaf5 !important",
                            },
                            "& td": {
                              borderColor: "#f1f5f9",
                            },
                          }}
                        >

                          {/* CHECKBOX */}

                          <TableCell padding="checkbox">

                            <Checkbox
                              size="small"
                              checked={!!product.checked}
                              onChange={(e) =>
                                handleCheckedboxChange(e, product._id)
                              }
                            />

                          </TableCell>

                          {/* PRODUCT */}

                          <TableCell>

                            <div className="flex items-center gap-3 min-w-[220px]">

                              <Link
                                to={`/product/${product._id}`}
                                className="w-[58px] h-[58px] flex-shrink-0 rounded-xl overflow-hidden border border-slate-100 bg-slate-50"
                              >

                                <LazyLoadImage
                                  src={
                                    product?.images?.[0] ||
                                    "/placeholder.jpg"
                                  }
                                  alt={product.name || "Product"}
                                  effect="blur"
                                  className="w-full h-full object-cover"
                                />

                              </Link>

                              <div className="min-w-0">

                                <Link
                                  to={`/product/${product._id}`}
                                  className="block text-sm font-bold text-slate-800 hover:text-orange-600 transition-colors line-clamp-2"
                                >
                                  {product.name || "Unnamed Product"}
                                </Link>

                                <p className="text-xs text-slate-500 mt-1">
                                  Brand: {product.brand || "N/A"}
                                </p>

                                <div className="flex flex-wrap gap-1 mt-1">

                                  {product.isFeatured && (
                                    <Chip
                                      label="Featured"
                                      size="small"
                                      color="warning"
                                      sx={{
                                        height: 19,
                                        fontSize: "10px",
                                      }}
                                    />
                                  )}

                                </div>

                              </div>

                            </div>

                          </TableCell>

                          {/* CATEGORY */}

                          <TableCell>

                            <span className="text-xs font-medium text-slate-600">
                              {product.catName || "-"}
                            </span>

                          </TableCell>

                          {/* SUB CATEGORY */}

                          <TableCell>

                            <span className="text-xs font-medium text-slate-600">
                              {product.subCat || "-"}
                            </span>

                          </TableCell>

                          {/* PRICE */}

                          <TableCell>

                            <div className="flex flex-col gap-1">

                              <span className="text-xs text-slate-400 line-through">
                                ৳ {product.oldPrice ?? 0}
                              </span>

                              <span className="text-sm font-bold text-orange-600">
                                ৳ {product.price ?? 0}
                              </span>

                            </div>

                          </TableCell>

                          {/* SALES */}

                          <TableCell>

                            <Chip
                              label={`${product.sale || 0} Sales`}
                              size="small"
                              variant="outlined"
                              sx={{
                                fontSize: "10px",
                                fontWeight: 600,
                                borderColor: "#e2e8f0",
                                color: "#64748b",
                              }}
                            />

                          </TableCell>

                          {/* RATING */}

                          <TableCell>

                            <div className="flex flex-col gap-1">

                              <Rating
                                size="small"
                                value={Number(product.rating) || 0}
                                precision={0.5}
                                readOnly
                              />

                              <span className="text-[10px] text-slate-400">
                                {Number(product.rating || 0).toFixed(1)} / 5
                              </span>

                            </div>

                          </TableCell>

                          {/* ACTION */}

                          <TableCell>

                            <div className="flex items-center gap-2">

                              <button
                                type="button"
                                title="Edit Product"
                                onClick={() =>
                                  handleEditProduct(product._id)
                                }
                                className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center"
                              >
                                <AiOutlineEdit className="text-lg" />
                              </button>

                              <Link
                                to={`/product/${product._id}`}
                                title="View Product"
                                className="w-9 h-9 rounded-lg bg-green-50 text-green-600 hover:bg-green-600 hover:text-white transition-all flex items-center justify-center"
                              >
                                <FaRegEye className="text-sm" />
                              </Link>

                              <button
                                type="button"
                                title="Delete Product"
                                onClick={() =>
                                  handleOpenConfirm(product._id, "single")
                                }
                                className="w-9 h-9 rounded-lg bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center"
                              >
                                <GoTrash className="text-base" />
                              </button>

                            </div>

                          </TableCell>

                        </TableRow>

                      ))

                    )}

                  </TableBody>

                </Table>

              </TableContainer>

              {/* PAGINATION */}

              <div className="border-t border-slate-100">

                <TablePagination
                  rowsPerPageOptions={[10, 25, 50, 100]}
                  component="div"
                  count={filteredData.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                  sx={{
                    color: "#64748b",
                    "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
                      fontSize: "12px",
                    },
                  }}
                />

              </div>

            </>

          )}

        </Paper>

      </div>

      {/* DELETE CONFIRMATION */}

      <Dialog
        open={openConfirm}
        onClose={() => !deleting && setOpenConfirm(false)}
        PaperProps={{
          sx: {
            borderRadius: "18px",
            width: "100%",
            maxWidth: "420px",
          },
        }}
      >

        <DialogTitle className="!font-bold !text-slate-800">
          Confirm Delete
        </DialogTitle>

        <DialogContent>

          <DialogContentText className="!text-sm !text-slate-500">

            আপনি কি নিশ্চিত যে{" "}
            <strong>
              {deleteMode === "multiple"
                ? "নির্বাচিত সব Products"
                : "এই Product"}
            </strong>{" "}
            Delete করতে চান?

            <br />

            এই কাজটি Undo করা যাবে না।

          </DialogContentText>

        </DialogContent>

        <DialogActions className="!px-6 !pb-5">

          <Button
            onClick={() => setOpenConfirm(false)}
            disabled={deleting}
            sx={{
              textTransform: "none",
              color: "#64748b",
            }}
          >
            Cancel
          </Button>

          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            disabled={deleting}
            sx={{
              textTransform: "none",
              borderRadius: "9px",
              minWidth: "100px",
              boxShadow: "none",
            }}
          >
            {deleting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              "Delete"
            )}
          </Button>

        </DialogActions>

      </Dialog>

    </section>
  );
};

export default Products;
