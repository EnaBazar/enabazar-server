
import React, { useContext, useEffect, useRef, useState } from "react";
import Button from "@mui/material/Button";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Collapse } from "react-collapse";

import { RxDashboard } from "react-icons/rx";
import { FaRegImage } from "react-icons/fa";
import { FiUsers } from "react-icons/fi";
import { RiProductHuntLine } from "react-icons/ri";
import { TbCategory } from "react-icons/tb";
import { IoMdLogOut } from "react-icons/io";
import { IoBagCheckOutline } from "react-icons/io5";
import { FaAngleDown } from "react-icons/fa6";
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { TbTruckDelivery } from "react-icons/tb";
import { MyContext } from "../../Context/MyContext";
import { fetchDataFromApi } from "../../utils/api";

// Reusable menu group
const MenuGroup = ({
  title,
  icon,
  index,
  activeIndex,
  onToggle,
  children,
}) => {
  const isOpen = activeIndex === index;

  return (
    <li className="mb-1">
      <Button
        fullWidth
        onClick={() => onToggle(index)}
        className={`!flex !justify-start !gap-3 !px-3 !py-2.5
        !rounded-xl !normal-case !text-[13px] !font-semibold
        !transition-all duration-200
        ${
          isOpen
            ? "!bg-orange-50 !text-[#f47b20]"
            : "!text-slate-600 hover:!bg-slate-100"
        }`}
      >
        <span className="text-[18px]">{icon}</span>
        <span>{title}</span>

        <FaAngleDown
          className={`ml-auto text-[12px] transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </Button>

      <Collapse isOpened={isOpen}>
        <ul className="mt-1 ml-5 pl-3 border-l-2 border-orange-100">
          {children}
        </ul>
      </Collapse>
    </li>
  );
};

// Reusable submenu link
const SubMenuLink = ({ to, children, onNavigate }) => {
  const location = useLocation();
  const active = location.pathname.toLowerCase() === to.toLowerCase();

  return (
    <li className="mb-1">
      <Link
        to={to}
        onClick={onNavigate}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[12px]
        font-medium transition-all duration-200
        ${
          active
            ? "bg-orange-50 text-[#f47b20]"
            : "text-slate-500 hover:bg-slate-50 hover:text-[#f47b20]"
        }`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            active ? "bg-[#f47b20]" : "bg-slate-300"
          }`}
        />
        {children}
      </Link>
    </li>
  );
};

// Reusable submenu action
const SubMenuAction = ({ children, onClick }) => (
  <li className="mb-1">
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg
      text-[12px] font-medium text-slate-500
      hover:bg-slate-50 hover:text-[#f47b20] transition-all"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
      {children}
    </button>
  </li>
);

// Reusable main link
const MainLink = ({ to, icon, children, onNavigate }) => {
  const location = useLocation();
  const active = location.pathname.toLowerCase() === to.toLowerCase();

  return (
    <li className="mb-1">
      <Link to={to} onClick={onNavigate}>
        <Button
          fullWidth
          className={`!flex !justify-start !gap-3 !px-3 !py-2.5
          !rounded-xl !normal-case !text-[13px] !font-semibold
          !transition-all duration-200
          ${
            active
              ? "!bg-[#f47b20] !text-white !shadow-md !shadow-orange-200"
              : "!text-slate-600 hover:!bg-slate-100"
          }`}
        >
          <span className="text-[18px]">{icon}</span>
          <span>{children}</span>
        </Button>
      </Link>
    </li>
  );
};

const Sidebar = () => {
  const context = useContext(MyContext);
  const navigate = useNavigate();

  const sidebarRef = useRef(null);

  const [submenuIndex, setSubmenuIndex] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isOpenSubMenu = (index) => {
    setSubmenuIndex((prev) => (prev === index ? null : index));
  };

  // Close sidebar after navigation on mobile
  const handleNavigation = () => {
    if (context.windowWidth < 992) {
      context.setIsToggleSidebar(false);
    }
  };

  // Outside click auto close on mobile
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        context.windowWidth < 992 &&
        context.isToggleSidebar &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target)
      ) {
        context.setIsToggleSidebar(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, [context.windowWidth, context.isToggleSidebar, context.setIsToggleSidebar]);

  // Open fullscreen panel
  const openPanel = (model) => {
    context.setIsOpenFullScreenPanel({
      open: true,
      model,
    });

    handleNavigation();
  };

  // Logout
  const logout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await fetchDataFromApi(
        `/auth/logout?token=${localStorage.getItem("accesstoken")}`,
        { withCredentials: true }
      );
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("accesstoken");
      localStorage.removeItem("refreshtoken");

      context.setUserData(null);
      context.setIsLogin(false);

      setIsLoggingOut(false);
      navigate("/login", { replace: true });
    }
  };

  return (
    <aside
      ref={sidebarRef}
      className="sidebar top-0 left-0 z-50 h-full
      bg-white border-r border-slate-200
      py-4 px-3 shadow-sm"
    >
      {/* Logo Header */}
      <div className="px-3 pb-5 mb-4 border-b border-slate-100">
        <Link
          to="/dashboard"
          onClick={handleNavigation}
          className="flex items-center justify-center"
        >
          <img
            src="/logo.png"
            alt="Admin Logo"
            className="max-w-[155px] max-h-[55px] object-contain"
          />
        </Link>

        <div className="mt-4">
          <p className="text-[10px] font-bold uppercase tracking-[2px] text-slate-400">
            Main Menu
          </p>
          <p className="text-[12px] text-slate-500 mt-1">
            Manage your store
          </p>
        </div>
      </div>

      <ul className="space-y-1">

        {/* Dashboard */}
        <MainLink
          to="/dashboard"
          icon={<RxDashboard />}
          onNavigate={handleNavigation}
        >
          Dashboard
        </MainLink>

        {/* Home Slides */}
        <MenuGroup
          title="Home Slides"
          icon={<FaRegImage />}
          index={1}
          activeIndex={submenuIndex}
          onToggle={isOpenSubMenu}
        >
          <SubMenuLink to="/homeSliderlist" onNavigate={handleNavigation}>
            Home Banners List
          </SubMenuLink>

          <SubMenuAction onClick={() => openPanel("AddHomeSlide")}>
            Add Home Banner Slide
          </SubMenuAction>
        </MenuGroup>

        {/* Users */}
        <MainLink
          to="/users"
          icon={<FiUsers />}
          onNavigate={handleNavigation}
        >
          Users
        </MainLink>

        {/* User Details */}
        <MainLink
          to="/usersdetails"
          icon={<FiUsers />}
          onNavigate={handleNavigation}
        >
          Users Details
        </MainLink>

        {/* Chats */}
        <li className="mb-1">
          <Link to="/chat" onClick={handleNavigation}>
            <Button
              fullWidth
              className="!flex !justify-start !gap-3 !px-3 !py-2.5
              !rounded-xl !normal-case !text-[13px] !font-semibold
              !text-slate-600 hover:!bg-slate-100"
            >
              <IoChatbubbleEllipsesOutline className="text-[18px]" />
              <span>Chats</span>

              {context.chatUnreadCount > 0 && (
                <span className="ml-auto min-w-[21px] h-[21px]
                px-1 bg-red-500 text-white rounded-full
                flex items-center justify-center text-[10px] font-bold">
                  {context.chatUnreadCount}
                </span>
              )}
            </Button>
          </Link>
        </li>

        {/* Products */}
        <MenuGroup
          title="Products"
          icon={<RiProductHuntLine />}
          index={2}
          activeIndex={submenuIndex}
          onToggle={isOpenSubMenu}
        >
          <SubMenuLink to="/products" onNavigate={handleNavigation}>
            Product List
          </SubMenuLink>

          <SubMenuAction onClick={() => openPanel("Add Product")}>
            Product Upload
          </SubMenuAction>

          <SubMenuLink to="/product/addRams" onNavigate={handleNavigation}>
            Product Ram
          </SubMenuLink>

          <SubMenuLink to="/product/addSize" onNavigate={handleNavigation}>
            Product Size
          </SubMenuLink>

          <SubMenuLink to="/product/addWieght" onNavigate={handleNavigation}>
            Product Weight
          </SubMenuLink>
        </MenuGroup>

        {/* Categories */}
        <MenuGroup
          title="Categories"
          icon={<TbCategory />}
          index={3}
          activeIndex={submenuIndex}
          onToggle={isOpenSubMenu}
        >
          <SubMenuLink to="/Categorylist" onNavigate={handleNavigation}>
            Category List
          </SubMenuLink>

          <SubMenuAction onClick={() => openPanel("AddNewCategory")}>
            Add Category
          </SubMenuAction>

          <SubMenuLink to="/SubCategorylist" onNavigate={handleNavigation}>
            Sub Category List
          </SubMenuLink>

          <SubMenuAction onClick={() => openPanel("AddNewSubCategory")}>
            Add SubCategory
          </SubMenuAction>
        </MenuGroup>

        {/* Orders */}
        <MainLink
          to="/orders"
          icon={<IoBagCheckOutline />}
          onNavigate={handleNavigation}
        >
          Orders
        </MainLink>

        {/* Banner V1 */}
        <MenuGroup
          title="Banners V1"
          icon={<FaRegImage />}
          index={5}
          activeIndex={submenuIndex}
          onToggle={isOpenSubMenu}
        >
          <SubMenuLink to="/bannerV1/list" onNavigate={handleNavigation}>
            Banner V1 List
          </SubMenuLink>

          <SubMenuAction onClick={() => openPanel("Add BannerV1")}>
            Add Banner V1
          </SubMenuAction>
        </MenuGroup>

        {/* Banner V2 */}
        <MenuGroup
          title="Banners V2"
          icon={<FaRegImage />}
          index={7}
          activeIndex={submenuIndex}
          onToggle={isOpenSubMenu}
        >
          <SubMenuLink to="/bannerV2/list" onNavigate={handleNavigation}>
            Banner V2 List
          </SubMenuLink>

          <SubMenuAction onClick={() => openPanel("Add BannerV2")}>
            Add Banner V2
          </SubMenuAction>
        </MenuGroup>

        {/* Banner V3 */}
        <MenuGroup
          title="Banners V3"
          icon={<FaRegImage />}
          index={8}
          activeIndex={submenuIndex}
          onToggle={isOpenSubMenu}
        >
          <SubMenuLink to="/bannerV3/list" onNavigate={handleNavigation}>
            Banner V3 List
          </SubMenuLink>

          <SubMenuAction onClick={() => openPanel("Add BannerV3")}>
            Add Banner V3
          </SubMenuAction>
        </MenuGroup>

        {/* Blogs */}
        <MenuGroup
          title="Blogs"
          icon={<RiProductHuntLine />}
          index={6}
          activeIndex={submenuIndex}
          onToggle={isOpenSubMenu}
        >
          <SubMenuLink to="/blog/list" onNavigate={handleNavigation}>
            Blog List
          </SubMenuLink>

          <SubMenuAction onClick={() => openPanel("add Blog")}>
            Add Blog
          </SubMenuAction>
        </MenuGroup>

        {/* Reports */}
        <MainLink
          to="/report"
          icon={<IoBagCheckOutline />}
          onNavigate={handleNavigation}
        >
          Reports
        </MainLink>


        {/* Delivery Settings */}
        <MainLink
          to="/delivery-settings"
          icon={<TbTruckDelivery />}
          onNavigate={handleNavigation}
        >
          Delivery Settings
        </MainLink>

        {/* Sales */}
        <MainLink
          to="/salles"
          icon={<IoBagCheckOutline />}
          onNavigate={handleNavigation}
        >
          Sales
        </MainLink>

      </ul>

      {/* Logout */}
      <div className="mt-6 pt-4 border-t border-slate-100">
        <Button
          fullWidth
          disabled={isLoggingOut}
          onClick={logout}
          className="!flex !justify-start !gap-3 !px-3 !py-2.5
          !rounded-xl !normal-case !text-[13px] !font-semibold
          !text-red-500 hover:!bg-red-50"
        >
          <IoMdLogOut className="text-[19px]" />
          {isLoggingOut ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </aside>
  );
};

export default Sidebar;
