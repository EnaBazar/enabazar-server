
import React, { useContext, useState } from "react";
import { IoMdClose } from "react-icons/io";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/blur.css";

import UploadBox from "../../Components/UploadBox";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

import { FaCloudUploadAlt } from "react-icons/fa";
import { MdCategory } from "react-icons/md";

import { MyContext } from "../../App";
import { deleteImages, postData } from "../../utils/api";
import { useNavigate } from "react-router-dom";

const AddCategory = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [deletingIndex, setDeletingIndex] = useState(null);

  const [formFields, setFormFields] = useState({
    name: "",
    images: [],
  });

  const [previews, setPreviews] = useState([]);

  const context = useContext(MyContext);
  const navigate = useNavigate();

  // CATEGORY NAME
  const onchangeInput = (e) => {
    const { name, value } = e.target;

    setFormFields((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // IMAGE UPLOAD
  const setPreviewsFun = (previewsArr) => {
    setPreviews(previewsArr);

    setFormFields((prev) => ({
      ...prev,
      images: previewsArr,
    }));
  };

  // REMOVE IMAGE
  const removeImg = async (image, index) => {
    if (deletingIndex !== null || isLoading) return;

    setDeletingIndex(index);

    try {
      await deleteImages(
        `/category/deleteImage?img=${encodeURIComponent(image)}`
      );

      const updatedImages = previews.filter((_, i) => i !== index);

      setPreviews(updatedImages);

      setFormFields((prev) => ({
        ...prev,
        images: updatedImages,
      }));

      context.openAlertBox("success", "ছবিটি সফলভাবে ডিলিট হয়েছে");
    } catch (error) {
      context.openAlertBox("error", "ছবি ডিলিট করতে সমস্যা হয়েছে");
    } finally {
      setDeletingIndex(null);
    }
  };

  // SUBMIT CATEGORY
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formFields.name.trim()) {
      context.openAlertBox("error", "Please enter Category Name");
      return;
    }

    if (!previews.length) {
      context.openAlertBox("error", "Please add Category Image");
      return;
    }

    setIsLoading(true);

    try {
      const res = await postData(
        "/category/create",
        {
          ...formFields,
          name: formFields.name.trim(),
          images: previews,
        },
        { withCredentials: true }
      );

      if (!res?.error) {
        context.openAlertBox(
          "success",
          res?.message || "Category successfully created"
        );

        await context?.getCat();

        context.setIsOpenFullScreenPanel({ open: false });

        navigate("/Categorylist");
      } else {
        context.openAlertBox(
          "error",
          res?.message || "Category create হয়নি"
        );
      }
    } catch (error) {
      context.openAlertBox(
        "error",
        error?.response?.data?.message || "Something went wrong"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="min-h-screen bg-[#f8f9fc] p-3 sm:p-5 md:p-8">

      <div className="max-w-5xl mx-auto">

        {/* PAGE HEADER */}
        <div className="mb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center">
              <MdCategory className="text-[#ff6b00] text-2xl" />
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                Add New Category
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Create a new product category
              </p>
            </div>
          </div>
        </div>

        {/* MAIN CARD */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

          <div className="px-4 sm:px-6 py-4 border-b border-gray-100">
            <h3 className="font-bold text-gray-800">
              Category Information
            </h3>

            <p className="text-xs text-gray-500 mt-1">
              Enter category name and upload category images.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-4 sm:p-6">

            {/* CATEGORY NAME */}
            <div className="w-full sm:max-w-xl mb-7">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category Name
                <span className="text-red-500 ml-1">*</span>
              </label>

              <input
                type="text"
                name="name"
                value={formFields.name}
                onChange={onchangeInput}
                placeholder="Enter category name"
                disabled={isLoading}
                className="w-full h-11 px-4 rounded-lg border border-gray-200 bg-white text-sm outline-none transition-all focus:border-[#ff6b00] focus:ring-2 focus:ring-orange-100 hover:border-orange-300"
              />
            </div>

            {/* CATEGORY IMAGE */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700">
                    Category Images
                    <span className="text-red-500 ml-1">*</span>
                  </label>

                  <p className="text-xs text-gray-400 mt-1">
                    Upload one or multiple category images.
                  </p>
                </div>

                <span className="text-xs font-semibold text-[#ff6b00] bg-orange-50 px-3 py-1.5 rounded-full w-fit">
                  {previews.length} Images
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">

                {/* IMAGE PREVIEWS */}
                {previews?.map((image, index) => (
                  <div
                    className="relative group w-full"
                    key={`${image}-${index}`}
                  >
                    <div className="relative h-[130px] sm:h-[145px] rounded-xl overflow-hidden border border-gray-200 bg-gray-50">

                      <LazyLoadImage
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        alt="Category"
                        effect="blur"
                        src={image}
                      />

                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all" />

                      <button
                        type="button"
                        disabled={deletingIndex !== null || isLoading}
                        onClick={() => removeImg(image, index)}
                        className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-md disabled:opacity-50"
                        title="Remove Image"
                      >
                        {deletingIndex === index ? (
                          <CircularProgress
                            size={16}
                            sx={{ color: "#fff" }}
                          />
                        ) : (
                          <IoMdClose className="text-lg" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}

                {/* UPLOAD BOX */}
                <div className="min-h-[130px] sm:min-h-[145px] rounded-xl border-2 border-dashed border-orange-200 bg-orange-50/40 hover:bg-orange-50 hover:border-[#ff6b00] transition-all flex items-center justify-center overflow-hidden">
                  <UploadBox
                    multiple={true}
                    name="images"
                    url="/category/uploadImages"
                    setPreviewsFun={setPreviewsFun}
                  />
                </div>

              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <div className="mt-8 pt-5 border-t border-gray-100">
              <Button
                type="submit"
                disabled={isLoading || deletingIndex !== null}
                className="!w-full sm:!w-[260px] !h-11 !rounded-lg !bg-[#ff6b00] hover:!bg-[#e85f00] !text-white !normal-case !font-semibold !shadow-md disabled:!bg-orange-300"
              >
                {isLoading ? (
                  <>
                    <CircularProgress
                      color="inherit"
                      size={19}
                      className="!mr-2"
                    />
                    Creating...
                  </>
                ) : (
                  <>
                    <FaCloudUploadAlt className="text-lg mr-2" />
                    Add Category
                  </>
                )}
              </Button>
            </div>

          </form>
        </div>
      </div>
    </section>
  );
};

export default AddCategory;
