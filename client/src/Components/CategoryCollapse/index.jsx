
import React, { useState } from "react";
import Button from "@mui/material/Button";
import { FaRegSquarePlus } from "react-icons/fa6";
import { FiMinusSquare } from "react-icons/fi";
import { Link } from "react-router-dom";

const CategoryCollapse = (props) => {
  const [submenuIndex, setSubmenuIndex] = useState(null);
  const [innerSubmenuIndex, setInnerSubmenuIndex] = useState(null);

  const catData = props?.data || [];

  const toggleSubmenu = (index) => {
    setSubmenuIndex((prev) => (prev === index ? null : index));
    setInnerSubmenuIndex(null);
  };

  const toggleInnerSubmenu = (index) => {
    setInnerSubmenuIndex((prev) => (prev === index ? null : index));
  };

  const closeDrawer = () => {
    props?.onCategorySelect?.();
  };

  return (
    <div className="w-full">
      <ul className="w-full space-y-1">

        {catData.map((cat, index) => (
          <li
            key={cat?._id || index}
            className="relative list-none"
          >
            {/* Main Category */}
            <div className="relative flex items-center rounded-xl transition hover:bg-orange-50">

              <Button
                component={Link}
                to={`/product?catId=${cat?._id}`}
                onClick={closeDrawer}
                className="!min-h-[44px] !w-full !justify-start !rounded-xl !px-3 !pr-12 !text-left !text-[13px] !font-semibold !normal-case !text-gray-700 hover:!text-[#FC8934]"
              >
                {cat?.name}
              </Button>

              {cat?.children?.length > 0 && (
                <button
                  type="button"
                  aria-label="Expand category"
                  onClick={() => toggleSubmenu(index)}
                  className="absolute right-3 flex h-8 w-8 items-center justify-center rounded-lg text-[#FC8934] hover:bg-orange-100"
                >
                  {submenuIndex === index ? (
                    <FiMinusSquare size={17} />
                  ) : (
                    <FaRegSquarePlus size={17} />
                  )}
                </button>
              )}
            </div>

            {/* Sub Categories */}
            {submenuIndex === index && cat?.children?.length > 0 && (
              <ul className="ml-3 mt-1 space-y-1 border-l-2 border-orange-100 pl-2">

                {cat.children.map((subCat, subIndex) => (
                  <li
                    key={subCat?._id || subIndex}
                    className="relative list-none"
                  >
                    <div className="relative flex items-center rounded-lg hover:bg-orange-50">

                      <Button
                        component={Link}
                        to={`/product?subCatId=${subCat?._id}`}
                        onClick={closeDrawer}
                        className="!min-h-[40px] !w-full !justify-start !rounded-lg !px-3 !pr-12 !text-left !text-[12px] !font-medium !normal-case !text-gray-600 hover:!text-[#FC8934]"
                      >
                        {subCat?.name}
                      </Button>

                      {subCat?.children?.length > 0 && (
                        <button
                          type="button"
                          aria-label="Expand subcategory"
                          onClick={() => toggleInnerSubmenu(subIndex)}
                          className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-lg text-[#FC8934] hover:bg-orange-100"
                        >
                          {innerSubmenuIndex === subIndex ? (
                            <FiMinusSquare size={16} />
                          ) : (
                            <FaRegSquarePlus size={16} />
                          )}
                        </button>
                      )}
                    </div>

                    {/* Third Level Categories */}
                    {innerSubmenuIndex === subIndex &&
                      subCat?.children?.length > 0 && (
                        <ul className="ml-3 mt-1 space-y-1 border-l-2 border-gray-100 pl-2">

                          {subCat.children.map((third, i) => (
                            <li
                              key={third?._id || i}
                              className="list-none"
                            >
                              <Button
                                component={Link}
                                to={`/product?thirdLavelCatId=${third?._id}`}
                                onClick={closeDrawer}
                                className="!min-h-[36px] !w-full !justify-start !rounded-lg !px-3 !text-left !text-[12px] !font-normal !normal-case !text-gray-500 hover:!bg-orange-50 hover:!text-[#FC8934]"
                              >
                                {third?.name}
                              </Button>
                            </li>
                          ))}

                        </ul>
                      )}
                  </li>
                ))}

              </ul>
            )}
          </li>
        ))}

      </ul>

      {catData.length === 0 && (
        <p className="p-5 text-center text-sm text-gray-400">
          No categories available
        </p>
      )}
    </div>
  );
};

export default CategoryCollapse;
