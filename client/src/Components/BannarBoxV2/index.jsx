import React from "react";
import "../BannarBoxV2/style.css";
import { Link } from "react-router-dom";

const BannerBoxV2 = ({ item, image, info = "left" }) => {
  if (!item || !(image || item?.images?.[0] || item?.image)) return null;
  const bannerImage = image || item?.images?.[0] || item?.image;
  const alignment = ["left", "center", "right"].includes(info) ? info : "left";

  return (
    <Link to={`/product?catId=${item?.catId || ""}`} className={`ib-side-banner ib-side-banner-${alignment}`}>
      <img src={bannerImage} alt={item?.bannerTitle || "Ina Bazar offer"} loading="lazy" />
      <span className="ib-side-banner-overlay" />
      <span className="ib-side-banner-content">
        {item?.bannerTitle && <strong>{item.bannerTitle}</strong>}
        {item?.price !== undefined && item?.price !== null && item?.price !== "" && <b>৳ {item.price}</b>}
        <span className="ib-side-banner-cta">SHOP NOW <span>→</span></span>
      </span>
    </Link>
  );
};

export default BannerBoxV2;
