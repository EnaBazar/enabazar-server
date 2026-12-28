
import React, { useContext, useEffect, useState } from 'react';
import { IoMdClose } from 'react-icons/io';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';

import UploadBox from '../../Components/UploadBox';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';

import { FaCloudUploadAlt, FaRegNewspaper } from 'react-icons/fa';
import { FiImage, FiEdit3 } from 'react-icons/fi';

import { MyContext } from '../../App';
import { deleteImages, editData, fetchDataFromApi } from '../../utils/api';
import { useNavigate } from 'react-router-dom';
import Editor from 'react-simple-wysiwyg';

const EditBlog = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  const [formFields, setFormFields] = useState({
    images: [],
    blogtitle: '',
    description: '',
  });

  const [previews, setPreviews] = useState([]);
  const [html, setHtml] = useState('');

  const context = useContext(MyContext);
  const history = useNavigate();

  const blogId = context?.isOpenFullScreenPanel?.id;

  // FETCH BLOG DATA
  useEffect(() => {
    if (!blogId) return;

    setIsFetching(true);

    fetchDataFromApi(`/blog/${blogId}`)
      .then((res) => {
        const blog = res?.blog;

        setFormFields({
          images: blog?.images || [],
          blogtitle: blog?.blogtitle || '',
          description: blog?.description || '',
        });

        setPreviews(blog?.images || []);
        setHtml(blog?.description || '');
      })
      .finally(() => {
        setIsFetching(false);
      });
  }, [blogId]);

  // TITLE CHANGE
  const onchangeInput = (e) => {
    const { name, value } = e.target;

    setFormFields((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // DESCRIPTION CHANGE
  const onchangeDescription = (e) => {
    setHtml(e.target.value);

    setFormFields((prev) => ({
      ...prev,
      description: e.target.value,
    }));
  };

  // IMAGE UPLOAD
  const setPreviewsFun = (arr) => {
    setPreviews(arr);

    setFormFields((prev) => ({
      ...prev,
      images: arr,
    }));
  };

  // REMOVE IMAGE
  const removeImg = (image, index) => {
    const updatedImages = [...previews];

    deleteImages(`/category/deleteImage?img=${image}`).then(() => {
      updatedImages.splice(index, 1);

      setPreviews(updatedImages);

      setFormFields((prev) => ({
        ...prev,
        images: updatedImages,
      }));
    });
  };

  // UPDATE BLOG
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formFields.blogtitle.trim()) {
      context.openAlertBox('error', 'Please enter blog title');
      return;
    }

    if (!formFields.description.trim()) {
      context.openAlertBox('error', 'Please enter blog description');
      return;
    }

    if (previews.length === 0) {
      context.openAlertBox('error', 'Please upload at least one image');
      return;
    }

    setIsLoading(true);

    editData(`/blog/${blogId}`, formFields, {
      withCredentials: true,
    }).then((res) => {
      if (!res?.error) {
        setTimeout(() => {
          setIsLoading(false);

          context.setIsOpenFullScreenPanel({ open: false });
          context?.getData();

          history('/blog/list');
        }, 1500);

        context.openAlertBox(
          'success',
          'Blog updated successfully'
        );
      } else {
        context.openAlertBox('error', res?.message);
        setIsLoading(false);
      }
    }).catch(() => {
      context.openAlertBox('error', 'Something went wrong');
      setIsLoading(false);
    });
  };

  return (
    <section className="min-h-screen bg-[#f6f8fc] p-3 sm:p-5 lg:p-7">

      <div className="max-w-6xl mx-auto">

        {/* PAGE HEADER */}
        <div className="flex items-center gap-3 mb-6">

          <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center">
            <FaRegNewspaper className="text-orange-500 text-2xl" />
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
              Edit Blog
            </h2>

            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Update your blog information, content and images.
            </p>
          </div>

        </div>

        {/* MAIN CARD */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">

          {/* CARD HEADER */}
          <div className="px-5 sm:px-7 py-5 border-b border-slate-100 bg-gradient-to-r from-orange-50/70 to-white">

            <div className="flex items-center gap-2">
              <FiEdit3 className="text-orange-500 text-lg" />

              <h3 className="font-bold text-slate-800 text-base">
                Blog Information
              </h3>
            </div>

            <p className="text-xs text-slate-500 mt-1">
              Make changes to your existing blog article.
            </p>

          </div>

          {isFetching ? (

            <div className="flex flex-col items-center justify-center py-24">
              <CircularProgress sx={{ color: '#f97316' }} size={35} />
              <p className="text-sm text-slate-500 mt-4">
                Loading blog information...
              </p>
            </div>

          ) : (

            <form
              className="flex flex-col gap-7 p-5 sm:p-7"
              onSubmit={handleSubmit}
            >

              {/* BLOG TITLE */}
              <div className="w-full">

                <label className="flex items-center gap-1.5 text-sm font-bold text-slate-700 mb-2">
                  Blog Title
                  <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="blogtitle"
                  value={formFields.blogtitle}
                  onChange={onchangeInput}
                  placeholder="Enter your blog title..."
                  className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-700 placeholder:text-slate-400 outline-none transition-all focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
                />

              </div>

              {/* DESCRIPTION */}
              <div className="w-full">

                <label className="flex items-center gap-1.5 text-sm font-bold text-slate-700 mb-2">
                  <FiEdit3 className="text-orange-500" />
                  Blog Description
                  <span className="text-red-500">*</span>
                </label>

                <div className="blog-editor-premium rounded-xl overflow-hidden border border-slate-200 bg-white focus-within:border-orange-400 focus-within:ring-4 focus-within:ring-orange-500/10">

                  <Editor
                    value={html}
                    onChange={onchangeDescription}
                    containerProps={{
                      style: {
                        minHeight: '220px',
                        border: 'none',
                        borderRadius: '12px',
                        fontSize: '14px',
                      },
                    }}
                  />

                </div>

              </div>

              {/* BLOG IMAGES */}
              <div>

                <div className="flex items-center gap-2 mb-3">

                  <FiImage className="text-orange-500 text-lg" />

                  <label className="text-sm font-bold text-slate-700">
                    Blog Images
                    <span className="text-red-500 ml-1">*</span>
                  </label>

                  <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded-md">
                    {previews.length} Images
                  </span>

                </div>

                <div className="p-4 sm:p-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70">

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">

                    {previews.map((image, index) => (
                      <div
                        key={index}
                        className="relative w-full h-32 sm:h-36 rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm group"
                      >

                        <span
                          className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-red-500 hover:bg-red-600 flex items-center justify-center cursor-pointer z-10 shadow-md transition-colors"
                          onClick={() => removeImg(image, index)}
                          title="Remove Image"
                        >
                          <IoMdClose className="text-white text-lg" />
                        </span>

                        <LazyLoadImage
                          src={image}
                          alt="Blog"
                          effect="blur"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />

                      </div>
                    ))}

                    <div className="min-h-[128px]">
                      <UploadBox
                        multiple={true}
                        url="/blog/uploadImages"
                        setPreviewsFun={setPreviewsFun}
                      />
                    </div>

                  </div>

                  <p className="text-[11px] text-slate-400 mt-4">
                    Remove existing images or upload new images.
                  </p>

                </div>

              </div>

              {/* UPDATE BUTTON */}
              <div className="pt-5 border-t border-slate-100">

                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4">

                  <p className="text-xs text-slate-400">
                    <span className="text-red-500">*</span> Required fields
                  </p>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    startIcon={
                      isLoading ? null : (
                        <FaCloudUploadAlt className="text-xl" />
                      )
                    }
                    className="!w-full sm:!w-auto !min-w-[180px] !h-12 !px-7 !rounded-xl !bg-orange-500 hover:!bg-orange-600 !text-white !font-bold !normal-case !shadow-lg !shadow-orange-500/20 disabled:!bg-orange-300"
                  >
                    {isLoading ? (
                      <span className="flex items-center gap-2">
                        <CircularProgress color="inherit" size={19} />
                        Updating...
                      </span>
                    ) : (
                      'Update Blog'
                    )}
                  </Button>

                </div>

              </div>

            </form>

          )}

        </div>

      </div>

      {/* EDITOR STYLE */}
      <style>
        {`
          .blog-editor-premium .rsw-editor {
            border: none !important;
            min-height: 220px;
          }

          .blog-editor-premium .rsw-toolbar {
            background: #f8fafc;
            border-bottom: 1px solid #e2e8f0;
            padding: 8px;
            display: flex;
            flex-wrap: wrap;
            gap: 3px;
          }

          .blog-editor-premium .rsw-btn {
            border-radius: 6px;
            color: #475569;
          }

          .blog-editor-premium .rsw-btn:hover {
            background: #fff0e5;
            color: #ea580c;
          }

          .blog-editor-premium .rsw-ce {
            padding: 14px;
            min-height: 180px;
            outline: none;
          }

          .blog-editor-premium .rsw-ce:focus {
            outline: none;
          }
        `}
      </style>

    </section>
  );
};

export default EditBlog;
