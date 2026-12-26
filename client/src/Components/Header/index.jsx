
import React, { useContext, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Search from "../Search";

import Badge from "@mui/material/Badge";
import { styled } from "@mui/material/styles";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";

import {
  MdOutlineShoppingCart,
  MdHome,
  MdSearch,
  MdClose,
  MdCategory,
} from "react-icons/md";

import { IoGitCompareOutline } from "react-icons/io5";
import { FaRegHeart, FaRegUser } from "react-icons/fa6";
import { IoBagCheckOutline } from "react-icons/io5";
import { IoMdHeartEmpty } from "react-icons/io";
import { IoIosLogOut } from "react-icons/io";
import { HiOutlineMenu } from "react-icons/hi";

import Navigation from "./Navigation";
import { MyContext } from "../../App";
import { fetchDataFromApi } from "../../utils/api";


const StyledBadge = styled(Badge)(({ theme }) => ({
  "& .MuiBadge-badge": {
    right: -4,
    top: 2,
    border: `2px solid ${theme.palette.background.paper}`,
    padding: "0 4px",
    minWidth: "17px",
    height: "17px",
    fontSize: "10px",
    fontWeight: 700,
  },
}));


const Header = () => {

  const context = useContext(MyContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [anchorEl, setAnchorEl] = useState(null);
  const [isOpenCatPanel, setIsOpenCatPanel] = useState(false);

  const open = Boolean(anchorEl);

  const isDesktop = (context?.windowWidth || 0) > 992;

  const wishlistCount = context?.myListData?.length || 0;
  const cartCount = context?.cartData?.length || 0;


  // Account Menu
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };


  // Logout
  const logout = async () => {

    setAnchorEl(null);

    try {

      const res = await fetchDataFromApi(
        `/auth/logout?token=${localStorage.getItem("accesstoken")}`,
        { withCredentials: true }
      );

      if (res?.error === false) {

        context?.setIsLogin(false);

        localStorage.removeItem("accesstoken");
        localStorage.removeItem("refreshtoken");

        context?.setUserData(null);
        context?.setCartData([]);
        context?.setMyListData([]);

        navigate("/");
      }

    } catch (error) {
      console.error("Logout Error:", error);
    }
  };


  // Open Mobile Search
  const openMobileSearch = () => {
    context?.setIsOpenSearchPanel(true);
  };


  // Open Mobile Category
  const openMobileCategory = () => {
    setIsOpenCatPanel(true);
  };


  // Open Cart
  const openCart = () => {
    context?.setOpenCartPanel(true);
  };


  return (

    <>

      <header className="sticky top-0 z-[100] w-full bg-white shadow-sm">


        {/* TOP ANNOUNCEMENT */}

        <div className="overflow-hidden bg-[#FC8934] py-[7px] text-white">

          <div className="container mx-auto px-3">

            <div className="marquee w-full overflow-hidden">

              <div className="marquee-track flex w-max items-center">

                <span className="whitespace-nowrap px-5 text-[11px] font-medium tracking-wide sm:text-[12px]">

                  www.inabazarbd.com এ আপনাকে স্বাগতম |
                  বাংলাদেশের বিশ্বস্ত অনলাইন শপ |
                  সারা দেশে ক্যাশ অন ডেলিভারি |
                  ৪৮ থেকে ৭২ ঘণ্টার মধ্যে ডেলিভারি |
                  সকাল ১০টা থেকে রাত ১০টা পর্যন্ত |
                  অর্ডার করতে কল বা WhatsApp করুন: 01674847446

                </span>

                <span className="whitespace-nowrap px-5 text-[11px] font-medium tracking-wide sm:text-[12px]">

                  www.inabazarbd.com এ আপনাকে স্বাগতম |
                  বাংলাদেশের বিশ্বস্ত অনলাইন শপ |
                  সারা দেশে ক্যাশ অন ডেলিভারি |
                  ৪৮ থেকে ৭২ ঘণ্টার মধ্যে ডেলিভারি |
                  সকাল ১০টা থেকে রাত ১০টা পর্যন্ত |
                  অর্ডার করতে কল বা WhatsApp করুন: 01674847446

                </span>

              </div>

            </div>

          </div>

        </div>


        {/* MAIN HEADER */}

        <div className="border-b border-gray-100 bg-white">

          <div className="container mx-auto px-3 sm:px-4">

            <div className="flex min-h-[65px] items-center justify-between gap-2 sm:min-h-[80px]">


              {/* MOBILE MENU */}

              <div className="flex w-[38px] shrink-0 items-center lg:hidden">

                <Button
                  onClick={openMobileCategory}
                  className="!min-w-0 !rounded-full !p-2 !text-gray-800"
                  aria-label="Open menu"
                >

                  <HiOutlineMenu className="text-[27px]" />

                </Button>

              </div>


              {/* LOGO */}

              <div className="flex shrink-0 items-center">

                <Link to="/" className="flex items-center">

                  <img
                    src="/logo.png"
                    alt="InaBazar"
                    className="w-[105px] object-contain sm:w-[135px] lg:w-[155px]"
                  />

                </Link>

              </div>


              {/* DESKTOP SEARCH */}

              {isDesktop && (

                <div className="mx-5 flex-1">

                  <div className="mx-auto max-w-[550px]">

                    <Search />

                  </div>

                </div>

              )}


              {/* RIGHT SIDE */}

              <div className="flex flex-1 items-center justify-end">

                <ul className="flex items-center justify-end gap-1 sm:gap-2 lg:gap-3">


                  {/* MOBILE SEARCH */}

                  {!isDesktop && (

                    <li>

                      <IconButton
                        onClick={openMobileSearch}
                        aria-label="Search"
                        className="!text-gray-800"
                      >

                        <MdSearch className="text-[23px]" />

                      </IconButton>

                    </li>

                  )}


                  {/* LOGIN REGISTER */}

                  {!context?.isLogin ? (

                    <li className="flex items-center whitespace-nowrap">

                      <button
                        onClick={() => context?.setOpenLoginPanel(true)}
                        className="px-2 py-2 text-[12px] font-semibold text-gray-700 hover:text-[#FC8934] sm:px-3 sm:text-[14px]"
                      >
                        Login
                      </button>

                      <span className="text-gray-300">|</span>

                      <button
                        onClick={() => context?.setOpenRegisterPanel(true)}
                        className="px-2 py-2 text-[12px] font-semibold text-[#FC8934] sm:px-3 sm:text-[14px]"
                      >
                        Register
                      </button>

                    </li>

                  ) : (

                    <li>

                      <Button
                        onClick={handleClick}
                        className="!min-w-0 !rounded-full !px-1 !py-1 sm:!px-2"
                      >

                        <div className="h-[34px] w-[34px] overflow-hidden rounded-full border border-orange-100 bg-orange-50 sm:h-[39px] sm:w-[39px]">

                          <img
                            src={context?.userData?.avatar || "/user.png"}
                            alt="User"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = "/user.png";
                            }}
                            className="h-full w-full object-cover"
                          />

                        </div>

                        {isDesktop && (

                          <div className="ml-2 flex flex-col items-start">

                            <span className="max-w-[110px] truncate text-[13px] font-semibold text-gray-800">

                              {context?.userData?.name || "My Account"}

                            </span>

                            <span className="text-[11px] text-gray-500">

                              {context?.userData?.mobile || ""}

                            </span>

                          </div>

                        )}

                      </Button>


                      {/* ACCOUNT MENU */}

                      <Menu
                        anchorEl={anchorEl}
                        open={open}
                        onClose={handleClose}
                        anchorOrigin={{
                          vertical: "bottom",
                          horizontal: "right",
                        }}
                        transformOrigin={{
                          vertical: "top",
                          horizontal: "right",
                        }}
                        slotProps={{
                          paper: {
                            elevation: 3,
                            sx: {
                              mt: 1.5,
                              minWidth: 190,
                              borderRadius: "12px",
                              border: "1px solid #f3f4f6",
                              overflow: "hidden",
                            },
                          },
                        }}
                      >

                        <Link
                          to="/my-account "
                          className="block w-full"
                          onClick={handleClose}
                        >

                          <MenuItem className="!gap-3 !py-3 !text-[13px]">

                            <FaRegUser className="text-[17px] text-gray-500" />

                            My Account

                          </MenuItem>

                        </Link>


                        <Link
                          to="/oders "
                          className="block w-full"
                          onClick={handleClose}
                        >

                          <MenuItem className="!gap-3 !py-3 !text-[13px]">

                            <IoBagCheckOutline className="text-[18px] text-gray-500" />

                            Orders

                          </MenuItem>

                        </Link>


                        <Link
                          to="/my-list "
                          className="block w-full"
                          onClick={handleClose}
                        >

                          <MenuItem className="!gap-3 !py-3 !text-[13px]">

                            <IoMdHeartEmpty className="text-[18px] text-gray-500" />

                            My Wishlist

                          </MenuItem>

                        </Link>


                        <div className="my-1 border-t border-gray-100" />


                        <MenuItem
                          onClick={logout}
                          className="!gap-3 !py-3 !text-[13px] !text-red-500"
                        >

                          <IoIosLogOut className="text-[19px]" />

                          Logout

                        </MenuItem>

                      </Menu>

                    </li>

                  )}


                  {/* DESKTOP WISHLIST */}

                  {isDesktop && (

                    <li>

                      <Tooltip title="Wishlist">

                        <Link to="/my-list">

                          <IconButton className="!text-gray-700 hover:!text-[#FC8934]">

                            <StyledBadge badgeContent={wishlistCount} color="secondary">

                              <FaRegHeart className="text-[20px]" />

                            </StyledBadge>

                          </IconButton>

                        </Link>

                      </Tooltip>

                    </li>

                  )}


                  {/* DESKTOP COMPARE */}

                  {isDesktop && (

                    <li>

                      <Tooltip title="Compare">

                        <IconButton className="!text-gray-700 hover:!text-[#FC8934]">

                          <StyledBadge badgeContent={1} color="secondary">

                            <IoGitCompareOutline className="text-[21px]" />

                          </StyledBadge>

                        </IconButton>

                      </Tooltip>

                    </li>

                  )}


                  {/* CART */}

                  <li>

                    <Tooltip title="Shopping Cart">

                      <IconButton
                        onClick={openCart}
                        className="!text-gray-800 hover:!text-[#FC8934]"
                      >

                        <StyledBadge badgeContent={cartCount} color="secondary">

                          <MdOutlineShoppingCart className="text-[23px]" />

                        </StyledBadge>

                      </IconButton>

                    </Tooltip>

                  </li>

                </ul>

              </div>

            </div>

          </div>

        </div>


        {/* MOBILE SEARCH OVERLAY */}

        {!isDesktop && (

          <div
            className={`fixed inset-0 z-[200] transition-all duration-300 lg:hidden ${
              context?.isOpenSearchPanel
                ? "visible opacity-100"
                : "invisible opacity-0"
            }`}
          >

            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => context?.setIsOpenSearchPanel(false)}
            />


            <div
              className={`absolute left-0 top-0 w-full bg-white p-4 shadow-xl transition-transform duration-300 ${
                context?.isOpenSearchPanel
                  ? "translate-y-0"
                  : "-translate-y-full"
              }`}
            >

              <div className="mb-3 flex items-center justify-between">

                <span className="text-[15px] font-bold text-gray-800">

                  Search Products

                </span>

                <button
                  onClick={() => context?.setIsOpenSearchPanel(false)}
                  className="rounded-full bg-gray-100 p-2 text-gray-700"
                >

                  <MdClose className="text-[20px]" />

                </button>

              </div>

              <Search />

            </div>

          </div>

        )}


        {/* DESKTOP NAVIGATION */}

        <div className="hidden lg:block">

          <Navigation
            setisOpenCatPanel={setIsOpenCatPanel}
            isOpenCatPanel={isOpenCatPanel}
          />

        </div>


      </header>


      {/* MOBILE FIXED BOTTOM MENU */}

      <nav className="fixed bottom-0 left-0 z-[150] w-full border-t border-gray-200 bg-white shadow-[0_-4px_15px_rgba(0,0,0,0.08)] lg:hidden">

        <div className="grid h-[65px] grid-cols-5 items-center px-1">


          {/* HOME */}

          <Link
            to="/"
            className={`flex h-full flex-col items-center justify-center gap-[3px] transition ${
              location.pathname === "/"
                ? "text-[#FC8934]"
                : "text-gray-500"
            }`}
          >

            <MdHome className="text-[23px]" />

            <span className="text-[10px] font-semibold">
              Home
            </span>

          </Link>


          {/* CATEGORY */}

          <button
            onClick={openMobileCategory}
            className="flex h-full flex-col items-center justify-center gap-[3px] text-gray-500 transition active:text-[#FC8934]"
          >

            <MdCategory className="text-[23px]" />

            <span className="text-[10px] font-semibold">
              Category
            </span>

          </button>


          {/* SEARCH */}

          <button
            onClick={openMobileSearch}
            className="flex h-full flex-col items-center justify-center gap-[3px] text-gray-500 transition active:text-[#FC8934]"
          >

            <MdSearch className="text-[24px]" />

            <span className="text-[10px] font-semibold">
              Search
            </span>

          </button>


          {/* WISHLIST */}

          <Link
            to="/my-list"
            className={`relative flex h-full flex-col items-center justify-center gap-[3px] transition ${
              location.pathname.includes("my-list")
                ? "text-[#FC8934]"
                : "text-gray-500"
            }`}
          >

            <StyledBadge badgeContent={wishlistCount} color="secondary">

              <FaRegHeart className="text-[21px]" />

            </StyledBadge>

            <span className="text-[10px] font-semibold">
              Wishlist
            </span>

          </Link>


          {/* CART */}

          <button
            onClick={openCart}
            className="flex h-full flex-col items-center justify-center gap-[3px] text-gray-500 transition active:text-[#FC8934]"
          >

            <StyledBadge badgeContent={cartCount} color="secondary">

              <MdOutlineShoppingCart className="text-[23px]" />

            </StyledBadge>

            <span className="text-[10px] font-semibold">
              Cart
            </span>

          </button>


        </div>

      </nav>


    </>

  );

};


export default Header;
