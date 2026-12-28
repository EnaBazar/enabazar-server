
import React, { useContext, useState } from "react";
import { Button } from "@mui/material";
import { IoMdAdd } from "react-icons/io";
import { FaAngleDown } from "react-icons/fa";
import { MdCategory } from "react-icons/md";
import { MyContext } from "../../App";
import EditSubCatBox from "./EditSubCatBox";

const SubCategoryList = () => {
  const context = useContext(MyContext);
  const [isOpen, setIsOpen] = useState(null);

  const expend = (index) => {
    setIsOpen(isOpen === index ? null : index);
  };

  const categories = context?.catData || [];

  return (
    <div className="w-full">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-3 mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
            Sub Category List
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage your categories and sub categories
          </p>
        </div>

        <Button
          onClick={() =>
            context.setIsOpenFullScreenPanel({
              open: true,
              model: "AddNewSubCategory",
            })
          }
          className="!bg-[#ff6b00] hover:!bg-[#e85f00] !text-white !rounded-lg !px-4 !py-2 !normal-case !font-semibold !shadow-md !w-full sm:!w-auto"
        >
          <IoMdAdd className="text-xl mr-1" />
          Add Sub Category
        </Button>
      </div>

      {/* CATEGORY CARD */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-orange-50 flex items-center justify-center">
              <MdCategory className="text-[#ff6b00] text-xl" />
            </div>

            <div>
              <h3 className="font-bold text-gray-800">
                All Categories
              </h3>
              <p className="text-xs text-gray-500">
                {categories.length} main categories
              </p>
            </div>
          </div>
        </div>

        <div className="p-3 sm:p-5">
          {categories.length > 0 ? (
            <ul className="w-full space-y-2">
              {categories.map((firstLavelCat, index) => (
                <li
                  className="w-full border border-gray-100 rounded-xl overflow-hidden"
                  key={firstLavelCat?._id || index}
                >
                  {/* MAIN CATEGORY */}
                  <div
                    className={`flex items-center w-full p-3 sm:px-4 transition-colors ${
                      isOpen === index
                        ? "bg-orange-50"
                        : "bg-gray-50 hover:bg-orange-50/50"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center shrink-0">
                        <MdCategory className="text-[#ff6b00]" />
                      </div>

                      <span className="font-semibold text-gray-800 text-sm sm:text-base truncate">
                        {firstLavelCat?.name}
                      </span>
                    </div>

                    <Button
                      onClick={() => expend(index)}
                      className={`!min-w-[36px] !w-9 !h-9 !ml-auto !rounded-lg !transition-all ${
                        isOpen === index
                          ? "!bg-[#ff6b00] !text-white"
                          : "!bg-white !text-gray-600 hover:!bg-orange-100 hover:!text-[#ff6b00]"
                      }`}
                    >
                      <FaAngleDown
                        className={`transition-transform duration-300 ${
                          isOpen === index ? "rotate-180" : ""
                        }`}
                      />
                    </Button>
                  </div>

                  {/* SUB CATEGORIES */}
                  {isOpen === index && (
                    <div className="p-3 sm:p-4 bg-white border-t border-gray-100">
                      {firstLavelCat?.children?.length > 0 ? (
                        <ul className="w-full space-y-3">
                          {firstLavelCat.children.map((subCat, index_) => (
                            <li
                              className="w-full"
                              key={subCat?._id || index_}
                            >
                              <div className="rounded-lg border border-orange-100 bg-orange-50/40 p-2 sm:p-3">
                                <EditSubCatBox
                                  name={subCat?.name}
                                  id={subCat?._id}
                                  catData={context?.catData}
                                  index={index_}
                                  selectedCat={subCat?.parentId}
                                  selectedCatName={subCat?.parentCatName}
                                />
                              </div>

                              {/* THIRD LEVEL CATEGORY */}
                              {subCat?.children?.length > 0 && (
                                <ul className="pl-3 sm:pl-6 mt-2 space-y-2">
                                  {subCat.children.map(
                                    (thridlevel, index__) => (
                                      <li
                                        key={thridlevel?._id || index__}
                                        className="w-full rounded-lg border border-gray-100 bg-gray-50 p-2 sm:p-3"
                                      >
                                        <EditSubCatBox
                                          name={thridlevel?.name}
                                          catData={firstLavelCat?.children}
                                          index={index__}
                                          selectedCat={thridlevel?.parentId}
                                          selectedCatName={thridlevel?.parentCatName}
                                          id={thridlevel?._id}
                                        />
                                      </li>
                                    )
                                  )}
                                </ul>
                              )}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-center py-5 text-sm text-gray-400">
                          No sub categories found.
                        </div>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-12">
              <div className="w-14 h-14 mx-auto rounded-full bg-orange-50 flex items-center justify-center mb-3">
                <MdCategory className="text-3xl text-[#ff6b00]" />
              </div>
              <h3 className="font-semibold text-gray-700">
                No Categories Found
              </h3>
              <p className="text-sm text-gray-400 mt-1">
                Add a category to manage sub categories.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubCategoryList;
