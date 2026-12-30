
import React, { useContext, useEffect, useState } from "react";
import AccountSidebar from "../../Components/AccountSidebar";
import { MyContext } from "../../App";
import { deleteData, fetchDataFromApi } from "../../utils/api";
import AddressBox from "./addressBox";

import {
  FaMapMarkerAlt,
  FaPlus,
  FaHome,
  FaArrowRight,
} from "react-icons/fa";

const Address = () => {
  const [address, setAddress] = useState([]);
  const context = useContext(MyContext);

  useEffect(() => {
    if (context?.userData?._id) {
      setAddress(context?.userData?.address_details || []);
    }
  }, [context?.userData]);

  const handleAddAddress = () => {
    context?.setAddressMode("add");
    context?.setOpenAddressPanel(true);
  };

  const removeAddress = async (id) => {
    try {
      const res = await deleteData(`/address/${id}`);

      if (!res?.error) {
        const response = await fetchDataFromApi(
          `/address/get?userId=${context?.userData?._id}`
        );

        setAddress(response?.data || []);
        context?.openAlertBox("success", "Address Removed Successfully");
      } else {
        context?.openAlertBox("error", res?.message || "Unable to remove address");
      }
    } catch (error) {
      context?.openAlertBox("error", "Something went wrong");
    }
  };

  return (
    <section className="w-full bg-gray-50/50 py-6 lg:py-10">
      <div className="container mx-auto flex flex-col gap-5 px-3 sm:px-4 lg:flex-row lg:gap-6">

        {/* Sidebar */}
        <aside className="w-full lg:w-1/4">
          <AccountSidebar />
        </aside>

        {/* Main Content */}
        <main className="flex w-full flex-col gap-5 lg:w-3/4">

          <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">

            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-5">

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#FC8934]">
                  <FaMapMarkerAlt className="text-lg" />
                </div>

                <div>
                  <h2 className="text-sm font-bold text-gray-800">
                    My Addresses
                  </h2>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    Manage your delivery addresses
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-orange-50 px-3 py-1 text-[11px] font-semibold text-[#FC8934]">
                {address?.length || 0} Addresses
              </span>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-5">

              {/* Add Address Button */}
              <button
                type="button"
                onClick={handleAddAddress}
                className="group flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-orange-300 bg-orange-50/50 px-4 py-4 text-sm font-semibold text-[#ED7420] transition hover:border-[#FC8934] hover:bg-orange-50"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm transition group-hover:bg-[#FC8934] group-hover:text-white">
                  <FaPlus className="text-xs" />
                </span>

                Add New Address
              </button>

              {/* Address List */}
              <div className="mt-5">

                {address?.length > 0 ? (
                  <div className="flex flex-col gap-3">
                    {address.map((addr, index) => (
                      <AddressBox
                        address={addr}
                        key={addr?._id || index}
                        removeAddress={removeAddress}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-gray-100 bg-gray-50/70 px-4 py-10 text-center">

                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-[#FC8934]">
                      <FaHome className="text-2xl" />
                    </div>

                    <h3 className="text-sm font-bold text-gray-700 !mt-4">
                      No Address Found
                    </h3>

                    <p className="mt-1 max-w-[230px] text-xs leading-5 text-gray-500">
                      You haven't added any delivery address yet.
                    </p>

                    <button
                      type="button"
                      onClick={handleAddAddress}
                      className="mt-4 flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#FC8934] to-[#ED7420] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
                    >
                      Add Your First Address
                      <FaArrowRight />
                    </button>

                  </div>
                )}

              </div>
            </div>
          </div>
        </main>
      </div>
    </section>
  );
};

export default Address;
