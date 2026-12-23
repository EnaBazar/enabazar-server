
import React from "react";
import { IoMdTime } from "react-icons/io";
import { IoIosArrowForward } from "react-icons/io";
import { Link } from "react-router-dom";

const getPlainText = (html = "", maxLength = 150) => {
  const temp = document.createElement("div");
  temp.innerHTML = html;

  const text = temp.textContent || temp.innerText || "";
  return text.length > maxLength
    ? text.substring(0, maxLength).trim() + "..."
    : text;
};

const BlogItem = ({ item }) => {
  const image = item?.images?.[0];
  const title = item?.blogtitle || "Untitled Blog";
  const description = getPlainText(item?.description || "", 150);

  const date = item?.createdAt
    ? new Date(item.createdAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <article className="group h-full overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">

      {/* Blog Image */}
      <Link
        to={`/blog/${item?._id}`}
        className="relative block aspect-[16/10] overflow-hidden bg-gray-100"
      >
        {image ? (
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            No Image Available
          </div>
        )}

        {/* Date */}
        {date && (
          <span className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-2 text-xs font-semibold text-gray-700 shadow-md">
            <IoMdTime className="text-base text-[#FC8934]" />
            {date}
          </span>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/0 transition-all duration-300 group-hover:bg-black/10" />
      </Link>

      {/* Blog Content */}
      <div className="flex flex-col p-5 md:p-6">

        <Link to={`/blog/${item?._id}`}>
          <h2 className="mb-3 line-clamp-2 text-lg font-bold leading-7 text-gray-900 transition-colors duration-300 group-hover:text-[#FC8934]">
            {title}
          </h2>
        </Link>

        <p className="mb-5 line-clamp-3 min-h-[66px] text-sm leading-6 text-gray-500">
          {description || "Read this article to learn more."}
        </p>

        {/* Read More */}
        <div className="mt-auto border-t border-gray-100 pt-4">
          <Link
            to={`/blog/${item?._id}`}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#FC8934] transition-all duration-300 hover:gap-3"
          >
            Read More
            <IoIosArrowForward className="text-lg" />
          </Link>
        </div>

      </div>
    </article>
  );
};

export default BlogItem;