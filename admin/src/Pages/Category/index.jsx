
import React, { useContext, useEffect, useState } from 'react';

import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { IoMdAdd } from 'react-icons/io';
import { AiOutlineEdit } from 'react-icons/ai';
import { GoTrash } from 'react-icons/go';
import { FiLayers } from 'react-icons/fi';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';

import { MyContext } from '../../App';
import { deleteData, fetchDataFromApi } from '../../utils/api';

const columns = [
  { id: 'image', label: 'IMAGE', minWidth: 120 },
  { id: 'name', label: 'CATEGORY NAME', minWidth: 180 },
  { id: 'action', label: 'ACTIONS', minWidth: 120 },
];

const CategoryList = () => {
  const context = useContext(MyContext);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [openDialog, setOpenDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // FETCH CATEGORY DATA
  const getCategories = async () => {
    try {
      const res = await fetchDataFromApi('/category');
      context?.setCatData(res?.data || []);
    } catch (error) {
      console.error('Category Fetch Error:', error);
      context?.openAlertBox?.('error', 'Failed to load categories');
    }
  };

  useEffect(() => {
    getCategories();
  }, [context?.isOpenFullScreenPanel]);

  // PAGINATION
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(Number(event.target.value));
    setPage(0);
  };

  // OPEN DELETE DIALOG
  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setOpenDialog(true);
  };

  // CLOSE DELETE DIALOG
  const handleCloseDialog = () => {
    if (isDeleting) return;

    setOpenDialog(false);
    setDeleteId(null);
  };

  // CONFIRM DELETE
  const confirmDelete = async () => {
    if (!deleteId || isDeleting) return;

    try {
      setIsDeleting(true);

      const res = await deleteData(`/category/${deleteId}`);

      if (res?.error === true) {
        throw new Error(res?.message || 'Category delete failed');
      }

      await getCategories();

      context?.openAlertBox?.(
        'success',
        'Category Deleted Successfully'
      );

      setOpenDialog(false);
      setDeleteId(null);

    } catch (error) {
      console.error('Category Delete Error:', error);

      context?.openAlertBox?.(
        'error',
        error?.response?.data?.message ||
        error?.message ||
        'Category Delete Failed'
      );

    } finally {
      setIsDeleting(false);
    }
  };

  const categories = context?.catData || [];

  return (
    <>
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4 mb-6">

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center">
            <FiLayers className="text-orange-500 text-2xl" />
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
              Category Management
            </h2>

            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Manage your product categories
            </p>
          </div>
        </div>

        <Button
          onClick={() =>
            context.setIsOpenFullScreenPanel({
              open: true,
              model: 'AddNewCategory',
            })
          }
          startIcon={<IoMdAdd className="text-xl" />}
          className="!bg-orange-500 hover:!bg-orange-600 !text-white !normal-case !font-bold !px-5 !py-2.5 !rounded-xl !shadow-md !shadow-orange-500/20"
        >
          Add Category
        </Button>

      </div>

      {/* CATEGORY TABLE CARD */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">

        {/* CARD HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">

          <div>
            <h3 className="text-base font-bold text-slate-800">
              All Categories
            </h3>

            <p className="text-xs text-slate-400 mt-1">
              Total {categories.length} categories available
            </p>
          </div>

          <div className="flex items-center gap-2 bg-orange-50 text-orange-600 px-3 py-2 rounded-lg text-xs font-bold w-fit">
            <FiLayers />
            {categories.length} Categories
          </div>

        </div>

        {/* TABLE */}
        <TableContainer sx={{ maxHeight: 520 }}>

          <Table stickyHeader aria-label="category table">

            <TableHead>
              <TableRow>
                {columns.map((column) => (
                  <TableCell
                    key={column.id}
                    sx={{
                      minWidth: column.minWidth,
                      backgroundColor: '#f8fafc',
                      color: '#64748b',
                      fontSize: '11px',
                      fontWeight: 800,
                      letterSpacing: '0.7px',
                      borderBottom: '1px solid #e2e8f0',
                      py: 2,
                    }}
                  >
                    {column.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>

              {categories.length > 0 ? (
                categories
                  .slice(
                    page * rowsPerPage,
                    page * rowsPerPage + rowsPerPage
                  )
                  .map((item) => (
                    <TableRow
                      key={item?._id}
                      hover
                      sx={{
                        '&:hover': {
                          backgroundColor: '#fffaf5 !important',
                        },
                        '& td': {
                          borderBottom: '1px solid #f1f5f9',
                        },
                      }}
                    >

                      {/* IMAGE */}
                      <TableCell>
                        <div className="w-[82px] h-[62px] rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shadow-sm">

                          {item?.images?.[0] ? (
                            <LazyLoadImage
                              src={item.images[0]}
                              alt={item?.name || 'Category'}
                              effect="blur"
                              wrapperProps={{
                                style: {
                                  width: '100%',
                                  height: '100%',
                                },
                              }}
                              className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <FiLayers className="text-2xl text-slate-300" />
                            </div>
                          )}

                        </div>
                      </TableCell>

                      {/* CATEGORY NAME */}
                      <TableCell>
                        <div>
                          <p className="text-sm font-bold text-slate-800">
                            {item?.name}
                          </p>

                          <span className="text-[10px] text-slate-400 mt-1 block">
                            Product Category
                          </span>
                        </div>
                      </TableCell>

                      {/* ACTIONS */}
                      <TableCell>
                        <div className="flex items-center gap-2">

                          <Button
                            title="Edit Category"
                            onClick={() =>
                              context.setIsOpenFullScreenPanel({
                                open: true,
                                model: 'Edit Category',
                                id: item?._id,
                              })
                            }
                            className="!min-w-0 !w-9 !h-9 !rounded-xl !bg-blue-50 hover:!bg-blue-100 !border !border-blue-100"
                          >
                            <AiOutlineEdit className="text-blue-600 text-lg" />
                          </Button>

                          <Button
                            title="Delete Category"
                            onClick={() => handleDeleteClick(item?._id)}
                            className="!min-w-0 !w-9 !h-9 !rounded-xl !bg-red-50 hover:!bg-red-100 !border !border-red-100"
                          >
                            <GoTrash className="text-red-500 text-base" />
                          </Button>

                        </div>
                      </TableCell>

                    </TableRow>
                  ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} align="center">
                    <div className="py-14">

                      <div className="w-16 h-16 mx-auto rounded-2xl bg-orange-50 flex items-center justify-center mb-3">
                        <FiLayers className="text-3xl text-orange-400" />
                      </div>

                      <h3 className="text-sm font-bold text-slate-700">
                        No Categories Found
                      </h3>

                      <p className="text-xs text-slate-400 mt-1">
                        Start by adding your first category.
                      </p>

                    </div>
                  </TableCell>
                </TableRow>
              )}

            </TableBody>
          </Table>
        </TableContainer>

        {/* PAGINATION */}
        <div className="border-t border-slate-100 bg-slate-50/70">
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 100]}
            component="div"
            count={categories.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{
              '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                fontSize: '12px',
                color: '#64748b',
              },
            }}
          />
        </div>

      </div>

      {/* DELETE CONFIRMATION DIALOG */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        PaperProps={{
          sx: {
            borderRadius: '20px',
            width: '100%',
            maxWidth: '400px',
            padding: '8px',
          },
        }}
      >

        <DialogTitle>
          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center">
              <GoTrash className="text-red-500 text-xl" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-800">
                Delete Category?
              </h3>

              <p className="text-xs font-normal text-slate-400">
                This action cannot be undone.
              </p>
            </div>

          </div>
        </DialogTitle>

        <DialogContent>
          <Typography sx={{ fontSize: '13px', color: '#64748b' }}>
            Are you sure you want to delete this category?
            Once deleted, it will be permanently removed.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>

          <Button
            onClick={handleCloseDialog}
            disabled={isDeleting}
            className="!normal-case !font-bold !text-slate-600 !rounded-xl"
          >
            Cancel
          </Button>

          <Button
            onClick={confirmDelete}
            disabled={isDeleting}
            color="error"
            variant="contained"
            className="!normal-case !font-bold !rounded-xl !px-5 !shadow-none"
          >
            {isDeleting ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              'Delete Category'
            )}
          </Button>

        </DialogActions>
      </Dialog>

    </>
  );
};

export default CategoryList;
