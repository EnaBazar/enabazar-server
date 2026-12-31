
import React from "react";
import "../BannarBoxV2/style.css";
import { Link } from "react-router-dom";

const BannerBoxV2 = ({ item, image, info = "left" }) => {
  if (!item) return null;

  const bannerImage =
    image || item?.images?.[0] || item?.image;

  if (!bannerImage) return null;

  const alignment = ["left", "center", "right"].includes(info)
    ? info
    : "left";

  const price = Number(item?.price) || 0;

  const oldPrice = Number(item?.oldPrice) || 0;

  const hasPrice = price > 0;
  const hasDiscount = oldPrice > price && price > 0;

  const discountPercent = hasDiscount
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : 0;

  return (
    <Link
      to={`/product?catId=${item?.catId || ""}`}
      className={`ib-side-banner ib-side-banner-${alignment}`}
      aria-label={item?.bannerTitle || "InaBazar Offer"}
    >
      <img
        src={bannerImage}
        alt={item?.bannerTitle || "InaBazar special offer"}
        loading="lazy"
      />

      <span className="ib-side-banner-overlay" />

      {hasDiscount && (
        <span className="ib-side-banner-discount">
          {discountPercent}% OFF
        </span>
      )}

      <span className="ib-side-banner-content">
        {item?.bannerTitle && (
          <strong className="ib-side-banner-title">
            {item.bannerTitle}
          </strong>
        )}

        {hasPrice && (
          <span className="ib-side-banner-prices">
            <b className="ib-side-banner-price">
              ৳{price.toLocaleString("en-BD")}
            </b>

            {hasDiscount && (
              <del className="ib-side-banner-old-price">
                ৳{oldPrice.toLocaleString("en-BD")}
              </del>
            )}
          </span>
        )}

        <span className="ib-side-banner-cta">
          SHOP NOW
          <span className="ib-side-banner-arrow">→</span>
        </span>
      </span>
    </Link>
  );
};

export default BannerBoxV2;
