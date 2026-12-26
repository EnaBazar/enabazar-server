
import React, { useRef, useState, useEffect } from "react";
import InnerImageZoom from "react-inner-image-zoom";
import "react-inner-image-zoom/lib/InnerImageZoom/styles.css";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation } from "swiper/modules";

const ProductZoom = (props) => {
  const images = Array.isArray(props?.images) ? props.images : [];

  const [slideIndex, setSlideIndex] = useState(0);

  const zoomSliderBig = useRef(null);
  const zoomSliderSml = useRef(null);

  // Variant select করলে শুধু Main Image পরিবর্তন হবে
useEffect(() => {
  if (!images.length || !props?.selectedImage) return;

  const index = images.findIndex(
    (image) => image === props.selectedImage
  );

  if (index === -1) return;

  setSlideIndex(index);

  if (zoomSliderBig.current?.swiper) {
    zoomSliderBig.current.swiper.slideTo(index, 300);
  }

  if (zoomSliderSml.current?.swiper) {
    zoomSliderSml.current.swiper.slideTo(index, 300);
  }
}, [props?.selectedImage, images]);

  // Thumbnail click
  const goto = (index) => {
    setSlideIndex(index);

    zoomSliderBig.current?.swiper?.slideTo(index);
    zoomSliderSml.current?.swiper?.slideTo(index);
  };

  if (!images.length) return null;

  return (
    <div className="w-full !mb-5">

      {/* BIG IMAGE */}
      <div className="zoomContainer w-full rounded-xl overflow-hidden">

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
              <div className="w-full">
                <InnerImageZoom
                  zoomType="hover"
                  zoomScale={1}
                  src={item}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

      </div>

      {/* ALL VARIANT THUMBNAILS */}
      <div className="slider w-full !mt-4">

        <Swiper
          ref={zoomSliderSml}
          direction="horizontal"
          slidesPerView="auto"
          spaceBetween={10}
          navigation={true}
          modules={[Navigation]}
          className="productslidezoom !w-full"
        >

          {images.map((item, index) => (
            <SwiperSlide
              key={`${item}-${index}`}
              style={{ width: "80px" }}
            >
              <div
                onClick={() => goto(index)}
                className={`w-[80px] h-[80px] rounded-md overflow-hidden cursor-pointer border-2 transition-all ${
                  slideIndex === index
                    ? "border-[#FC8934]"
                    : "border-gray-200"
                }`}
              >
                <img
                  src={item}
                  alt={`Product ${index + 1}`}
                  className="w-full h-full object-contain"
                />
              </div>
            </SwiperSlide>
          ))}

        </Swiper>

      </div>

    </div>
  );
};

export default ProductZoom;
