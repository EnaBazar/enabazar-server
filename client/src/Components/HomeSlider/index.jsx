
import React, { useContext } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { MyContext } from "../../App";

const HomeSlider = ({ data = [] }) => {
  const context = useContext(MyContext);

  if (!data || data.length === 0) return null;

  return (
    <section className="homeslider relative z-10 py-2 lg:py-4">
<div className="w-full mx-auto px-1 sm:px-2">
        <Swiper
          spaceBetween={0}
          slidesPerView={1}
          loop={data.length > 1}
          speed={800}
          autoplay={{
            delay: 3000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          pagination={{ clickable: true }}
          navigation={context?.windowWidth >= 992}
          modules={[Autoplay, Pagination, Navigation]}
          className="sliderHome premium-home-slider"
        >
          {data.map((item, index) => (
            <SwiperSlide key={item?._id || index}>
              <div className="w-full overflow-hidden rounded-xl lg:rounded-2xl shadow-md bg-transparent">
                <img
                  src={item?.images?.[0]}
                  alt={`InaBazar Banner ${index + 1}`}
                  className="block w-full h-auto object-contain"
                  loading={index === 0 ? "eager" : "lazy"}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <style>{`
        .premium-home-slider .swiper-pagination {
          bottom: 12px !important;
        }

        .premium-home-slider .swiper-pagination-bullet {
          background: #ffffff;
          opacity: 0.8;
          box-shadow: 0 1px 5px rgba(0,0,0,0.4);
        }

        .premium-home-slider .swiper-pagination-bullet-active {
          width: 24px;
          border-radius: 10px;
          background: #FC8934;
          opacity: 1;
        }

        .premium-home-slider .swiper-button-prev,
        .premium-home-slider .swiper-button-next {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: rgba(255,255,255,0.95);
          color: #FC8934;
          box-shadow: 0 3px 12px rgba(0,0,0,0.12);
        }

        .premium-home-slider .swiper-button-prev:after,
        .premium-home-slider .swiper-button-next:after {
          font-size: 15px;
          font-weight: 800;
        }
      `}</style>
    </section>
  );
};

export default HomeSlider;
