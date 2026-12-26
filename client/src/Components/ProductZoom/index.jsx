
import React, { useRef, useState, useEffect, useMemo } from "react";
import InnerImageZoom from "react-inner-image-zoom";
import "react-inner-image-zoom/lib/InnerImageZoom/styles.css";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation } from "swiper/modules";

const ProductZoom = (props) => {
  const images = useMemo(
    () =>
      Array.isArray(props?.images)
        ? [...new Set(props.images.filter(
            (image) => typeof image === "string" && image.trim()
          ))]
        : [],
    [props?.images]
  );

  const [slideIndex, setSlideIndex] = useState(0);

  const zoomSliderBig = useRef(null);
  const zoomSliderSml = useRef(null);

  // RESET IMAGE WHEN PRODUCT CHANGES
  useEffect(() => {
    setSlideIndex(0);

    zoomSliderBig.current?.swiper?.slideTo(0, 0);
    zoomSliderSml.current?.swiper?.slideTo(0, 0);
  }, [images]);

  // VARIANT IMAGE CHANGE
  useEffect(() => {
    if (!images.length || !props?.selectedImage) return;

    const index = images.findIndex(
      (image) => image === props.selectedImage
    );

    if (index === -1) return;

    setSlideIndex(index);

    zoomSliderBig.current?.swiper?.slideTo(index, 300);
    zoomSliderSml.current?.swiper?.slideTo(index, 300);
  }, [props?.selectedImage, images]);

  // THUMBNAIL CLICK
  const goto = (index) => {
    setSlideIndex(index);

    zoomSliderBig.current?.swiper?.slideTo(index, 300);
    zoomSliderSml.current?.swiper?.slideTo(index, 300);
  };

  if (!images.length) return null;

  return (
    <div className="w-full min-w-0 mb-3 sm:mb-5">

      {/* MAIN IMAGE */}
      <div className="zoomContainer w-full min-w-0 overflow-hidden rounded-xl bg-white">

        <Swiper
          ref={zoomSliderBig}
          slidesPerView={1}
          spaceBetween={0}
          onSlideChange={(swiper) => {
            setSlideIndex(swiper.activeIndex);

            zoomSliderSml.current?.swiper?.slideTo(
              swiper.activeIndex
            );
          }}
        >
          {images.map((item, index) => (
            <SwiperSlide key={`${item}-${index}`}>
              <div className="w-full overflow-hidden">
                <InnerImageZoom
                  zoomType="hover"
                  zoomScale={1}
                  src={item}
                  className="w-full"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

      </div>

      {/* THUMBNAILS */}
      {images.length > 1 && (
        <div className="w-full min-w-0 mt-3 sm:mt-4 px-1">

          <Swiper
            ref={zoomSliderSml}
            direction="horizontal"
            slidesPerView="auto"
            spaceBetween={8}
            navigation={images.length > 4}
            modules={[Navigation]}
            watchOverflow={true}
            className="productslidezoom !w-full !overflow-hidden"
            breakpoints={{
              0: {
                spaceBetween: 7,
              },
              640: {
                spaceBetween: 10,
              },
            }}
          >
            {images.map((item, index) => (
              <SwiperSlide
                key={`${item}-${index}`}
                className="!w-[64px] sm:!w-[76px] md:!w-[82px]"
              >
                <button
                  type="button"
                  onClick={() => goto(index)}
                  aria-label={`View product image ${index + 1}`}
                  aria-current={slideIndex === index}
                  className={`block w-full aspect-square rounded-lg overflow-hidden border-2 transition-all bg-white ${
                    slideIndex === index
                      ? "border-[#FC8934] shadow-sm"
                      : "border-gray-200 hover:border-orange-300"
                  }`}
                >
                  <img
                    src={item}
                    alt={`Product ${index + 1}`}
                    loading="lazy"
                    className="block w-full h-full object-contain p-1"
                  />
                </button>
              </SwiperSlide>
            ))}
          </Swiper>

        </div>
      )}

    </div>
  );
};

export default ProductZoom;
