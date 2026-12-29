
import React, { useContext, useEffect, useMemo, useState } from "react";
import Checkbox from "@mui/material/Checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Avatar,
  Chip,
  CircularProgress,
} from "@mui/material";
import { deleteData, fetchDataFromApi } from "../../utils/api";
import { MyContext } from "../../App";
import SearchBox from "../../Components/SearchBox";
import { MdLocalPhone } from "react-icons/md";
import { SlCalender } from "react-icons/sl";
import { GoTrash } from "react-icons/go";
import { FiUsers, FiUser, FiSearch } from "react-icons/fi";

const Users = () => {
  const context = useContext(MyContext);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [userData, setUserData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sortedIds, setSortedIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [openConfirm, setOpenConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteMode, setDeleteMode] = useState("single");
  const [isDeleting, setIsDeleting] = useState(false);

  const getUsers = async () => {
    try {
      setIsLoading(true);

      const res = await fetchDataFromApi("/auth/getAllUser");
      setUserData(Array.isArray(res?.users) ? res.users : []);
    } catch (error) {
      console.error("Get users error:", error);
      context.openAlertBox("error", "Users load করতে সমস্যা হয়েছে");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return userData;

    return userData.filter((user) =>
      user?._id?.toLowerCase().includes(query) ||
      user?.name?.toLowerCase().includes(query) ||
      String(user?.mobile || "").includes(query) ||
      user?.createdAt?.toLowerCase().includes(query)
    );
  }, [userData, searchQuery]);

  const handleSelectAll = (e) => {
    const isChecked = e.target.checked;

    const visibleIds = filteredUsers.map((user) => user._id);

    setUserData((prev) =>
      prev.map((user) =>
        visibleIds.includes(user._id)
          ? { ...user, checked: isChecked }
          : user
      )
    );

    setSortedIds((prev) => {
      if (isChecked) {
        return [...new Set([...prev, ...visibleIds])];
      }

      return prev.filter((id) => !visibleIds.includes(id));
    });
  };

  const handleCheckedboxChange = (id) => {
    setUserData((prev) =>
      prev.map((user) =>
        user._id === id
          ? { ...user, checked: !user.checked }
          : user
      )
    );

    setSortedIds((prev) => {
      const user = userData.find((item) => item._id === id);

      return user?.checked
        ? prev.filter((item) => item !== id)
        : [...prev, id];
    });
  };

  const isAllSelected =
    filteredUsers.length > 0 &&
    filteredUsers.every((user) => user.checked);

  const isSomeSelected =
    filteredUsers.some((user) => user.checked) && !isAllSelected;

  const handleOpenConfirm = (id = null, mode = "single") => {
    setDeleteId(id);
    setDeleteMode(mode);
    setOpenConfirm(true);
  };

  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);

      if (deleteMode === "single" && deleteId) {
        await deleteData(`/auth/${deleteId}`);
        setSortedIds((prev) => prev.filter((id) => id !== deleteId));
      }

      if (deleteMode === "multiple" && sortedIds.length > 0) {
        for (const id of sortedIds) {
          await deleteData(`/auth/${id}`);
        }

        setSortedIds([]);
      }

      context.openAlertBox(
        "success",
        deleteMode === "multiple"
          ? "Selected users deleted successfully"
          : "User deleted successfully"
      );

      setOpenConfirm(false);
      await getUsers();
    } catch (error) {
      console.error("Delete user error:", error);
      context.openAlertBox("error", "User delete করতে সমস্যা হয়েছে");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(Number(event.target.value));
    setPage(0);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="w-full py-5 px-2 sm:px-4 lg:px-6">

      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <FiUsers size={19} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
              Users Management
            </h1>
          </div>

          <p className="text-sm text-gray-500">
            Manage and monitor all registered customers.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <FiUser size={20} />
          </div>

          <div>
            <p className="text-xs text-gray-500">Total Users</p>
            <h3 className="text-xl font-bold text-gray-800">
              {userData.length}
            </h3>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

        {/* Toolbar */}
        <div className="p-4 sm:p-5 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">

          <div>
            <h2 className="text-base font-bold text-gray-800">
              All Customers
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {filteredUsers.length} users found
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">

            {sortedIds.length > 0 && (
              <Button
                variant="contained"
                color="error"
                size="small"
                startIcon={<GoTrash />}
                onClick={() => handleOpenConfirm(null, "multiple")}
                sx={{
                  borderRadius: "9px",
                  textTransform: "none",
                  fontWeight: 600,
                  boxShadow: "none",
                  minHeight: "40px",
                }}
              >
                Delete Selected ({sortedIds.length})
              </Button>
            )}

            <div className="min-w-[220px]">
              <SearchBox
                searchQuery={searchQuery}
                setSearchQuery={(value) => {
                  setSearchQuery(value);
                  setPage(0);
                }}
                resetPage={() => setPage(0)}
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <TableContainer sx={{ width: "100%", overflowX: "auto" }}>
          <Table sx={{ minWidth: 750 }}>

            <TableHead>
              <TableRow sx={{ backgroundColor: "#f8fafc" }}>

                <TableCell sx={{ width: 55 }}>
                  <Checkbox
                    size="small"
                    checked={isAllSelected}
                    indeterminate={isSomeSelected}
                    onChange={handleSelectAll}
                  />
                </TableCell>

                <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>
                  USER
                </TableCell>

                <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>
                  PHONE NUMBER
                </TableCell>

                <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>
                  JOINING DATE
                </TableCell>

                <TableCell
                  align="center"
                  sx={{ fontWeight: 700, color: "#64748b" }}
                >
                  ACTION
                </TableCell>

              </TableRow>
            </TableHead>

            <TableBody>

              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                    <CircularProgress size={30} />
                    <p className="text-sm text-gray-500 mt-3">
                      Loading users...
                    </p>
                  </TableCell>
                </TableRow>
              ) : filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
                    <div className="flex flex-col items-center gap-2">
                      <FiSearch size={30} className="text-gray-300" />
                      <p className="font-semibold text-gray-600">
                        No users found
                      </p>
                      <p className="text-xs text-gray-400">
                        Try another search keyword.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((user) => (
                    <TableRow
                      key={user._id}
                      hover
                      sx={{
                        "& td": {
                          borderBottom: "1px solid #f1f5f9",
                        },
                        "&:hover": {
                          backgroundColor: "#fffaf7",
                        },
                      }}
                    >

                      <TableCell>
                        <Checkbox
                          size="small"
                          checked={user.checked === true}
                          onChange={() => handleCheckedboxChange(user._id)}
                        />
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar
                            src={user?.avatar || "/user.png"}
                            imgProps={{
                              onError: (e) => {
                                e.currentTarget.src = "/user.png";
                              },
                            }}
                            sx={{
                              width: 43,
                              height: 43,
                              border: "2px solid #f1f5f9",
                            }}
                          />

                          <div>
                            <p className="font-semibold text-gray-800 text-sm">
                              {user?.name || "Unknown User"}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              ID: {user?._id?.slice(-8)}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2 text-gray-600 text-sm">
                          <MdLocalPhone className="text-orange-500 text-lg" />
                          {user?.mobile || "N/A"}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2">
                          <SlCalender className="text-blue-500" />
                          <span className="text-sm text-gray-600">
                            {formatDate(user?.createdAt)}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell align="center">
                        <Button
                          onClick={() =>
                            handleOpenConfirm(user._id, "single")
                          }
                          sx={{
                            minWidth: 36,
                            width: 36,
                            height: 36,
                            borderRadius: "10px",
                            backgroundColor: "#fff1f2",
                            color: "#e11d48",
                            "&:hover": {
                              backgroundColor: "#ffe4e6",
                            },
                          }}
                        >
                          <GoTrash size={16} />
                        </Button>
                      </TableCell>

                    </TableRow>
                  ))
              )}

            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <div className="border-t border-gray-100">
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50, 100]}
            component="div"
            count={filteredUsers.length}
            rowsPerPage={rowsPerPage}
            page={Math.min(
              page,
              Math.max(0, Math.ceil(filteredUsers.length / rowsPerPage) - 1)
            )}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{
              "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
                fontSize: "12px",
                color: "#64748b",
              },
            }}
          />
        </div>

      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openConfirm}
        onClose={() => !isDeleting && setOpenConfirm(false)}
        PaperProps={{
          sx: {
            borderRadius: "16px",
            padding: "8px",
            width: "100%",
            maxWidth: "400px",
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Confirm Delete
        </DialogTitle>

        <DialogContent>
          <DialogContentText sx={{ fontSize: "14px" }}>
            আপনি কি নিশ্চিত যে{" "}
            {deleteMode === "multiple"
              ? `${sortedIds.length} জন নির্বাচিত ইউজার`
              : "এই ইউজার"}{" "}
            ডিলিট করতে চান? এই কাজটি আর ফিরিয়ে আনা যাবে না।
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ padding: "12px 20px 16px" }}>
          <Button
            onClick={() => setOpenConfirm(false)}
            disabled={isDeleting}
            sx={{ textTransform: "none", color: "#64748b" }}
          >
            Cancel
          </Button>

          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            disabled={isDeleting}
            startIcon={
              isDeleting ? (
                <CircularProgress size={15} color="inherit" />
              ) : (
                <GoTrash />
              )
            }
            sx={{
              borderRadius: "9px",
              textTransform: "none",
              boxShadow: "none",
            }}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

    </div>
  );
};

export default Users;