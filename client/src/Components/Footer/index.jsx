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
    
<footer className="relative mt-10 bg-white">

  {/* Service Benefits */}
  <section className="border-y border-orange-100 bg-[#fffaf6]">
    <div className="container mx-auto px-4 py-5">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5 lg:gap-6">

        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl text-[#F47B2A] shadow-sm border border-orange-100">
              <Icon />
            </span>

            <span className="min-w-0">
              <span className="block text-xs sm:text-sm font-bold text-gray-800">
                {title}
              </span>
              <span className="mt-1 block text-[11px] text-gray-500 leading-4">
                {desc}
              </span>
            </span>
          </div>
        ))}

      </div>
    </div>
  </section>

  {/* Main Footer */}
  <section className="py-9 md:py-11">
    <div className="container mx-auto px-4">

      <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-12 lg:gap-8">

        {/* Brand */}
        <div className="col-span-2 lg:col-span-4">

          <Link to="/" className="inline-flex">
            <img
              src="/logo.png"
              alt="InaBazar"
              className="h-11 w-auto object-contain"
            />
          </Link>

          <p className="mt-3 max-w-sm text-xs sm:text-sm leading-6 text-gray-500">
            InaBazar আপনার প্রতিদিনের কেনাকাটাকে সহজ ও স্বাচ্ছন্দ্যময় করতে
            প্রতিশ্রুতিবদ্ধ। প্রয়োজনীয় পণ্য কিনুন নিশ্চিন্তে, ঘরে বসেই।
          </p>

          <h4 className="mt-5 mb-3 text-xs font-bold text-gray-800">
            Follow Us
          </h4>

          <div className="flex gap-2.5">
            {socials.map(({ label, icon: Icon, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-orange-100 text-gray-600 transition-colors hover:bg-[#F47B2A] hover:text-white hover:border-[#F47B2A]"
              >
                <Icon className="text-base" />
              </a>
            ))}
          </div>

        </div>

        {/* Quick Links */}
        <div className="lg:col-span-2">
          <h3 className="mb-4 text-sm font-bold text-gray-900">
            কুইক লিংক
          </h3>

          <ul className="space-y-3">
            {links.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-xs sm:text-sm text-gray-500 transition-colors hover:text-[#F47B2A]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div className="lg:col-span-3">
          <h3 className="mb-4 text-sm font-bold text-gray-900">
            যোগাযোগ
          </h3>

          <div className="space-y-4">

            <div className="flex items-start gap-2.5">
              <MdOutlineLocationOn className="mt-0.5 shrink-0 text-lg text-[#F47B2A]" />
              <p className="text-xs sm:text-sm leading-5 text-gray-500">
                Islampur Road, Feni-3900, Bangladesh
              </p>
            </div>

            <a
              href="mailto:ikhalil7446@gmail.com"
              className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-500 hover:text-[#F47B2A]"
            >
              <MdOutlineMail className="shrink-0 text-lg text-[#F47B2A]" />
              <span className="break-all">ikhalil7446@gmail.com</span>
            </a>

            <a
              href="tel:+8801674847446"
              className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-500 hover:text-[#F47B2A]"
            >
              <MdOutlinePhone className="shrink-0 text-lg text-[#F47B2A]" />
              +880 167-4847446
            </a>

          </div>
        </div>

  

      </div>

      {/* Payment & Trust */}
      <div className="mt-8 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-2">
          <MdCheckCircle className="text-xl text-green-600" />
          <div>
            <p className="text-xs font-bold text-gray-800">
              নিরাপদ কেনাকাটা
            </p>
            <p className="text-[11px] text-gray-500">
              আপনার আস্থা আমাদের অগ্রাধিকার
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-gray-500">
            পেমেন্ট:
          </span>

          <img
            src="/src/assets/Images/FooterCardPic/Bikash.png"
            alt="bKash"
            className="h-8 w-auto object-contain"
          />
        </div>

      </div>

    </div>
  </section>

  {/* Copyright */}
  <section className="border-t border-orange-100 bg-[#fffaf6]">
    <div className="container mx-auto flex flex-col items-center justify-between gap-1.5 px-4 py-4 text-center sm:flex-row sm:text-left">

      <p className="text-[11px] text-gray-500">
        © {new Date().getFullYear()} InaBazar.com. সর্বস্বত্ব সংরক্ষিত।
      </p>

      <p className="text-[11px] text-gray-500">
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
