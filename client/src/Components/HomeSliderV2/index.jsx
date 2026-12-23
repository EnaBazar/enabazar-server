import React, { useContext, useMemo } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { EffectFade, Pagination, Navigation, Autoplay } from "swiper/modules";
import { MyContext } from "../../App";
import { Link } from "react-router-dom";

const HomeSliderV2 = ({ data = [] }) => {
  const context = useContext(MyContext);
  const slides = useMemo(
    () => (Array.isArray(data) ? data.filter((item) => item?.isDisplayOnHomeBanner === true && (item?.bannerimages?.[0] || item?.image)) : []),
    [data]
  );

  if (!slides.length) return null;

  return (
    <div className="ib-product-hero">
      <Swiper
        loop={slides.length > 1}
        autoplay={slides.length > 1 ? { delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true } : false}
        spaceBetween={0}
        effect="fade"
        pagination={{ clickable: true }}
        navigation={context?.windowWidth >= 992 && slides.length > 1}
        modules={[EffectFade, Pagination, Navigation, Autoplay]}
        className="sliderHome ib-product-hero-swiper"
      >
        {slides.map((item, index) => {
          const image = item?.bannerimages?.[0] || item?.image;
          return (
            <SwiperSlide key={item?._id || index}>
              <Link to={`/product/${item?._id}`} className="ib-product-hero-slide">
                <img src={image} alt={item?.name || "Featured product"} loading={index === 0 ? "eager" : "lazy"} />
                <div className="ib-product-hero-shade" />
                <div className="ib-product-hero-copy">
                  {item?.bannerTitlename && <span className="ib-product-kicker">{item.bannerTitlename}</span>}
                  <h2>{item?.name || "বিশেষ পণ্য"}</h2>
                  <p>Starting at <strong>৳{item?.discount || item?.price || ""}</strong></p>
                  <span className="ib-hero-cta">এখনই কিনুন <span>→</span></span>
                </div>
              </Link>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
};

export default HomeSliderV2;
