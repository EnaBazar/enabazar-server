
import {
  Button,
  Input,
  MenuItem,
  Select,
  CircularProgress,
} from "@mui/material";

import React, { useContext, useEffect, useState } from "react";
import { FaRegTrashAlt } from "react-icons/fa";
import { MdOutlineModeEdit } from "react-icons/md";
import { IoMdCheckmark, IoMdClose } from "react-icons/io";
import { MyContext } from "../../App";
import { deleteData, editData } from "../../utils/api";

export const EditSubCatBox = (props) => {
  const context = useContext(MyContext);

  const [editMode, setEditMode] = useState(false);
  const [selectVal, setSelectVal] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formFields, setFormFields] = useState({
    name: "",
    parentCatName: null,
    parentId: "",
  });

  useEffect(() => {
    setFormFields({
      name: props?.name || "",
      parentCatName: props?.selectedCatName || null,
      parentId: props?.selectedCat || "",
    });

    setSelectVal(props?.selectedCat || "");
  }, [props?.name, props?.selectedCat, props?.selectedCatName]);

  const onChangeInput = (e) => {
    const { name, value } = e.target;

    setFormFields((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleChange = (event) => {
    const value = event.target.value;
    setSelectVal(value);

    const selectedItem = props?.catData?.find(
      (cat) => cat._id === value
    );

    setFormFields((prev) => ({
      ...prev,
      parentId: value,
      parentCatName: selectedItem?.name || "",
    }));
  };

  const handleCancel = () => {
    setFormFields({
      name: props?.name || "",
      parentCatName: props?.selectedCatName || null,
      parentId: props?.selectedCat || "",
    });

    setSelectVal(props?.selectedCat || "");
    setEditMode(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formFields.name.trim()) {
      context.openAlertBox("error", "Please enter Category Name");
      return;
    }

    if (!props?.id) {
      context.openAlertBox("error", "Category ID পাওয়া যায়নি");
      return;
    }

    setIsLoading(true);

    try {
      const res = await editData(
        `/category/${props?.id}`,
        {
          ...formFields,
          name: formFields.name.trim(),
        }
      );

      context.openAlertBox(
        "success",
        res?.data?.message || "সফলভাবে আপডেট হয়েছে"
      );

      await context?.getCat();

      setEditMode(false);
    } catch (error) {
      context.openAlertBox(
        "error",
        error?.response?.data?.message || "আপডেট করতে সমস্যা হয়েছে"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const deleteCat = async (id) => {
    if (!id) {
      context.openAlertBox("error", "ID পাওয়া যায়নি");
      return;
    }

    if (!window.confirm("আপনি কি সত্যিই ডিলিট করতে চান?")) return;

    setIsDeleting(true);

    try {
      const res = await deleteData(`/category/${id}`);

      context.openAlertBox(
        "success",
        res?.data?.message || "সাব-ক্যাটাগরি ডিলিট হয়েছে"
      );

      await context?.getCat();
    } catch (error) {
      context.openAlertBox(
        "error",
        error?.response?.data?.message || "ডিলিট করতে সমস্যা হয়েছে"
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <form
      className="w-full"
      onSubmit={handleSubmit}
    >
      {editMode ? (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full">

          {/* PARENT CATEGORY */}
          <Select
            className="w-full sm:!w-[180px]"
            size="small"
            value={selectVal}
            onChange={handleChange}
            displayEmpty
            disabled={isLoading}
            sx={{
              borderRadius: "9px",
              backgroundColor: "#fff",
              fontSize: "13px",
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
            <MenuItem value="" disabled>
              Select Category
            </MenuItem>

            {props?.catData?.map((item) => (
              <MenuItem key={item?._id} value={item?._id}>
                {item?.name}
              </MenuItem>
            ))}
          </Select>

          {/* CATEGORY NAME */}
          <Input
            type="text"
            name="name"
            value={formFields?.name}
            onChange={onChangeInput}
            disabled={isLoading}
            placeholder="Enter sub category name"
            disableUnderline
            className="!w-full sm:!flex-1"
            sx={{
              height: "40px",
              border: "1px solid #e5e7eb",
              borderRadius: "9px",
              padding: "0 12px",
              fontSize: "13px",
              backgroundColor: "#fff",
              "&:hover": {
                borderColor: "#ff6b00",
              },
              "&.Mui-focused": {
                borderColor: "#ff6b00",
              },
            }}
          />

          {/* ACTION BUTTONS */}
          <div className="flex items-center gap-2">
            <Button
              type="submit"
              disabled={isLoading}
              className="!bg-[#ff6b00] hover:!bg-[#e85f00] !text-white !rounded-lg !px-4 !h-10 !normal-case !font-semibold"
            >
              {isLoading ? (
                <CircularProgress color="inherit" size={18} />
              ) : (
                <>
                  <IoMdCheckmark className="mr-1 text-lg" />
                  Save
                </>
              )}
            </Button>

            <Button
              type="button"
              disabled={isLoading}
              onClick={handleCancel}
              className="!bg-gray-100 hover:!bg-gray-200 !text-gray-600 !rounded-lg !px-3 !h-10 !normal-case"
            >
              <IoMdClose className="mr-1 text-lg" />
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex w-full items-center justify-between gap-3">

          {/* CATEGORY NAME */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-2 h-2 rounded-full bg-[#ff6b00] shrink-0" />

            <span className="font-semibold text-sm text-gray-700 break-words">
              {props?.name}
            </span>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              disabled={isDeleting}
              onClick={() => setEditMode(true)}
              className="!min-w-[36px] !w-9 !h-9 !rounded-lg !bg-orange-50 !text-[#ff6b00] hover:!bg-[#ff6b00] hover:!text-white"
              title="Edit Category"
            >
              <MdOutlineModeEdit className="text-lg" />
            </Button>

            <Button
              type="button"
              disabled={isDeleting}
              onClick={() => deleteCat(props?.id)}
              className="!min-w-[36px] !w-9 !h-9 !rounded-lg !bg-red-50 !text-red-500 hover:!bg-red-500 hover:!text-white"
              title="Delete Category"
            >
              {isDeleting ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <FaRegTrashAlt className="text-sm" />
              )}
            </Button>
          </div>
        </div>
      )}
    </form>
  );
};

export default EditSubCatBox;
