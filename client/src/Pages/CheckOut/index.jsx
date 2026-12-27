
import React, { useContext, useEffect, useMemo, useState } from "react";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Radio from "@mui/material/Radio";

import { BsFillBagCheckFill } from "react-icons/bs";
import { FaPlus } from "react-icons/fa6";
import {
  MdLocationOn,
  MdDeleteOutline,
  MdEdit,
  MdLocalShipping,
  MdLock,
} from "react-icons/md";

import { MyContext } from "../../App";
import {
  deleteData,
  fetchDataFromApi,
  postData,
} from "../../utils/api";

import { useNavigate } from "react-router-dom";

const CheckOut = () => {
  const context = useContext(MyContext);
  const navigate = useNavigate();

  const [selectedAddress, setSelectedAddress] = useState("");
  const [selecteddelivery, setSelecteddelivery] = useState(0);
  const [loading, setLoading] = useState(false);
  const [deliverySettings, setDeliverySettings] = useState(null);

  // Load Delivery Settings
  useEffect(() => {
    const getDeliverySettings = async () => {
      try {
        const res = await fetchDataFromApi("/delivery-settings");

        const settings =
          res?.data?.settings ||
          res?.data ||
          res?.settings ||
          res;

        setDeliverySettings(settings);
      } catch (error) {
        console.error("Delivery settings error:", error);
      }
    };

    getDeliverySettings();
  }, []);

  const addresses = context?.userData?.address_details || [];
  const cartItems = context?.cartData || [];



  // Calculate Subtotal
  const subTotalAmount = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      const itemSubtotal =
        Number(item?.subTotal) ||
        Number(item?.price || 0) * Number(item?.quantity || 0);

      return sum + itemSubtotal;
    }, 0);
  }, [cartItems]);

  // Free Delivery Calculation
  // Priority: Global > Product > Minimum Order > Special Day > Normal
  const freeDeliveryInfo = useMemo(() => {

    // Priority 1: Global Free Delivery
    if (deliverySettings?.globalFreeDelivery?.enabled === true) {
      return {
        isFree: true,
        reason: "global",
      };
    }

    // Priority 2: Product-wise Free Delivery
    const hasFreeDeliveryProduct = cartItems.some(
      (item) => item?.isFreeDelivery === true
    );

    if (hasFreeDeliveryProduct) {
      return {
        isFree: true,
        reason: "product",
      };
    }

    // Priority 3: Minimum Order Free Delivery
    const minimumSettings =
      deliverySettings?.minimumOrderFreeDelivery;

    if (
      minimumSettings?.enabled === true &&
      subTotalAmount >= Number(minimumSettings?.minimumAmount || 0)
    ) {
      return {
        isFree: true,
        reason: "minimum",
      };
    }

    // Priority 4: Special Day Free Delivery
    const specialDay = deliverySettings?.specialDay;

    const now = Date.now();

    const startDate = specialDay?.startDate
      ? new Date(specialDay.startDate).getTime()
      : null;

    const endDate = specialDay?.endDate
      ? new Date(specialDay.endDate).getTime()
      : null;

    if (
      specialDay?.enabled === true &&
      startDate !== null &&
      endDate !== null &&
      Number.isFinite(startDate) &&
      Number.isFinite(endDate) &&
      now >= startDate &&
      now <= endDate &&
      subTotalAmount >= Number(specialDay?.minimumAmount || 0)
    ) {
      return {
        isFree: true,
        reason: "specialDay",
      };
    }

    // Priority 5: Normal Delivery Charge
    return {
      isFree: false,
      reason: "",
    };

  }, [cartItems, deliverySettings, subTotalAmount]);

  // Final Delivery Charge
  const finalDeliveryCharge = freeDeliveryInfo.isFree
    ? 0
    : Number(selecteddelivery || 0);

  // Final Total
  const totalAmount = subTotalAmount + finalDeliveryCharge;

  // Total Quantity
  const totalQuantity = cartItems.reduce(
    (sum, item) => sum + Number(item?.quantity || 0),
    0
  );

  // Scroll to top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Default Delivery Address
  useEffect(() => {
    if (addresses.length > 0 && !selectedAddress) {
      const address = addresses[0];

      setSelectedAddress(address?._id || "");
      setSelecteddelivery(Number(address?.deliverylocation || 0));
    }
  }, [addresses, selectedAddress]);

  const formatPrice = (amount) =>
    Number(amount || 0).toLocaleString("en-BD");

  // Edit Address
  const editAddress = (id) => {
    context?.setAddressMode("edit");
    context?.setAddressId(id);
    context?.setOpenAddressPanel(true);
  };

  // Add Address
  const addAddress = () => {
    context?.setAddressMode("add");
    context?.setOpenAddressPanel(true);
  };

  // Remove Address
  const removeAddress = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) return;

    try {
      const res = await deleteData(`/address/${id}`);

      if (res?.error === true) {
        context?.openAlertBox(
          "error",
          res?.message || "Unable to remove address"
        );
        return;
      }

      context?.openAlertBox("success", "Address removed successfully");

      window.location.reload();
    } catch (error) {
      console.error("Address delete error:", error);
      context?.openAlertBox("error", "Unable to remove address");
    }
  };

  // Select Address
  const handleChange = async (address) => {
    setSelectedAddress(address?._id || "");
    setSelecteddelivery(Number(address?.deliverylocation || 0));

    try {
      const res = await fetchDataFromApi(
        `/address/selectAddress/${address?._id}`
      );

      if (res?.address) {
        setSelecteddelivery(
          Number(res.address.deliverylocation || 0)
        );
      }
    } catch (error) {
      console.error("Address selection error:", error);
    }
  };

  // Cash on Delivery
  const cashOnDelivery = async () => {
    const user = context?.userData;

    if (!user?._id) {
      context?.openAlertBox("error", "Please login first!");
      navigate("/login");
      return;
    }

    if (!addresses.length || !selectedAddress) {
      context?.openAlertBox(
        "error",
        "Please select a delivery address!"
      );
      return;
    }

    if (!cartItems.length) {
      context?.openAlertBox("error", "Your cart is empty!");
      return;
    }

    setLoading(true);

    const selectedAddressData = addresses.find(
      (address) => address?._id === selectedAddress
    );

    const payLoad = {
      userId: user?._id,
      products: cartItems,
      paymentId: "",
      payment_status: "Cash On Delivery",
      delivery_address: selectedAddress,
      subTotalAmt: subTotalAmount,
      delivery_charge: finalDeliveryCharge,
      totalAmt: totalAmount,
      date: new Date().toLocaleString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }),
    };

    try {
      const res = await postData("/order/create", payLoad);

      if (res?.error) {
        context?.openAlertBox(
          "error",
          res?.message || "Order creation failed"
        );
        navigate("/order/failed");
        return;
      }

      // Empty Cart after successful order
      try {
        await deleteData(`/cart/emptycart/${user?._id}`);
      } catch (cartError) {
        console.error("Cart clearing error:", cartError);
      }

      context?.setCartData([]);

      context?.openAlertBox(
        "success",
        res?.message || "Order placed successfully!"
      );

      // Send SMS
      try {
        await postData("/sms/order-confirm", {
          mobile: user?.mobile,
          name: user?.name,
          orderId: res?.order?.orderId,
          total:
            res?.deliveryInfo?.totalAmt ??
            res?.order?.totalAmt ??
            totalAmount,
          products: cartItems,
          address: selectedAddressData?.address_line,
        });
      } catch (smsError) {
        console.error("SMS sending failed:", smsError);
      }

      navigate("/order/success", {
        state: { order: res?.order },
      });
    } catch (error) {
      console.error("Order error:", error);

      context?.openAlertBox(
        "error",
        "Something went wrong while placing your order!"
      );

      navigate("/order/failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen bg-[#f8f8f8] py-8 md:py-12">
      <div className="container mx-auto w-[94%] max-w-[1250px]">

        {/* Page Heading */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center">
              <BsFillBagCheckFill className="text-[#FC8934] text-2xl" />
            </div>

            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                Checkout
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Complete your order securely
              </p>
            </div>
          </div>

          {/* Checkout Steps */}
          <div className="flex items-center gap-3 mt-6 text-xs sm:text-sm flex-wrap !mb-4">
            <span className="text-[#FC8934] font-semibold">
              01. Delivery Address
            </span>

            <span className="w-8 h-[1px] bg-gray-300"></span>

            <span className="text-[#FC8934] font-semibold">
              02. Order Summary
            </span>

            <span className="w-8 h-[1px] bg-gray-300"></span>

            <span className="text-gray-400">
              03. Confirmation
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT: ADDRESS SECTION */}
          <div className="lg:col-span-2">

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-7">

              <div className="flex items-center justify-between gap-3 flex-wrap !mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
                    <MdLocationOn className="text-[#FC8934] text-2xl" />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-gray-800">
                      Delivery Address
                    </h2>
                    <p className="text-xs text-gray-500">
                      Select where you want your order delivered
                    </p>
                  </div>
                </div>

                <Button
                  onClick={addAddress}
                  variant="outlined"
                  startIcon={<FaPlus />}
                  className="!normal-case !border-[#FC8934] !text-[#FC8934] !rounded-xl !font-semibold"
                >
                  Add New Address
                </Button>
              </div>

              {/* Address List */}
              {addresses.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {addresses.map((address, index) => {
                    const isSelected =
                      selectedAddress === address?._id;

                    return (
                      <div
                        key={address?._id || index}
                        onClick={() => handleChange(address)}
                        className={`relative flex gap-3 p-4 md:p-5 rounded-xl border-2 cursor-pointer transition-all ${
                          isSelected
                            ? "border-[#FC8934] bg-orange-50/50"
                            : "border-gray-100 hover:border-orange-200"
                        }`}
                      >
                        <Radio
                          checked={isSelected}
                          onChange={() => handleChange(address)}
                          sx={{
                            color: "#FC8934",
                            "&.Mui-checked": {
                              color: "#FC8934",
                            },
                            padding: "2px",
                          }}
                        />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-3 py-1 rounded-md bg-orange-100 text-[#E87520] text-xs font-bold uppercase">
                              {address?.addressType || "Address"}
                            </span>

                            {isSelected && (
                              <span className="text-xs text-green-600 font-semibold">
                                Selected
                              </span>
                            )}
                          </div>

                          <h3 className="text-sm font-bold text-gray-800 mt-3">
                            {context?.userData?.name}
                          </h3>

                          <p className="text-sm text-gray-600 mt-1">
                            {context?.userData?.mobile}
                          </p>

                          <p className="text-sm text-gray-600 mt-2 leading-6">
                            {address?.address_line}, {address?.city},{" "}
                            {address?.state}
                          </p>

                          <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
                            <MdLocalShipping className="text-[#FC8934] text-base" />

                            Delivery Charge:{" "}

                            {freeDeliveryInfo.isFree ? (
                              <span className="text-green-600 font-bold">
                                FREE
                              </span>
                            ) : (
                              <span className="font-semibold">
                                ৳{formatPrice(address?.deliverylocation)}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Address Actions */}
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              editAddress(address?._id);
                            }}
                            className="w-9 h-9 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 flex items-center justify-center transition"
                            title="Edit address"
                          >
                            <MdEdit className="text-lg" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeAddress(address?._id);
                            }}
                            className="w-9 h-9 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition"
                            title="Delete address"
                          >
                            <MdDeleteOutline className="text-xl" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 flex flex-col items-center justify-center text-center bg-gray-50 rounded-xl">
                  <img
                    src="/emptyaddress.png"
                    alt="No address"
                    className="w-28 mb-4"
                  />

                  <h3 className="text-lg font-bold text-gray-700">
                    No Delivery Address
                  </h3>

                  <p className="text-sm text-gray-500 mt-2">
                    Please add your delivery address to continue.
                  </p>

                  <Button
                    onClick={addAddress}
                    startIcon={<FaPlus />}
                    className="!mt-5 !bg-[#FC8934] !text-white !normal-case !rounded-xl"
                  >
                    Add Address
                  </Button>
                </div>
              )}
            </div>

            {/* Secure Checkout */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6 mt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                  <MdLock className="text-green-600 text-2xl" />
                </div>

                <div>
                  <h3 className="font-bold text-gray-800">
                    Secure Checkout
                  </h3>
                  <p className="text-xs text-gray-500">
                    Your order information is processed securely.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: ORDER SUMMARY */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6 lg:sticky lg:top-24">

              <h2 className="text-xl font-bold text-gray-800 pb-4 border-b border-gray-100">
                Your Order
              </h2>

              {/* Cart Items */}
              <div className="max-h-[330px] overflow-y-auto pr-1">
                {cartItems.length > 0 ? (
                  cartItems.map((item, index) => {
                    const itemSubtotal =
                      Number(item?.subTotal) ||
                      Number(item?.price || 0) *
                        Number(item?.quantity || 0);

                    return (
                      <div
                        key={item?._id || index}
                        className="flex items-center gap-3 py-4 border-b border-dashed border-gray-200"
                      >
                        <div className="w-[65px] h-[65px] rounded-xl bg-gray-50 overflow-hidden flex-shrink-0">
                          <img
                            src={item?.image}
                            alt={item?.productTitle || "Product"}
                            className="w-full h-full object-contain"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-gray-800 line-clamp-2">
                            {item?.productTitle}
                          </h4>

                          {item?.selectedOptions &&
                            Object.keys(item.selectedOptions).length > 0 && (
                              <p className="text-xs text-gray-500 mt-1">
                                {Object.entries(item.selectedOptions)
                                  .map(([key, value]) => `${key}: ${value}`)
                                  .join(" | ")}
                              </p>
                            )}

                          <p className="text-xs text-gray-500 mt-1">
                            Qty: {item?.quantity}
                          </p>
                        </div>

                        <div className="text-right flex-shrink-0">
                          <p className="text-sm font-bold text-gray-800">
                            ৳{formatPrice(itemSubtotal)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-8 text-center">
                    <p className="text-sm text-gray-500">
                      Your cart is empty.
                    </p>
                  </div>
                )}
              </div>

              {/* Price Summary */}
              <div className="space-y-4 mt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    Subtotal ({totalQuantity} items)
                  </span>

                  <span className="font-semibold text-gray-800">
                    ৳{formatPrice(subTotalAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    Delivery Charge
                  </span>

                  {freeDeliveryInfo.isFree ? (
                    <span className="font-bold text-green-600">
                      FREE
                    </span>
                  ) : (
                    <span className="font-semibold text-gray-800">
                      ৳{formatPrice(finalDeliveryCharge)}
                    </span>
                  )}
                </div>

                <div className="border-t border-dashed border-gray-200 pt-4 flex items-center justify-between">
                  <span className="text-base font-bold text-gray-800">
                    Total Amount
                  </span>

                  <span className="text-2xl font-bold text-[#FC8934]">
                    ৳{formatPrice(totalAmount)}
                  </span>
                </div>
              </div>

              {/* COD Button */}
              <Button
                fullWidth
                type="button"
                onClick={cashOnDelivery}
                disabled={loading || cartItems.length === 0}
                startIcon={
                  loading ? (
                    <CircularProgress size={19} color="inherit" />
                  ) : (
                    <BsFillBagCheckFill />
                  )
                }
                className="!mt-6 !py-3.5 !rounded-xl !bg-[#FC8934] hover:!bg-[#ed7620] !text-white !font-bold !text-sm !normal-case disabled:!bg-gray-300"
              >
                {loading
                  ? "Processing Order..."
                  : "Confirm Cash on Delivery"}
              </Button>

              <p className="text-center text-xs text-gray-400 !mt-3">
                Thank you for shopping with InaBazar ❤️
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CheckOut;
