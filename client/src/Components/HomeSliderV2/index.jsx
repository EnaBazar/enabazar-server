
import React, { useContext, useMemo } from "react";
import { Swiper, SwiperSlide } from "swiper/react";

import {
  EffectFade,
  Pagination,
  Navigation,
  Autoplay,
} from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { MyContext } from "../../App";
import { Link } from "react-router-dom";

const HomeSliderV2 = ({ data = [] }) => {
  const context = useContext(MyContext);

  const slides = useMemo(() => {
    if (!Array.isArray(data)) return [];

    return data.filter(
      (item) =>
        item?.isDisplayOnHomeBanner === true &&
        (item?.bannerimages?.[0] || item?.image)
    );
  }, [data]);

  const isDesktop = (context?.windowWidth || 0) >= 992;

  if (!slides.length) return null;

  return (
    <section className="ib-product-hero">
      <Swiper
        loop={slides.length > 1}
        autoplay={
          slides.length > 1
            ? {
                delay: 3500,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
            : false
        }
        speed={700}
        slidesPerView={1}
        spaceBetween={0}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        pagination={{ clickable: true }}
        navigation={isDesktop && slides.length > 1}
        modules={[
          EffectFade,
          Pagination,
          Navigation,
          Autoplay,
        ]}
        className="sliderHome ib-product-hero-swiper"
      >
        {slides.map((item, index) => {
          const image =
            item?.bannerimages?.[0] || item?.image;

          const price = Number(item?.price) || 0;
          const oldPrice = Number(item?.oldPrice) || 0;

          const hasDiscount =
            oldPrice > price && price > 0;

          const discountPercent = hasDiscount
            ? Math.round(
                ((oldPrice - price) / oldPrice) * 100
              )
            : 0;

          return (
            <SwiperSlide key={item?._id || index}>
              <Link
                to={`/product/${item?._id}`}
                className="ib-product-hero-slide"
              >
                <img
                  src={image}
                  alt={item?.name || "InaBazar Featured Product"}
                  className="ib-product-hero-image"
                  loading={index === 0 ? "eager" : "lazy"}
                />

                <div className="ib-product-hero-shade" />

                <div className="ib-product-hero-copy">
            
                 <h2 className="banner-title">
  {item?.bannerTitlename || "বিশেষ পণ্য"}
</h2>

                

                  {price > 0 && (
                    <div className="ib-product-hero-price">
                      <span className="ib-price-current">
                        ৳{price.toLocaleString("en-BD")}
                      </span>

                      {hasDiscount && (
                        <>
                          <span className="ib-price-old">
                            ৳{oldPrice.toLocaleString("en-BD")}
                          </span>

                          <span className="ib-price-discount">
                            {discountPercent}% ছাড়
                          </span>
                        </>
                      )}
                    </div>
                  )}

                  <span className="ib-hero-cta">
                    এখনই কিনুন
                    <span> →</span>
                  </span>
                </div>

                {hasDiscount && (
                  <span className="ib-product-sale-badge">
                    {discountPercent}% OFF
                  </span>
                )}
              </Link>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </section>
  );
};

export default HomeSliderV2;
