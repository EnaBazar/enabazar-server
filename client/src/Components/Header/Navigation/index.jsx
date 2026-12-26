
import React, { useContext } from "react";
import Button from "@mui/material/Button";

import { RiMenu2Fill } from "react-icons/ri";
import { LiaAngleDownSolid } from "react-icons/lia";

import { Link } from "react-router-dom";

import CategoryPanel from "./CategoryPanel";
import "../Navigation/style.css";

import { MyContext } from "../../../App";
import { MobileNav } from "./mobileNav";

const Navigation = (props) => {

  const context = useContext(MyContext);

  // Categories
  const catData = context?.catData || [];

  // Header থেকে পাওয়া state
  const isOpenCatPanel = props.isOpenCatPanel;

  // Header-এর parent state পরিবর্তন
  const setisOpenCatPanel = props.setisOpenCatPanel;

  // Open Desktop Category Sidebar
  const openCategoryPanel = () => {
    setisOpenCatPanel?.(true);
  };

  // Close Category Sidebar
  const closeCategoryPanel = () => {
    setisOpenCatPanel?.(false);
  };

  return (
    <>
      {/* DESKTOP NAVIGATION */}
      {context?.windowWidth > 992 && (
        <nav className="navigation relative z-[90] w-full border-t border-gray-100 bg-white py-2">

          <div className="container mx-auto flex items-center justify-between gap-5 px-3">

            {/* CATEGORY BUTTON */}
            <div className="CatMenu shrink-0">

              <Button
                onClick={openCategoryPanel}
                className="!flex !h-[42px] !min-w-[175px] !items-center !justify-between !gap-3 !rounded-lg !bg-[#FC8934] !px-4 !text-[13px] !font-bold !text-white hover:!bg-[#ed7826]"
              >

                <span className="flex items-center gap-2">
                  <RiMenu2Fill className="text-[19px]" />
                  Categories
                </span>

                <LiaAngleDownSolid className="text-[15px]" />

              </Button>

            </div>


            {/* CATEGORY LINKS */}
            <div className="col_2 min-w-0 flex-1">

              <ul className="nav flex items-center justify-end gap-1 !font-semibold xl:gap-3">

                {/* HOME */}
                <li className="list-none shrink-0">

                  <Link to="/">

                    <Button className="!rounded-md !px-3 !text-[12px] !font-semibold !text-gray-800 transition hover:!bg-orange-50 hover:!text-[#FC8934]">
                      Home
                    </Button>

                  </Link>

                </li>


                {/* DYNAMIC CATEGORIES */}
                {catData?.length > 0 &&
                  catData.map((cat) => (

                    <li
                      className="group relative list-none shrink-0"
                      key={cat?._id}
                    >

                      <Link to={`/product?catId=${cat?._id}`}>

                        <Button className="!rounded-md !px-2 !text-[11px] !font-semibold !text-gray-800 transition hover:!bg-orange-50 hover:!text-[#FC8934] xl:!px-3 xl:!text-[12px]">
                          {cat?.name}
                        </Button>

                      </Link>


                      {/* SUBCATEGORY */}
                      {cat?.children?.length > 0 && (

                        <div className="submenu invisible absolute left-0 top-full z-[120] min-w-[190px] translate-y-2 rounded-lg border border-gray-100 bg-white py-2 opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">

                          <ul>

                            {cat.children.map((subCat) => (

                              <li
                                className="group/sub relative list-none"
                                key={subCat?._id}
                              >

                                <Link
                                  to={`/product?subCatId=${subCat?._id}`}
                                  className="flex items-center justify-between px-4 py-2.5 text-[12px] font-medium text-gray-700 transition hover:bg-orange-50 hover:text-[#FC8934]"
                                >

                                  {subCat?.name}

                                  {subCat?.children?.length > 0 && (
                                    <LiaAngleDownSolid className="rotate-[-90deg]" />
                                  )}

                                </Link>


                                {/* THIRD LEVEL CATEGORY */}
                                {subCat?.children?.length > 0 && (

                                  <div className="invisible absolute left-full top-0 z-[130] min-w-[190px] rounded-lg border border-gray-100 bg-white py-2 opacity-0 shadow-xl transition-all duration-200 group-hover/sub:visible group-hover/sub:opacity-100">

                                    {subCat.children.map((thirdCat) => (

                                      <Link
                                        key={thirdCat?._id}
                                        to={`/product?thirdLavelCatId=${thirdCat?._id}`}
                                        className="block px-4 py-2.5 text-[12px] font-medium text-gray-700 transition hover:bg-orange-50 hover:text-[#FC8934]"
                                      >

                                        {thirdCat?.name}

                                      </Link>

                                    ))}

                                  </div>

                                )}

                              </li>

                            ))}

                          </ul>

                        </div>

                      )}

                    </li>

                  ))}

              </ul>

            </div>

          </div>

        </nav>
      )}


      {/* CATEGORY SIDEBAR */}
      {catData?.length > 0 && (

        <CategoryPanel
          isOpenCatPanel={isOpenCatPanel}
          setisOpenCatPanel={setisOpenCatPanel}
          data={catData}
        />

      )}


      {/* MOBILE NAVIGATION */}
      {context?.windowWidth <= 992 && (

        <MobileNav />

      )}

    </>
  );
};

export default Navigation;
