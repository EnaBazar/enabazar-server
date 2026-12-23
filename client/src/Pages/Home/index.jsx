import React, { useContext, useEffect, useMemo, useState } from "react";
import "./home-premium.css";
import { LiaShippingFastSolid } from "react-icons/lia";
import { FiArrowRight, FiPackage, FiShield, FiHeadphones } from "react-icons/fi";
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

const Home = () => {
  const context = useContext(MyContext);
  const categories = context?.catData || [];
  const [value, setValue] = useState(0);
  const [homeSlideData, setHomeSlideData] = useState([]);
  const [popularProductsData, setPopularProductsData] = useState([]);
  const [allProductsData, setAllProductsData] = useState([]);
  const [allFeaturedProductsData, setAllFeaturedProductsData] = useState([]);
  const [bannerV1Data, setBannerV1Data] = useState([]);
  const [bannerV2Data, setBannerV2Data] = useState([]);
  const [bannerV3Data, setBannerV3Data] = useState([]);
  const [blogData, setBlogData] = useState([]);
  const [popularLoading, setPopularLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async (url, setter, key) => {
      try {
        const res = await fetchDataFromApi(url);
        if (!active) return;
        setter(Array.isArray(res?.[key]) ? res[key] : []);
      } catch (error) {
        console.error(`Failed to load ${url}`, error);
        if (active) setter([]);
      }
    };

    load("/homeSlides", setHomeSlideData, "data");
    load("/product/getAllProduct", setAllProductsData, "products");
    load("/product/getAllProductFeatured", setAllFeaturedProductsData, "products");
    load("/bannerV1", setBannerV1Data, "data");
    load("/bannerV2", setBannerV2Data, "data");
    load("/bannerV3", setBannerV3Data, "data");
    load("/blog", setBlogData, "blog");

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!categories.length) {
      setPopularProductsData([]);
      setPopularLoading(false);
      return;
    }
    let active = true;
    setPopularLoading(true);
    fetchDataFromApi(`/product/getAllProductByCatId/${String(categories[0]?._id)}`)
      .then((res) => {
        if (active) setPopularProductsData(res?.error === false ? (res?.products || []) : []);
      })
      .catch((error) => {
        console.error("Failed to load popular products", error);
        if (active) setPopularProductsData([]);
      })
      .finally(() => { if (active) setPopularLoading(false); });
    return () => { active = false; };
  }, [categories]);

  const filterByCatId = async (id, index) => {
    setValue(index);
    setPopularLoading(true);
    try {
      const res = await fetchDataFromApi(`/product/getAllProductByCatId/${String(id)}`);
      setPopularProductsData(res?.error === false ? (res?.products || []) : []);
    } catch (error) {
      console.error("Failed to filter products", error);
      setPopularProductsData([]);
    } finally {
      setPopularLoading(false);
    }
  };

  const sideBanners = useMemo(
    () => (bannerV1Data || []).filter((item) => item && (item?.images?.[0] || item?.image)).slice(-2).reverse(),
    [bannerV1Data]
  );

  const hasHomeSlides = homeSlideData.length > 0;
  const hasCategories = categories.length > 0;

  return (
    <main className="ib-home">
      {hasHomeSlides && <section className="ib-hero-wrap"><div className="container"><HomeSlider data={homeSlideData} /></div></section>}

      {hasCategories && (
        <section className="ib-category-wrap container">
          <div className="ib-mini-heading">
            <div><span className="ib-eyebrow">EXPLORE INA BAZAR</span><h2>Shop by Category</h2></div>
          </div>
          <HomeCatSlider data={categories} />
        </section>
      )}

      <section className="ib-section container ib-popular-section">
        <SectionHeading
          eyebrow="CUSTOMER FAVOURITES"
          title="Popular Products"
          description="ক্রেতাদের পছন্দের পণ্যগুলো এক জায়গায়"
        />
        {hasCategories && (
          <div className="ib-tabs-wrap">
            <Tabs value={value} onChange={(_, next) => filterByCatId(categories[next]?._id, next)} variant="scrollable" scrollButtons="auto" aria-label="Popular product categories">
              {categories.map((cat, index) => <Tab key={cat?._id || index} label={cat?.name || "Category"} />)}
            </Tabs>
          </div>
        )}
        {popularLoading ? <ProductLoding /> : popularProductsData.length > 0 ? (
          <ProductsSlider items={10} data={popularProductsData} />
        ) : <div className="ib-empty-state">এই ক্যাটাগরিতে এখনো কোনো পণ্য পাওয়া যায়নি।</div>}
      </section>

      <section className="ib-middle-section container">
        <div className="ib-middle-grid">
          <div className="ib-middle-main">
            {allProductsData.length > 0 && <HomeSliderV2 data={allProductsData} />}
          </div>
          {sideBanners.length > 0 && (
            <div className="ib-middle-banners">
              {sideBanners.map((item, index) => (
                <BannerBoxV2 key={item?._id || index} item={item} image={item?.images?.[0] || item?.image} info={item?.alignInfo} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="ib-benefits container" aria-label="Shopping benefits">
        <div className="ib-benefit"><span className="ib-benefit-icon"><LiaShippingFastSolid /></span><div><strong>ফ্রি ডেলিভারি</strong><p>১৫০০ টাকার বেশি কেনাকাটায়</p></div></div>
        <div className="ib-benefit"><span className="ib-benefit-icon"><FiShield /></span><div><strong>নিরাপদ কেনাকাটা</strong><p>বিশ্বস্ত ও সহজ অর্ডার প্রক্রিয়া</p></div></div>
        <div className="ib-benefit"><span className="ib-benefit-icon"><FiPackage /></span><div><strong>যত্নসহকারে প্যাকিং</strong><p>পণ্য পৌঁছাতে বাড়তি যত্ন</p></div></div>
        <div className="ib-benefit"><span className="ib-benefit-icon"><FiHeadphones /></span><div><strong>কাস্টমার সাপোর্ট</strong><p>প্রয়োজনে পাশে আছি</p></div></div>
      </section>

      <section className="ib-section container">
        <SectionHeading eyebrow="JUST ARRIVED" title="Latest Products" description="নতুন সংযোজিত পণ্যগুলো দেখে নিন" />
        {allProductsData.length > 0 ? <ProductsSlider items={6} data={allProductsData} /> : <ProductLoding />}
        {bannerV2Data.length > 0 && <div className="ib-wide-banner"><AdsBannerSliderV2 data={bannerV2Data} /></div>}
      </section>

      <section className="ib-section container ib-featured-section">
        <SectionHeading eyebrow="HANDPICKED FOR YOU" title="Featured Products" description="বাছাই করা জনপ্রিয় পণ্য" />
        {allFeaturedProductsData.length > 0 ? <ProductsSlider items={6} data={allFeaturedProductsData} /> : <ProductLoding />}
        {bannerV3Data.length > 0 && <div className="ib-wide-banner"><AdsBannerSlider data={bannerV3Data} /></div>}
      </section>

      {blogData.length > 0 && (
        <section className="ib-blog-section">
          <div className="container">
            <SectionHeading eyebrow="TIPS & STORIES" title="From The Blog" description="কেনাকাটা ও দৈনন্দিন জীবনের দরকারি লেখা" />
            <Swiper
              spaceBetween={18}
              autoplay={{ delay: 3200, disableOnInteraction: false, pauseOnMouseEnter: true }}
              breakpoints={{ 0: { slidesPerView: 1.35, spaceBetween: 12 }, 480: { slidesPerView: 2, spaceBetween: 14 }, 768: { slidesPerView: 3, spaceBetween: 18 }, 1100: { slidesPerView: 4, spaceBetween: 22 } }}
              loop={blogData.length > 4}
              modules={[Autoplay]}
              className="ib-blog-slider"
            >
              {blogData.map((item, index) => <SwiperSlide key={item?._id || index}><BlogItem item={item} /></SwiperSlide>)}
            </Swiper>
          </div>
        </section>
      )}
    </main>
  );
};

export default Home;
