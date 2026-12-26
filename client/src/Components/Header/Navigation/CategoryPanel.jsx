
import React from "react";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import { IoCloseSharp } from "react-icons/io5";
import { RiMenu2Fill } from "react-icons/ri";
import CategoryCollapse from "../../CategoryCollapse";

const CategoryPanel = (props) => {

  const closeDrawer = () => {
    props.setisOpenCatPanel(false);
  };

  const DrawerList = (
    <Box
      sx={{ width: 280, maxWidth: "85vw" }}
      role="presentation"
      className="categoryPanel h-full bg-white"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-orange-100 bg-orange-50 px-4 py-4">
        <h3 className="flex items-center gap-2 text-[15px] font-bold text-gray-800">
          <RiMenu2Fill className="text-[#FC8934] text-[20px]" />
          Shop By Categories
        </h3>

        <button
          type="button"
          onClick={closeDrawer}
          aria-label="Close categories"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-600 transition hover:bg-orange-100 hover:text-[#FC8934]"
        >
          <IoCloseSharp className="text-[22px]" />
        </button>
      </div>

      {/* Categories */}
      <div className="h-[calc(100%-65px)] overflow-y-auto p-2">
        {props?.data?.length > 0 ? (
          <CategoryCollapse data={props.data} />
        ) : (
          <p className="p-4 text-center text-sm text-gray-500">
            No categories available
          </p>
        )}
      </div>
    </Box>
  );

  return (
    <Drawer
      anchor="left"
      open={Boolean(props.isOpenCatPanel)}
      onClose={closeDrawer}
    >
      {DrawerList}
    </Drawer>
  );
};

export default CategoryPanel;
