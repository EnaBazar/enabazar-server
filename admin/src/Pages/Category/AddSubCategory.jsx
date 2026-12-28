
import React, { useContext, useState } from "react";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import { CircularProgress } from "@mui/material";

import { FaCloudUploadAlt } from "react-icons/fa";
import { MdCategory, MdOutlineAccountTree } from "react-icons/md";

import { MyContext } from "../../App";
import { postData } from "../../utils/api";
import { useNavigate } from "react-router-dom";

const CategoryFormBlock = ({
  level,
  catData,
  isThirdLevel = false,
  onSubmit,
}) => {
  const [formFields, setFormFields] = useState({
    name: "",
    parentCatName: null,
    parentId: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  const context = useContext(MyContext);
  const navigate = useNavigate();

  const handleCatChange = (event) => {
    const selectedId = event.target.value;

    let selectedItem;

    if (isThirdLevel) {
      selectedItem = catData
        ?.flatMap((cat) => cat?.children || [])
        .find((child) => child?._id === selectedId);
    } else {
      selectedItem = catData?.find(
        (cat) => cat?._id === selectedId
      );
    }

    setFormFields((prev) => ({
      ...prev,
      parentId: selectedId,
      parentCatName: selectedItem?.name || "",
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormFields((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formFields.name.trim()) {
      onSubmit("error", "Please enter Category Name");
      return;
    }

    if (!formFields.parentId) {
      onSubmit("error", "Please select a Category");
      return;
    }

    setIsLoading(true);

    try {
      const res = await postData(
        "/category/create",
        {
          ...formFields,
          name: formFields.name.trim(),
        },
        { withCredentials: true }
      );

      if (!res?.error) {
        onSubmit(
          "success",
          res?.message || "Category successfully created"
        );

        setFormFields({
          name: "",
          parentCatName: null,
          parentId: "",
        });

        await context?.getCat();

        context.setIsOpenFullScreenPanel({ open: false });

        navigate("/SubCategorylist");
      } else {
        onSubmit(
          "error",
          res?.message || "Category create হয়নি"
        );
      }
    } catch (err) {
      onSubmit(
        "error",
        err?.response?.data?.message || "Something went wrong"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

      {/* CARD HEADER */}
      <div className="flex items-center gap-3 p-4 sm:p-5 border-b border-gray-100 bg-orange-50/50">
        <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center shrink-0">
          {isThirdLevel ? (
            <MdOutlineAccountTree className="text-[#ff6b00] text-2xl" />
          ) : (
            <MdCategory className="text-[#ff6b00] text-2xl" />
          )}
        </div>

        <div>
          <h3 className="font-bold text-gray-800 text-base sm:text-lg">
            {level}
          </h3>

          <p className="text-xs text-gray-500 mt-1">
            Create and manage category
          </p>
        </div>
      </div>

      {/* FORM */}
      <form
        className="p-4 sm:p-5"
        onSubmit={handleSubmit}
      >
        <div className="space-y-5">

          {/* PARENT CATEGORY */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {isThirdLevel ? "Select Sub Category" : "Select Category"}
              <span className="text-red-500 ml-1">*</span>
            </label>

            <Select
              className="w-full"
              size="small"
              displayEmpty
              value={formFields.parentId}
              onChange={handleCatChange}
              disabled={isLoading}
              renderValue={(selected) => {
                if (!selected) {
                  return (
                    <span className="text-gray-400">
                      Select Category
                    </span>
                  );
                }

                return formFields.parentCatName;
              }}
              sx={{
                borderRadius: "9px",
                backgroundColor: "#fff",
                fontSize: "14px",
                height: "42px",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#e5e7eb",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#ff6b00",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#ff6b00",
                },
              }}
            >
              {isThirdLevel ? (
                catData?.flatMap((cat) =>
                  (cat?.children || []).map((child) => (
                    <MenuItem
                      key={child?._id}
                      value={child?._id}
                    >
                      {child?.name}
                    </MenuItem>
                  ))
                )
              ) : (
                catData?.map((cat) => (
                  <MenuItem
                    key={cat?._id}
                    value={cat?._id}
                  >
                    {cat?.name}
                  </MenuItem>
                ))
              )}
            </Select>
          </div>

          {/* CATEGORY NAME */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {isThirdLevel ? "Third Level Category Name" : "Sub Category Name"}
              <span className="text-red-500 ml-1">*</span>
            </label>

            <input
              type="text"
              name="name"
              value={formFields.name}
              onChange={handleInputChange}
              disabled={isLoading}
              placeholder={
                isThirdLevel
                  ? "Enter third level category name"
                  : "Enter sub category name"
              }
              className="w-full h-[42px] px-4 rounded-lg border border-gray-200 bg-white text-sm outline-none transition-all focus:border-[#ff6b00] focus:ring-2 focus:ring-orange-100 hover:border-orange-300"
            />
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <div className="mt-7 pt-5 border-t border-gray-100">
          <Button
            type="submit"
            disabled={isLoading}
            className="!w-full !h-11 !rounded-lg !bg-[#ff6b00] hover:!bg-[#e85f00] !text-white !normal-case !font-semibold !shadow-md"
          >
            {isLoading ? (
              <>
                <CircularProgress
                  color="inherit"
                  size={19}
                  className="!mr-2"
                />
                Publishing...
              </>
            ) : (
              <>
                <FaCloudUploadAlt className="text-lg mr-2" />
                Publish and View
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

const AddSubCategory = () => {
  const context = useContext(MyContext);

  const handleResponse = (type, message) => {
    context.openAlertBox(type, message);
  };

  return (
    <section className="min-h-screen bg-[#f8f9fc] p-3 sm:p-5 md:p-8">

      {/* PAGE HEADER */}
      <div className="max-w-7xl mx-auto">

        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center">
              <MdOutlineAccountTree className="text-[#ff6b00] text-2xl" />
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                Add Sub Categories
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Create sub categories and third level categories
              </p>
            </div>
          </div>
        </div>

        {/* FORMS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">

          <CategoryFormBlock
            level="Add Sub Category"
            catData={context?.catData || []}
            onSubmit={handleResponse}
          />

          <CategoryFormBlock
            level="Add Third Level Category"
            catData={context?.catData || []}
            isThirdLevel={true}
            onSubmit={handleResponse}
          />

        </div>
      </div>
    </section>
  );
};

export default AddSubCategory;
