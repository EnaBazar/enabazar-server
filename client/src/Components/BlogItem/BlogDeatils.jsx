
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchDataFromApi } from "../../utils/api";
import {
  MdOutlineCalendarToday,
  MdOutlinePerson,
  MdArrowBack,
  MdOutlineArticle,
} from "react-icons/md";
import { motion } from "framer-motion";

const BlogDetails = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    setLoading(true);
    setBlog(null);

    fetchDataFromApi(`/blog/${id}`)
      .then((res) => {
        if (isMounted) {
          setBlog(res?.blog || null);
        }
      })
      .catch((error) => {
        console.error("Blog loading error:", error);
        if (isMounted) setBlog(null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-orange-100 border-t-[#FC8934] rounded-full animate-spin" />
        <p className="text-gray-500 mt-4 font-medium">
          Loading article...
        </p>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-5">
        <MdOutlineArticle className="text-6xl text-orange-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800">
          Blog Not Found!
        </h2>
        <p className="text-gray-500 mt-2 mb-6">
          Sorry, this article is not available.
        </p>
        <Link
          to="/blog"
          className="bg-[#FC8934] hover:bg-[#ed7620] text-white px-7 py-3 rounded-xl font-semibold transition"
        >
          Back to Blogs
        </Link>
      </div>
    );
  }

  const formattedDate = blog?.createdAt
    ? new Date(blog.createdAt).toLocaleDateString("en-BD", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <div className="bg-[#fffaf7] min-h-screen pb-16">

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="container mx-auto px-4">
          <Link
            to="/blog"
            className="text-sm font-semibold text-[#FC8934] hover:underline"
          >
            Blogs
          </Link>
          <span className="text-gray-400 mx-2">/</span>
          <span className="text-sm text-gray-600">
            Article Details
          </span>
        </div>
      </div>

      {/* Blog Hero */}
      <section className="container mx-auto px-4 pt-7 md:pt-10">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-6xl mx-auto"
        >
          {blog?.images && (
            <div className="relative w-full h-[260px] sm:h-[350px] md:h-[480px] lg:h-[540px] rounded-2xl md:rounded-3xl overflow-hidden shadow-xl">
              <img
                src={blog.images}
                alt={blog.blogtitle}
                className="w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

              <div className="absolute bottom-0 left-0 w-full p-5 sm:p-8 md:p-12">
                <span className="inline-block bg-[#FC8934] text-white text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full mb-4">
                  InaBazar Blog
                </span>

                <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-white leading-tight max-w-4xl">
                  {blog.blogtitle}
                </h1>

                <div className="flex flex-wrap items-center gap-5 mt-5 text-gray-200 text-sm">
                  {blog.author && (
                    <div className="flex items-center gap-2">
                      <MdOutlinePerson className="text-xl" />
                      <span>{blog.author}</span>
                    </div>
                  )}

                  {formattedDate && (
                    <div className="flex items-center gap-2">
                      <MdOutlineCalendarToday className="text-lg" />
                      <span>{formattedDate}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {!blog?.images && (
            <div className="bg-gradient-to-br from-[#FC8934] to-[#ed7620] rounded-3xl p-8 md:p-14 text-white">
              <span className="text-sm font-bold uppercase tracking-widest">
                InaBazar Blog
              </span>
              <h1 className="text-3xl md:text-5xl font-extrabold mt-4">
                {blog.blogtitle}
              </h1>
              <div className="flex gap-5 mt-5 text-orange-50 text-sm">
                {blog.author && <span>By {blog.author}</span>}
                {formattedDate && <span>{formattedDate}</span>}
              </div>
            </div>
          )}
        </motion.div>
      </section>

      {/* Article Content */}
      <section className="container mx-auto px-4 mt-10 md:mt-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="max-w-4xl mx-auto bg-white rounded-2xl md:rounded-3xl p-5 sm:p-8 md:p-12 shadow-sm border border-orange-50"
        >
          <div className="flex items-center gap-3 mb-8 pb-5 border-b border-gray-100">
            <div className="w-11 h-11 bg-orange-50 rounded-xl flex items-center justify-center">
              <MdOutlineArticle className="text-2xl text-[#FC8934]" />
            </div>
            <div>
              <h2 className="font-bold text-gray-800">
                Article Details
              </h2>
              <p className="text-xs text-gray-400">
                Read our latest article
              </p>
            </div>
          </div>

          <article
            className="prose prose-base sm:prose-lg max-w-none
            prose-headings:font-bold prose-headings:text-gray-900
            prose-p:text-gray-600 prose-p:leading-8
            prose-a:text-[#FC8934]
            prose-img:rounded-xl
            prose-strong:text-gray-800"
          >
            <div dangerouslySetInnerHTML={{ __html: blog.description || "" }} />
          </article>

          {/* Back Button */}
          <div className="mt-12 pt-7 border-t border-gray-100">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 bg-[#FC8934] hover:bg-[#ed7620] text-white px-7 py-3.5 rounded-xl font-semibold transition shadow-md hover:shadow-lg"
            >
              <MdArrowBack className="text-xl" />
              Back to Blog List
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
};

export default BlogDetails;
