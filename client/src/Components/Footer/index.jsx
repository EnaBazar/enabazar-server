import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { LiaShippingFastSolid, LiaGiftSolid } from "react-icons/lia";
import { TbTruckReturn } from "react-icons/tb";
import { RiCustomerService2Line } from "react-icons/ri";
import { BsWallet2 } from "react-icons/bs";
import { IoChatboxOutline, IoCloseSharp } from "react-icons/io5";
import { FaFacebookF, FaPinterestP, FaInstagram } from "react-icons/fa";
import { AiOutlineYoutube } from "react-icons/ai";
import {
  MdOutlineLocationOn,
  MdOutlineMail,
   MdCheckCircle ,
  MdOutlinePhone,
  MdArrowForward,
} from "react-icons/md";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";

import CartPanel from "../CartPanel";
import { MyContext } from "../../App";
import ProductZoom from "../ProductZoom";
import ProductDetailsComponant from "../ProductDetailsComponant";
import Addaddress from "../../Pages/MyAccount/addAddress";
import LoginPanel from "../../Pages/Loginpanel";
import RegisterPanel from "../../Pages/RegisterPanel";
import VerifyOtpPanel from "../../Pages/Register/VerifyOtpPanel";
import UpdateVerifyOtp from "../../Pages/Register/UpdateVerifyOtp";

const features = [
  { icon: LiaShippingFastSolid, title: "ফ্রী ডেলিভারি", desc: "১,৫০০ টাকার বেশি কেনাকাটায়" },
  { icon: TbTruckReturn, title: "৭ দিনের রিটার্ন", desc: "প্রযোজ্য শর্ত অনুযায়ী" },
  { icon: BsWallet2, title: "ক্যাশ অন ডেলিভারি", desc: "পণ্য হাতে পেয়ে পেমেন্ট" },
  { icon: LiaGiftSolid, title: "বিশেষ অফার", desc: "নিয়মিত কুপন ও ডিসকাউন্ট" },
  { icon: RiCustomerService2Line, title: "কাস্টমার সাপোর্ট", desc: "আপনার প্রয়োজনে পাশে আছি" },
];

const links = [
  { label: "ডেলিভারি তথ্য", to: "/delivery" },
  { label: "লগইন", to: "/login" },
  { label: "লিগ্যাল নোটিশ", to: "/ligalNotice" },
  { label: "নিরাপদ পেমেন্ট", to: "/securePayment" },
  { label: "শর্তাবলি", to: "/Terms_Conditions" },
  { label: "আমাদের সম্পর্কে", to: "/aboutUs" },
];

const socials = [
  { label: "Facebook", icon: FaFacebookF, href: "https://www.facebook.com/" },
  { label: "YouTube", icon: AiOutlineYoutube, href: "https://www.youtube.com/" },
  { label: "Pinterest", icon: FaPinterestP, href: "https://www.pinterest.com/" },
  { label: "Instagram", icon: FaInstagram, href: "https://www.instagram.com/" },
];

const dialogProps = {
  PaperProps: {
    sx: {
      width: "90%",
      maxWidth: 410,
      borderRadius: "18px",
      overflow: "hidden",
      boxShadow: "0 20px 60px rgba(0,0,0,.18)",
    },
  },
};

