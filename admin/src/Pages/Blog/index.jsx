
import React, { useContext, useEffect, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from '@mui/material';

import { IoMdAdd } from 'react-icons/io';
import { AiOutlineEdit } from 'react-icons/ai';
import { GoTrash } from 'react-icons/go';
import { FiFileText } from 'react-icons/fi';

import { MyContext } from '../../App';
import { deleteData, fetchDataFromApi } from '../../utils/api';

// Strip HTML and truncate
const getPlainText = (html, maxLength = 150) => {
  const temp = document.createElement('div');
  temp.innerHTML = html || '';
  const text = temp.textContent || temp.innerText || '';
  return text.length > maxLength
    ? text.substring(0, maxLength) + '...'
    : text;
};

const columns = [
  { id: 'image', label: 'IMAGE', minWidth: 100 },
  { id: 'blogtitle', label: 'BLOG TITLE', minWidth: 180 },
  { id: 'description', label: 'DESCRIPTION', minWidth: 250 },
  { id: 'action', label: 'ACTIONS', minWidth: 120 },
];

const BlogList = () => {
  const context = useContext(MyContext);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [blogData, setBlogData] = useState([]);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    getData();
  }, [context?.isOpenFullScreenPanel]);

  const getData = () => {
    fetchDataFromApi('/blog').then((res) => {
      setBlogData(res?.blog || []);
    });
  };

  const handleOpenConfirm = (id) => {
    setDeleteId(id);
    setOpenConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;

    await deleteData(`/blog/${deleteId}`);

    context.openAlertBox('success', 'Blog deleted');
    getData();
    setOpenConfirm(false);
    setDeleteId(null);
  };

  return (
    <>
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-4 mb-6">

        <div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
              <FiFileText className="text-orange-500 text-xl" />
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
                Blog Management
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage and organize your website blogs
              </p>
            </div>
          </div>
        </div>

        <Button
          onClick={() =>
            context.setIsOpenFullScreenPanel({
              open: true,
              model: 'add Blog',
            })
          }
          startIcon={<IoMdAdd className="text-xl" />}
          className="!bg-orange-500 hover:!bg-orange-600 !text-white !normal-case !font-bold !px-5 !py-2.5 !rounded-xl !shadow-md !shadow-orange-500/20"
        >
          Add New Blog
        </Button>
      </div>

      {/* BLOG TABLE CARD */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">

        {/* CARD HEADER */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 px-5 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              All Blogs
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Total {blogData.length} published entries
            </p>
          </div>

          <div className="flex items-center gap-2 bg-orange-50 text-orange-600 px-3 py-2 rounded-lg text-xs font-bold w-fit">
            <FiFileText />
            {blogData.length} Blogs
          </div>
        </div>

        {/* TABLE */}
        <TableContainer sx={{ maxHeight: 520 }}>
          <Table stickyHeader>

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

              {blogData.length > 0 ? (
                blogData
                  .slice(
                    page * rowsPerPage,
                    page * rowsPerPage + rowsPerPage
                  )
                  .map((item) => (
                    <TableRow
                      key={item._id}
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
                        <div className="w-[76px] h-[58px] rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shadow-sm">
                          <img
                            src={item?.images?.[0]}
                            alt={item?.blogtitle || 'Blog'}
                            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                      </TableCell>

                      {/* TITLE */}
                      <TableCell>
                        <div className="max-w-[240px]">
                          <p className="text-sm font-bold text-slate-800 leading-5">
                            {item?.blogtitle}
                          </p>
                          <span className="text-[10px] text-slate-400 mt-1 block">
                            Blog Article
                          </span>
                        </div>
                      </TableCell>

                      {/* DESCRIPTION */}
                      <TableCell>
                        <p className="text-[13px] text-slate-500 leading-6 max-w-[400px]">
                          {getPlainText(item?.description)}
                        </p>
                      </TableCell>

                      {/* ACTIONS */}
                      <TableCell>
                        <div className="flex items-center gap-2">

                          <Button
                            title="Edit Blog"
                            onClick={() =>
                              context.setIsOpenFullScreenPanel({
                                open: true,
                                model: 'edit Blog',
                                id: item?._id,
                              })
                            }
                            className="!min-w-0 !w-9 !h-9 !rounded-xl !bg-blue-50 hover:!bg-blue-100 !border !border-blue-100"
                          >
                            <AiOutlineEdit className="text-blue-600 text-lg" />
                          </Button>

                          <Button
                            title="Delete Blog"
                            onClick={() => handleOpenConfirm(item._id)}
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
                  <TableCell colSpan={4} align="center">
                    <div className="py-14">
                      <div className="w-16 h-16 mx-auto rounded-2xl bg-orange-50 flex items-center justify-center mb-3">
                        <FiFileText className="text-3xl text-orange-400" />
                      </div>

                      <h3 className="text-sm font-bold text-slate-700">
                        No Blogs Found
                      </h3>

                      <p className="text-xs text-slate-400 mt-1">
                        Start by adding your first blog article.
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
            count={blogData.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(+e.target.value);
              setPage(0);
            }}
            sx={{
              '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                fontSize: '12px',
                color: '#64748b',
              },
            }}
          />
        </div>

      </div>

      {/* DELETE CONFIRMATION */}
      <Dialog
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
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
                Delete Blog?
              </h3>
              <p className="text-xs font-normal text-slate-400">
                This action cannot be undone.
              </p>
            </div>
          </div>
        </DialogTitle>

        <DialogContent>
          <DialogContentText sx={{ fontSize: '13px', color: '#64748b' }}>
            Are you sure you want to delete this blog? Once deleted, this
            blog will be permanently removed.
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            onClick={() => setOpenConfirm(false)}
            className="!normal-case !font-bold !text-slate-600 !rounded-xl"
          >
            Cancel
          </Button>

          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            className="!normal-case !font-bold !rounded-xl !px-5 !shadow-none"
          >
            Delete Blog
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default BlogList;
