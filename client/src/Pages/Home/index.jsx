
import React, { useContext, useEffect, useMemo, useState } from "react";
import "./home-premium.css";

import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";

import "swiper/css";

import { MyContext } from "../../App";
import { fetchDataFromApi } from "../../utils/api";

import HomeCatSlider from "../../Components/HomeCatSlider";
import AdsBannerSlider from "../../Components/AdsBanneraslider";
import AdsBannerSliderV2 from "../../Components/AdsBannerasliderV2";
import ProductsSlider from "../../Components/ProductsSlider";
import BlogItem from "../../Components/BlogItem";
import HomeSliderV2 from "../../Components/HomeSliderV2";
import BannerBoxV2 from "../../Components/BannarBoxV2";
import ProductLoding from "../../Components/ProductLoding";
import HomeSlider from "../../Components/HomeSlider";


/* ================= SECTION HEADING ================= */

const SectionHeading = ({ eyebrow, title, description, action }) => (
  <div className="ib-section-heading">
    <div>
      {eyebrow && <span className="ib-eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>

    {action}
  </div>
);


/* ================= HOME ================= */

const Home = () => {

  const context = useContext(MyContext);

  const categories = context?.catData || [];

  /* ================= STATES ================= */

  const [value, setValue] = useState(0);

  const [homeSlideData, setHomeSlideData] = useState([]);

  const [popularProductsData, setPopularProductsData] = useState([]);

  const [popularCategories, setPopularCategories] = useState([]);

  const [allProductsData, setAllProductsData] = useState([]);

  const [allFeaturedProductsData, setAllFeaturedProductsData] = useState([]);

  const [bannerV1Data, setBannerV1Data] = useState([]);
  const [bannerV2Data, setBannerV2Data] = useState([]);
  const [bannerV3Data, setBannerV3Data] = useState([]);

  const [blogData, setBlogData] = useState([]);

  const [popularLoading, setPopularLoading] = useState(true);


  /* ================= CATEGORY IDS ================= */

  const categoryIds = useMemo(
    () => categories
      .map((cat) => cat?._id)
      .filter(Boolean),
    [categories]
  );

  const categoryIdsKey = categoryIds.join(",");


  /* ================= LOAD HOMEPAGE DATA ================= */

  useEffect(() => {

    let active = true;

    const load = async (url, setter, key) => {

      try {

        const res = await fetchDataFromApi(url);
if (url === "/product/getAllProduct") {
  console.log("HOME PRODUCT API:", res);
  console.log("HOME BANNER PRODUCTS:",
    (res?.products || []).map((item) => ({
      name: item.name,
      isDisplayOnHomeBanner: item.isDisplayOnHomeBanner,
      bannerimages: item.bannerimages,
      image: item.image,
    }))
  );
}
        if (!active) return;

        setter(
          Array.isArray(res?.[key]) ? res[key] : []
        );

      } catch (error) {

        console.error(`Failed to load ${url}`, error);

        if (active) setter([]);

      }

    };


    load("/homeSlides", setHomeSlideData, "data");

    load("/product/getAllProduct", setAllProductsData, "products");

    load(
      "/product/getAllProductFeatured",
      setAllFeaturedProductsData,
      "products"
    );

    load("/bannerV1", setBannerV1Data, "data");

    load("/bannerV2", setBannerV2Data, "data");

    load("/bannerV3", setBannerV3Data, "data");

    load("/blog", setBlogData, "blog");


    return () => {
      active = false;
    };

  }, []);


  /* ================= LOAD ONLY CATEGORIES WITH PRODUCTS ================= */

  useEffect(() => {

    let active = true;

    const loadPopularCategories = async () => {

      if (!categoryIds.length) {

        setPopularCategories([]);
        setPopularProductsData([]);
        setValue(0);
        setPopularLoading(false);

        return;
      }

      setPopularLoading(true);

      try {

        // সব Category-এর Product একসাথে চেক করা হবে
        const results = await Promise.all(

          categories.map(async (cat) => {

            if (!cat?._id) return null;

            try {

              const res = await fetchDataFromApi(
                `/product/getAllProductByCatId/${String(cat._id)}`
              );

              const products =
                res?.error === false && Array.isArray(res?.products)
                  ? res.products
                  : [];

              // Product না থাকলে Category বাদ
              if (products.length === 0) {
                return null;
              }

              return {
                ...cat,
                products,
              };

            } catch (error) {

              console.error(
                `Failed to load category: ${cat?.name}`,
                error
              );

              return null;

            }

          })

        );

        if (!active) return;

        // শুধু Product আছে এমন Category রাখা হবে
        const availableCategories = results.filter(
          (cat) => cat && cat.products.length > 0
        );

        setPopularCategories(availableCategories);

        // প্রথম Available Category Select
        if (availableCategories.length > 0) {

          setValue(0);

          setPopularProductsData(
            availableCategories[0].products
          );

        } else {

          setValue(0);
          setPopularProductsData([]);

        }

      } catch (error) {

        console.error("Failed to load popular categories", error);

        if (active) {

          setPopularCategories([]);
          setPopularProductsData([]);

        }

      } finally {

        if (active) {
          setPopularLoading(false);
        }

      }

    };


    loadPopularCategories();


    return () => {
      active = false;
    };

  }, [categoryIdsKey]);


  /* ================= CATEGORY FILTER ================= */

  const filterByCatId = (id, index) => {

    if (!id) return;

    const selectedCategory = popularCategories.find(
      (cat) => String(cat?._id) === String(id)
    );

    if (!selectedCategory) return;

    setValue(index);

    // আগে থেকেই Product load করা আছে
    setPopularProductsData(
      selectedCategory.products || []
    );

  };


  /* ================= SIDE BANNERS ================= */

  const sideBanners = useMemo(
    () =>
      (bannerV1Data || [])
        .filter(
          (item) =>
            item && (item?.images?.[0] || item?.image)
        )
        .slice(-2)
        .reverse(),
    [bannerV1Data]
  );


  /* ================= SECTION CONDITIONS ================= */

  const hasHomeSlides = homeSlideData.length > 0;

  const hasCategories = categories.length > 0;

  const hasPopularCategories = popularCategories.length > 0;


  /* ================= UI ================= */

  return (

    <main className="ib-home w-full">

      {/* ================= HERO BANNER ================= */}

      {hasHomeSlides && (

        <section className="ib-hero-wrap w-full">

          <HomeSlider data={homeSlideData} />

        </section>

      )}


      {/* ================= CATEGORY SECTION ================= */}

      {hasCategories && (

        <section className="ib-category-wrap w-full">

          <div className="ib-home-inner">

            <div className="ib-mini-heading">

              <div>

                <span className="ib-eyebrow">
                  EXPLORE INA BAZAR
                </span>

                <h2>Shop by Category</h2>

              </div>

            </div>

            <HomeCatSlider data={categories} />

          </div>

        </section>

      )}


      {/* ================= POPULAR PRODUCTS ================= */}

      <section className="ib-section ib-popular-section w-full">

        <div className="ib-home-inner">

          <SectionHeading
            eyebrow="CUSTOMER FAVOURITES"
            title="Popular Products"
            description="ক্রেতাদের পছন্দের পণ্যগুলো এক জায়গায়"
          />


          {/* CATEGORY TABS */}

          {!popularLoading && hasPopularCategories && (

            <div className="ib-tabs-wrap">

              <Tabs
                value={value}
                onChange={(_, next) => {

                  const selectedCategory = popularCategories[next];

                  if (selectedCategory) {

                    filterByCatId(
                      selectedCategory._id,
                      next
                    );

                  }

                }}
                variant="scrollable"
                scrollButtons="auto"
                aria-label="Popular product categories"
              >

                {popularCategories.map((cat, index) => (

                  <Tab
                    key={cat?._id || index}
                    label={cat?.name || "Category"}
                  />

                ))}

              </Tabs>

            </div>

          )}


          {/* PRODUCTS */}

          {popularLoading ? (

            <ProductLoding />

          ) : popularProductsData.length > 0 ? (

            <ProductsSlider
              items={10}
              data={popularProductsData}
            />

          ) : (

            <div className="ib-empty-state">
              এই ক্যাটাগরিতে এখনো কোনো পণ্য পাওয়া যায়নি।
            </div>

          )}

        </div>

      </section>


      {/* ================= MIDDLE PROMOTIONAL BANNERS ================= */}

      <section className="ib-middle-section w-full">

        <div className="ib-home-inner">

          <div className="ib-middle-grid">

            <div className="ib-middle-main">

              {allProductsData.length > 0 && (

                <HomeSliderV2 data={allProductsData} />

              )}

            </div>


            {sideBanners.length > 0 && (

              <div className="ib-middle-banners">

                {sideBanners.map((item, index) => (

                  <BannerBoxV2
                    key={item?._id || index}
                    item={item}
                    image={item?.images?.[0] || item?.image}
                    info={item?.alignInfo}
                  />

                ))}

              </div>

            )}

          </div>

        </div>

      </section>


      {/* ================= LATEST PRODUCTS ================= */}

      <section className="ib-section w-full">

        <div className="ib-home-inner">

          <SectionHeading
            eyebrow="JUST ARRIVED"
            title="Latest Products"
            description="নতুন সংযোজিত পণ্যগুলো দেখে নিন"
          />


          {allProductsData.length > 0 ? (

            <ProductsSlider
              items={6}
              data={allProductsData}
            />

          ) : (

            <ProductLoding />

          )}


          {bannerV2Data.length > 0 && (

            <div className="ib-wide-banner">

              <AdsBannerSliderV2 data={bannerV2Data} />

            </div>

          )}

        </div>

      </section>


      {/* ================= FEATURED PRODUCTS ================= */}

      <section className="ib-section ib-featured-section w-full">

        <div className="ib-home-inner">

          <SectionHeading
            eyebrow="HANDPICKED FOR YOU"
            title="Featured Products"
            description="বাছাই করা জনপ্রিয় পণ্য"
          />


          {allFeaturedProductsData.length > 0 ? (

            <ProductsSlider
              items={6}
              data={allFeaturedProductsData}
            />

          ) : (

            <ProductLoding />

          )}


          {bannerV3Data.length > 0 && (

            <div className="ib-wide-banner">

              <AdsBannerSlider data={bannerV3Data} />

            </div>

          )}

        </div>

      </section>


      {/* ================= BLOG SECTION ================= */}

      {blogData.length > 0 && (

        <section className="ib-blog-section w-full">

          <div className="ib-home-inner">

            <SectionHeading
              eyebrow="TIPS & STORIES"
              title="From The Blog"
              description="কেনাকাটা ও দৈনন্দিন জীবনের দরকারি লেখা"
            />


            <Swiper
              spaceBetween={18}
              autoplay={{
                delay: 3200,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              breakpoints={{
                0: {
                  slidesPerView: 1.35,
                  spaceBetween: 12,
                },
                480: {
                  slidesPerView: 2,
                  spaceBetween: 14,
                },
                768: {
                  slidesPerView: 3,
                  spaceBetween: 18,
                },
                1100: {
                  slidesPerView: 4,
                  spaceBetween: 22,
                },
              }}
              loop={blogData.length > 4}
              modules={[Autoplay]}
              className="ib-blog-slider"
            >

              {blogData.map((item, index) => (

                <SwiperSlide key={item?._id || index}>

                  <BlogItem item={item} />

                </SwiperSlide>

              ))}

            </Swiper>

          </div>

        </section>

      )}

    </main>

  );

};

export default Home;