const CloseButton = ({ onClick }) => (
  <button
    type="button"
    aria-label="Close"
    onClick={onClick}
    className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-50 text-xl text-[#F47B2A] transition hover:bg-[#F47B2A] hover:text-white"
  >
    <IoCloseSharp />
  </button>
);

const Footer = () => {
  const context = useContext(MyContext);
  const cartItems = context?.cartData || [];
  const productModal = context?.openProductDetailsModel;

  return (
    <>
    

<footer className="relative z-10 mt-14 overflow-hidden bg-white">

  {/* Service Benefits */}
  <section className="relative border-y border-orange-100/80 bg-gradient-to-br from-[#fff9f4] via-white to-[#fff5ed]">
    <div className="container mx-auto px-4 py-8 lg:py-10">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0">
        {features.map(({ icon: Icon, title, desc }, index) => (
          <div
            key={title}
            className={`group flex items-center gap-4 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_12px_35px_rgba(244,123,42,0.10)] lg:rounded-none lg:px-5 ${
              index !== 0 ? "lg:border-l lg:border-orange-100" : ""
            }`}
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-[27px] text-[#F47B2A] shadow-sm ring-1 ring-orange-100 transition-all duration-300 group-hover:bg-[#F47B2A] group-hover:text-white group-hover:shadow-lg">
              <Icon />
            </span>

            <span className="min-w-0">
              <span className="block text-sm font-extrabold text-gray-800 transition-colors group-hover:text-[#F47B2A]">
                {title}
              </span>
              <span className="mt-1.5 block text-xs leading-5 text-gray-500">
                {desc}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  </section>

  {/* Main Footer */}
  <section className="relative overflow-hidden bg-white py-14 md:py-20">

    <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-orange-100/40 blur-3xl" />
    <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-orange-50 blur-3xl" />

    <div className="container relative mx-auto px-4">

      <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-9">

        {/* Brand */}
        <div className="lg:col-span-4">

          <Link to="/" className="inline-flex items-center">
            <img
              src="/logo.png"
              alt="InaBazar"
              className="h-14 w-auto object-contain"
            />
          </Link>

          <p className="mt-5 max-w-sm text-sm leading-8 text-gray-500">
            InaBazar আপনার প্রতিদিনের কেনাকাটাকে সহজ ও স্বাচ্ছন্দ্যময় করতে
            প্রতিশ্রুতিবদ্ধ। প্রয়োজনীয় পণ্য কিনুন নিশ্চিন্তে, ঘরে বসেই।
          </p>

          <div className="mt-7">
            <h4 className="mb-4 text-xs font-extrabold uppercase tracking-[2px] text-gray-800">
              Follow Us
            </h4>

            <div className="flex flex-wrap gap-3">
              {socials.map(({ label, icon: Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-orange-100 bg-white text-gray-600 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#F47B2A] hover:bg-[#F47B2A] hover:text-white hover:shadow-lg hover:shadow-orange-200"
                >
                  <Icon className="text-lg" />
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Quick Links */}
        <div className="lg:col-span-2">

          <div className="mb-7">
            <h3 className="text-base font-extrabold text-gray-900">
              কুইক লিংক
            </h3>
            <div className="mt-3 h-1 w-11 rounded-full bg-gradient-to-r from-[#F47B2A] to-orange-200" />
          </div>

          <ul className="space-y-4">
            {links.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="group flex items-center gap-2 text-sm text-gray-500 transition-all duration-300 hover:translate-x-1.5 hover:text-[#F47B2A]"
                >
                  <span className="text-[#F47B2A] transition-transform duration-300 group-hover:translate-x-1">
                    ›
                  </span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

        </div>

        {/* Contact */}
        <div className="lg:col-span-3">

          <div className="mb-7">
            <h3 className="text-base font-extrabold text-gray-900">
              যোগাযোগের তথ্য
            </h3>
            <div className="mt-3 h-1 w-11 rounded-full bg-gradient-to-r from-[#F47B2A] to-orange-200" />
          </div>

          <div className="space-y-6">

            <div className="group flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-xl text-[#F47B2A] transition-all duration-300 group-hover:bg-[#F47B2A] group-hover:text-white">
                <MdOutlineLocationOn />
              </span>
              <div>
                <p className="text-xs font-bold text-gray-800">আমাদের ঠিকানা</p>
                <p className="mt-1.5 text-sm leading-6 text-gray-500">
                  Islampur Road, Feni-3900, Bangladesh
                </p>
              </div>
            </div>

            <a
              href="mailto:ikhalil7446@gmail.com"
              className="group flex items-center gap-3"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-xl text-[#F47B2A] transition-all duration-300 group-hover:bg-[#F47B2A] group-hover:text-white">
                <MdOutlineMail />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-gray-800">ইমেইল</p>
                <p className="mt-1.5 break-all text-sm text-gray-500 transition-colors group-hover:text-[#F47B2A]">
                  ikhalil7446@gmail.com
                </p>
              </div>
            </a>

            <a
              href="tel:+8801674847446"
              className="group flex items-center gap-3"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-xl text-[#F47B2A] transition-all duration-300 group-hover:bg-[#F47B2A] group-hover:text-white">
                <MdOutlinePhone />
              </span>
              <div>
                <p className="text-xs font-bold text-gray-800">ফোন</p>
                <p className="mt-1.5 text-sm text-gray-500 transition-colors group-hover:text-[#F47B2A]">
                  +880 167-4847446
                </p>
              </div>
            </a>

          </div>
        </div>

        {/* Customer Support */}
        <div className="lg:col-span-3">

          <div className="group relative h-full overflow-hidden rounded-3xl border border-orange-100 bg-gradient-to-br from-[#fff8f1] via-[#fff1e5] to-[#ffe8d5] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-100">

            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/60 transition-transform duration-700 group-hover:scale-125" />
            <div className="pointer-events-none absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-orange-200/30" />

            <div className="relative">

              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl text-[#F47B2A] shadow-md">
                <IoChatboxOutline />
              </span>

              <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-white/80 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#E96F20]">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                Customer Support
              </span>

              <h3 className="mt-4 text-xl font-extrabold leading-8 text-gray-900">
                আমরা সাহায্য করতে প্রস্তুত
              </h3>

              <p className="mt-3 text-sm leading-7 text-gray-600">
                অর্ডার, ডেলিভারি বা পণ্য সম্পর্কে জানতে আমাদের সাথে কথা বলুন।
              </p>

              <a
                href="tel:+8801674847446"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F47B2A] to-[#ed701f] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-300"
              >
                এখনই যোগাযোগ করুন
                <MdArrowForward />
              </a>

            </div>
          </div>
        </div>

      </div>

      {/* Payment & Trust */}
      <div className="mt-16 grid grid-cols-1 gap-4 rounded-3xl border border-gray-100 bg-gradient-to-r from-[#fffaf6] via-white to-[#fff8f2] p-5 md:grid-cols-2 md:items-center md:px-8 md:py-6">

        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-50 text-2xl text-green-600">
            <MdCheckCircle />
          </span>

          <div>
            <p className="text-sm font-extrabold text-gray-800">
              নিরাপদ কেনাকাটা
            </p>
            <p className="mt-1 text-xs text-gray-500">
              আপনার আস্থা আমাদের অগ্রাধিকার
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 md:justify-end">
          <span className="text-xs font-bold text-gray-500">
            পেমেন্ট পদ্ধতি
          </span>

          <div className="flex h-12 items-center rounded-xl border border-gray-100 bg-white px-5 shadow-sm transition-all duration-300 hover:shadow-md">
            <img
              src="/src/assets/Images/FooterCardPic/Bikash.png"
              alt="bKash payment"
              className="h-7 w-auto object-contain"
            />
          </div>
        </div>

      </div>

    </div>
  </section>

  {/* Copyright */}
  <section className="border-t border-orange-100 bg-[#fffaf6] py-5">
    <div className="container mx-auto flex flex-col items-center justify-between gap-2 px-4 text-center sm:flex-row sm:text-left">

      <p className="m-0 text-xs leading-6 text-gray-500">
        © {new Date().getFullYear()} InaBazar.com. সর্বস্বত্ব সংরক্ষিত।
      </p>

      <p className="m-0 text-xs font-medium text-gray-500">
        আপনার প্রতিদিনের কেনাকাটার সঙ্গী <span className="text-red-500">♥</span>
      </p>

    </div>
  </section>

</footer>



       {/*Cart panel*/}
        
 <Drawer 
              open={context.openCartPanel} 
              onClose={context.toggleCartPanel(false)}
               anchor={"right"}
               className='cartPanel'
               >
          <div className='flex items-center justify-between py-3 px-4 gap-3 border-b border-[rgba(0,0,0,0.2)]'>
          <h4>Shopping Cart ({context?.cartData?.length})</h4>
          <IoCloseSharp className='text-[22px text-[#ff5252]] cursor-pointer'  onClick={context.toggleCartPanel(false)}/>
          </div>
          {
            context?.cartData?.length!==0 ? <CartPanel data={context?.cartData}/>  : 
            <>
           <div className='flex items-center justify-center flex-col kk'>

             <img src='/empty-cart.png' className='w-[200px] !mt-20'/>
             <h4>Your Cart is Current empty</h4>
              <Link to="/"><Button className='btn-org btn-sml !mt-5'onClick={context.toggleCartPanel(false)}>Continue Shoping</Button></Link>
           </div>
            </>
          }
          
          
          
          
 </Drawer>
           
  {/*Address panel*/}      
<Drawer
  open={context.openAddressPanel}
  onClose={() => context.toggleAddressPanel(false)}
  anchor="right"
  PaperProps={{
    className:
      "w-full lg:w-[500px] h-screen lg:h-[90vh] flex flex-col p-0 bg-white shadow-xl rounded-t-xl lg:rounded-none",
  }}
>
  {/* Header */}
  <div className="flex items-center justify-between py-3 px-4 border-b border-[rgba(0,0,0,0.2)] sticky top-0 bg-white z-20">
    <h4 className="text-lg font-medium">
      {context?.addressMode === "add" ? "Add" : "Edit"} Delivery Address
    </h4>
 
<IoCloseSharp className='text-[25px] !text-[red] cursor-pointer' 
 onClick={context.toggleAddressPanel(false)}/>
  </div>

  {/* Scrollable Form */}
  <div className="flex-1 overflow-y-auto p-4">
    <Addaddress />
  </div>
</Drawer>

  {/*Login panel*/}  
<Dialog
  open={context.openLoginPanel}
  onClose={() => context.toggleLoginPanel(false)}
  PaperProps={{
    sx: {
      width: "90%",            // smaller on mobile
      maxWidth: 380,           // desktop small size
      borderRadius: "16px",
      backdropFilter: "blur(6px)", // glass blur effect
      background: "rgba(255, 255, 255, 0.2)", // semi-transparent
      boxShadow: "0 8px 30px rgba(0,0,0,0.25)"
    },
  }}
>
  {/* Close button */}
  <div className="flex items-center justify-between py-3 px-4 border-b border-gray-300">
<IoCloseSharp className='text-[25px] !text-[red] cursor-pointer' 
 onClick={context.toggleLoginPanel(false)}/>
  </div>

  {/* Content */}
  <div className="p-4">
    <LoginPanel/>
  </div>
</Dialog>



  {/*Register panel*/}      




<Dialog
  open={context.openRegisterPanel}
  onClose={() => context.toggleRegisterPanel(false)}
  PaperProps={{
    sx: {
      width: "90%",            // smaller on mobile
      maxWidth: 380,           // desktop small size
      borderRadius: "16px",
      backdropFilter: "blur(6px)", // glass blur effect
      background: "rgba(255, 255, 255, 0.2)", // semi-transparent
      boxShadow: "0 8px 30px rgba(0,0,0,0.25)"
    },
  }}
>
  {/* Header */}
  <div className="flex items-center justify-between py-2 px-3 border-b border-gray-300">
    <IoCloseSharp
      className="text-[22px] text-red-600 cursor-pointer"
      onClick={context.toggleRegisterPanel(false)}

    />
  </div>

  {/* Content */}
  <div className="p-4 overflow-y-auto max-h-[70vh]">
    <RegisterPanel/>
  </div>
</Dialog>

 {/*verify otp panel*/} 
<Dialog
  open={context.openVerifyOtpPanel}
  onClose={() => context.toggleVerifyOtpPanel(false)}
  PaperProps={{
    sx: {
      width: "90%",            // smaller on mobile
      maxWidth: 380,           // desktop small size
      borderRadius: "16px",
      backdropFilter: "blur(6px)", // glass blur effect
      background: "rgba(255, 255, 255, 0.2)", // semi-transparent
      boxShadow: "0 8px 30px rgba(0,0,0,0.25)"
    },
  }}
>
  {/* Header */}
  <div className="flex items-center justify-between py-2 px-3 border-b border-gray-300">
    <IoCloseSharp
      className="text-[22px] text-red-600 cursor-pointer"
      onClick={context.toggleVerifyOtpPanel(false)}

    />
  </div>

  {/* Content */}
  <div className="p-4 overflow-y-auto max-h-[70vh]">
    <VerifyOtpPanel/>
  </div>
</Dialog>



 {/*Update verify otp panel*/} 
<Dialog
  open={context.openUpateVerifyOtp}
  onClose={() => context.toggleUpdateVerifyOtp(false)}
  PaperProps={{
    sx: {
      width: "90%",            // smaller on mobile
      maxWidth: 380,           // desktop small size
      borderRadius: "16px",
      backdropFilter: "blur(6px)", // glass blur effect
      background: "rgba(255, 255, 255, 0.2)", // semi-transparent
      boxShadow: "0 8px 30px rgba(0,0,0,0.25)"
    },
  }}
>
  {/* Header */}
  <div className="flex items-center justify-between py-2 px-3 border-b border-gray-300">
    <IoCloseSharp
      className="text-[22px] text-red-600 cursor-pointer"
      onClick={context.toggleUpdateVerifyOtp(false)}

    />
  </div>

  {/* Content */}
  <div className="p-4 overflow-y-auto max-h-[70vh]">
    <UpdateVerifyOtp/>
  </div>
</Dialog>



 <Dialog
 fullWidth={context?.fullWidth}
 maxWidth={context?.maxWidth}
        open={context?.openProductDetailsModel.open}
        onClose={context?.handleCloseProductDetailsModel}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        className='productDetailsModal'
      >
       
        <DialogContent>
<div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
  <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-6xl h-[90vh]
   overflow-y-auto flex flex-col md:flex-row">
    
    {/* ❌ Close Button */}
    <Button
      className="!w-[36px] !h-[36px] !min-w-[36px] !rounded-full !absolute top-4 
      right-4 !text-[#ff5252] z-10 bg-white shadow-md hover:bg-gray-100"
      onClick={() => context?.handleCloseProductDetailsModel(false, {})}
    >
      <IoCloseSharp className="text-[22px]" />
    </Button>

    {context?.openProductDetailsModel?.item?.length !== 0 && (
      <>
        {/* 🖼 Left Column - Product Image */}
        <div className="w-full md:w-1/2 border-b md:border-b-0 md:border-r
         border-gray-200 p-4 md:p-6 flex items-center justify-center">
          <ProductZoom images={context?.openProductDetailsModel?.item?.images} />
        </div>

        {/* 📄 Right Column - Product Content */}
        <div className="w-full md:w-1/2 p-5 md:p-8 overflow-y-auto">
          <ProductDetailsComponant item={context?.openProductDetailsModel?.item} />
        </div>
      </>
    )}
  </div>
</div>


        </DialogContent>
      
</Dialog>

    </>
  );
};

export default Footer;
