
import React, { useContext } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";

import { FiUsers, FiShoppingBag, FiGrid, FiTrendingUp } from "react-icons/fi";
import { BsBoxSeam } from "react-icons/bs";
import { IoStatsChart } from "react-icons/io5";
import { MyContext } from "../../App";
import { Link } from "react-router-dom";

const DashboardBoxes = (props) => {
  const context = useContext(MyContext);

  const dashboardItems = [
    {
      title: "Total Users",
      value: props?.users ?? 0,
      icon: <FiUsers />,
      color: "blue",
      link: "/users",
      description: "Registered customers",
    },
    {
      title: "Total Orders",
      value: props?.orders ?? 0,
      icon: <FiShoppingBag />,
      color: "green",
      link: "/orders",
      description: "Orders received",
    },
    {
      title: "Total Products",
      value: props?.products ?? 0,
      icon: <BsBoxSeam />,
      color: "purple",
      link: "/products",
      description: "Available products",
    },
    {
      title: "Categories",
      value: props?.category ?? 0,
      icon: <FiGrid />,
      color: "orange",
      link: "/Categorylist",
      description: "Product categories",
    },
    {
      title: "Total Sales",
      value: props?.totalsSalesAmount ?? 0,
      icon: <FiTrendingUp />,
      color: "cyan",
      link: null,
      description: "Total sales amount",
      isSales: true,
    },
  ];

  const colorStyles = {
    blue: {
      icon: "bg-blue-50 text-blue-600",
      line: "bg-blue-500",
      hover: "group-hover:border-blue-200",
    },
    green: {
      icon: "bg-green-50 text-green-600",
      line: "bg-green-500",
      hover: "group-hover:border-green-200",
    },
    purple: {
      icon: "bg-purple-50 text-purple-600",
      line: "bg-purple-500",
      hover: "group-hover:border-purple-200",
    },
    orange: {
      icon: "bg-orange-50 text-orange-600",
      line: "bg-orange-500",
      hover: "group-hover:border-orange-200",
    },
    cyan: {
      icon: "bg-cyan-50 text-cyan-600",
      line: "bg-cyan-500",
      hover: "group-hover:border-cyan-200",
    },
  };

  const renderCard = (item, index) => {
    const style = colorStyles[item.color];

    const cardContent = (
      <div
        className={`group relative h-full min-h-[145px] overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${style.hover}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-gray-500">
              {item.title}
            </p>

            <h3 className="mt-3 text-2xl font-bold tracking-tight text-gray-800 break-words">
              {item.isSales
                ? `৳ ${item.value}`
                : item.value}
            </h3>

            <p className="mt-2 text-xs text-gray-400">
              {item.description}
            </p>
          </div>

          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${style.icon}`}
          >
            {item.icon}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs font-medium text-gray-400">
            View details
          </span>

          <IoStatsChart className="text-lg text-gray-300 transition-colors group-hover:text-blue-500" />
        </div>

        <div
          className={`absolute bottom-0 left-0 h-1 w-0 transition-all duration-300 group-hover:w-full ${style.line}`}
        />
      </div>
    );

    return (
      <SwiperSlide key={item.title}>
        {item.link ? (
          <Link to={item.link} className="block h-full">
            {cardContent}
          </Link>
        ) : (
          cardContent
        )}
      </SwiperSlide>
    );
  };

  return (
    <div className="dashboardBoxesSlider relative w-full">
      <Swiper
        spaceBetween={16}
        slidesPerView={1}
        navigation={context?.windowWidth >= 992}
        modules={[Navigation]}
        breakpoints={{
          320: { slidesPerView: 1.15, spaceBetween: 12 },
          480: { slidesPerView: 2, spaceBetween: 14 },
          768: { slidesPerView: 3, spaceBetween: 16 },
          1024: { slidesPerView: 4, spaceBetween: 16 },
          1280: { slidesPerView: 5, spaceBetween: 16 },
        }}
        className="!pb-3 !px-1"
      >
        {dashboardItems.map((item, index) =>
          renderCard(item, index)
        )}
      </Swiper>
    </div>
  );
};

export default DashboardBoxes;
