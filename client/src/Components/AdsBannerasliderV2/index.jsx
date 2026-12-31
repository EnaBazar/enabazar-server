
import React, { useContext, useMemo } from "react";
import { Swiper, SwiperSlide } from "swiper/react";

import {
  Navigation,
  Pagination,
  Autoplay,
  A11y,
} from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { MyContext } from "../../App";
import BannerBoxV4 from "../BannarBoxV4";

const AdsBannerSliderV2 = ({ data = [] }) => {
  const context = useContext(MyContext);

  const banners = useMemo(() => {
    if (!Array.isArray(data)) return [];

    return data.filter(
      (item) => item?.images?.[0] || item?.image
    );
  }, [data]);

  const isDesktop = (context?.windowWidth || 0) >= 992;

  if (!banners.length) return null;

  return (
    <section className="ib-ads-slider-section w-full">
      <div className="ib-ads-slider-container">
        <Swiper
          loop={banners.length > 1}
          speed={650}
          slidesPerView={1}
          spaceBetween={12}
          watchOverflow
          grabCursor
          centeredSlides={false}
          autoplay={
            banners.length > 1
              ? {
                  delay: 3500,
                  disableOnInteraction: false,
                  pauseOnMouseEnter: true,
                }
              : false
          }
          breakpoints={{
            480: {
              slidesPerView: 1,
              spaceBetween: 12,
            },
            768: {
              slidesPerView: 2,
              spaceBetween: 16,
            },
            1024: {
              slidesPerView: 3,
              spaceBetween: 20,
            },
          }}
          navigation={
            isDesktop && banners.length > 1
          }
          pagination={
            banners.length > 1
              ? {
                  clickable: true,
                  dynamicBullets: true,
                }
              : false
          }
          modules={[
            Navigation,
            Pagination,
            Autoplay,
            A11y,
          ]}
          className="ib-ads-swiper"
        >
          {banners.map((item, index) => (
            <SwiperSlide
              key={item?._id || index}
              className="ib-ads-slide"
            >
              <div className="ib-ads-card">
                <BannerBoxV4
                  info={item?.alignInfo}
                  image={item?.images?.[0] || item?.image}
                  item={item}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

export default AdsBannerSliderV2;
