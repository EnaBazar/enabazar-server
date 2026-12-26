
import React, { useState } from "react";
import { FaRegImages } from "react-icons/fa6";
import { uploadImages } from "../../utils/api";
import CircularProgress from "@mui/material/CircularProgress";

const UploadBox = (props) => {
  const [uploading, setUploading] = useState(false);

  const onChangeFile = async (e, apiEndPoint) => {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];

    const invalidFiles = files.filter(
      (file) => !allowedTypes.includes(file.type.toLowerCase())
    );

    if (invalidFiles.length > 0) {
      props?.openAlertBox?.(
        "error",
        "Please select only JPG, PNG or WEBP image files"
      );
      e.target.value = "";
      return;
    }

    const formdata = new FormData();

    files.forEach((file) => {
      formdata.append(props?.name || "images", file);
    });

    setUploading(true);

    try {
      const res = await uploadImages(apiEndPoint, formdata);

      if (res?.images && Array.isArray(res.images)) {
        if (props.setPreviewsFun) {
          props.setPreviewsFun(res.images);
        } else if (props.setBannerImagesFun) {
          props.setBannerImagesFun(res.images);
        }
      } else {
        props?.openAlertBox?.(
          "error",
          "Image upload failed or invalid server response"
        );
      }
    } catch (error) {
      console.error("Upload error:", error);
      props?.openAlertBox?.(
        "error",
        "An error occurred during image upload"
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="uploadBox p-3 w-full rounded-md overflow-hidden border border-dashed border-[rgba(0,0,0,0.3)] h-[150px] sm:h-[180px] bg-gray-200 cursor-pointer hover:bg-gray-300 flex flex-col items-center justify-center relative">
      {uploading ? (
        <CircularProgress />
      ) : (
        <>
          <FaRegImages className="text-[50px] sm:text-[60px] opacity-30 mb-2" />

          <h4 className="text-[14px] sm:text-[16px] text-center">
            Image Upload
          </h4>

          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            multiple={props.multiple ?? false}
            className="absolute top-0 left-0 w-full h-full z-50 opacity-0 cursor-pointer"
            onChange={(e) => onChangeFile(e, props?.url)}
            name={props?.name || "images"}
            disabled={uploading}
          />
        </>
      )}
    </div>
  );
};

export default UploadBox;
