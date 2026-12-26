
import React from "react";
import { motion } from "framer-motion";
import {
  Breadcrumbs,
  Link,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";

import {
  MdOutlineInventory2,
  MdOutlineLocalShipping,
  MdOutlinePayments,
  MdOutlineHome,
  MdOutlineSupportAgent,
  MdExpandMore,
  MdCheckCircle,
  MdAccessTime,
  MdLocationOn,
} from "react-icons/md";

import { useLocation, Link as RouterLink } from "react-router-dom";

const DynamicBreadcrumbs = () => {
  const location = useLocation();

  const pathnames = location.pathname.split("/").filter(Boolean);

  const formatName = (value) => {
    const names = {
      delivery: "Delivery Information",
    };

    return (
      names[value.toLowerCase()] ||
      value
        .replace(/-/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase())
    );
  };

  return (
    <div className="bg-white border-b border-gray-100 py-3 px-4 md:px-8">
      <div className="container mx-auto">
        <Breadcrumbs aria-label="breadcrumb">
          <Link
            underline="hover"
            component={RouterLink}
            to="/"
            className="!text-[#FC8934] !font-medium !text-sm"
          >
            Home
          </Link>

          {pathnames.map((value, index) => {
            const to = `/${pathnames.slice(0, index + 1).join("/")}`;
            const isLast = index === pathnames.length - 1;

            return isLast ? (
              <Typography
                key={to}
                className="!text-gray-700 !text-sm !font-semibold"
              >
                {formatName(value)}
              </Typography>
            ) : (
              <Link
                key={to}
                underline="hover"
                component={RouterLink}
                to={to}
                className="!text-[#FC8934] !text-sm"
              >
                {formatName(value)}
              </Link>
            );
          })}
        </Breadcrumbs>
      </div>
    </div>
  );
};

const Delivery = () => {
  const deliverySteps = [
    {
      number: "01",
      title: "Order Processing",
      description:
        "Once you place your order, our team verifies your order details and prepares your items for shipment.",
      icon: <MdOutlineInventory2 />,
    },
    {
      number: "02",
      title: "Careful Packaging",
      description:
        "Your products are carefully packed to help ensure they reach you safely and in excellent condition.",
      icon: <MdOutlinePayments />,
    },
    {
      number: "03",
      title: "Order Dispatch",
      description:
        "Your order is handed over to our courier partners for delivery to your selected address.",
      icon: <MdOutlineLocalShipping />,
    },
    {
      number: "04",
      title: "At Your Doorstep",
      description:
        "Your package is delivered to your doorstep. Please check your package when receiving it.",
      icon: <MdOutlineHome />,
    },
  ];

  const quickInfo = [
    {
      icon: <MdAccessTime />,
      title: "Delivery Time",
      value: "3-7 Business Days",
    },
    {
      icon: <MdLocationOn />,
      title: "Delivery Location",
      value: "Based on Your Address",
    },
    {
      icon: <MdOutlineSupportAgent />,
      title: "Customer Support",
      value: "Here to Help You",
    },
  ];

  const faqItems = [
    {
      question: "What are the estimated delivery times?",
      answer:
        "Delivery times vary based on your location. Typically, orders are delivered within 3-7 business days.",
    },
    {
      question: "Can I track my order?",
      answer:
        "Yes. Once your order is shipped, we provide a tracking number so you can monitor its progress.",
    },
    {
      question: "What if my package is delayed?",
      answer:
        "If your delivery is delayed, please contact our support team for assistance.",
    },
    {
      question: "Can I change my delivery address after placing an order?",
      answer:
        "Address changes may be possible if your order has not been shipped. Please contact support as soon as possible.",
    },
    {
      question: "What is the return policy?",
      answer:
        "Please refer to our Return Policy page for the applicable return conditions and time limits.",
    },
  ];

  return (
    <div className="bg-[#fffaf7] min-h-screen overflow-hidden">
      <DynamicBreadcrumbs />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FC8934] via-[#fa7d26] to-[#e96816] text-white">
        <div className="absolute -top-24 -right-20 w-80 h-80 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-white/10" />

        <div className="container mx-auto px-5 py-14 md:py-24 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-white/20 flex items-center justify-center">
              <MdOutlineLocalShipping className="text-4xl" />
            </div>

            <span className="inline-block bg-white/15 px-4 py-2 rounded-full text-xs sm:text-sm mb-5 font-semibold tracking-wide">
              INA BAZAR DELIVERY SERVICE
            </span>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-5">
              Delivery Information
            </h1>

            <p className="max-w-2xl mx-auto text-orange-50 text-sm sm:text-base md:text-lg leading-relaxed">
              We work to make your shopping experience easy and convenient.
              Learn more about how your order reaches your doorstep.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Quick Information */}
      <section className="container mx-auto px-4 sm:px-5 -mt-7 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {quickInfo.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15 }}
              className="bg-white rounded-2xl p-5 shadow-lg border border-orange-100 flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-orange-50 text-[#FC8934] flex items-center justify-center text-2xl flex-shrink-0">
                {item.icon}
              </div>

              <div className="min-w-0">
                <p className="text-xs text-gray-500">{item.title}</p>
                <h3 className="font-bold text-gray-800 text-sm mt-1">
                  {item.value}
                </h3>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Delivery Process */}
      <section className="container mx-auto px-4 sm:px-5 py-16 md:py-20">
        <div className="text-center mb-12">
          <span className="text-[#FC8934] font-bold text-xs sm:text-sm uppercase tracking-widest">
            HOW IT WORKS
          </span>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 mt-3">
            Our Delivery Process
          </h2>

          <p className="text-gray-500 mt-3 max-w-xl mx-auto text-sm sm:text-base">
            From placing your order to receiving your package, every step matters.
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-5">
          {deliverySteps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group bg-white rounded-2xl border border-orange-100 p-5 sm:p-7 hover:shadow-xl hover:border-[#FC8934]/40 transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-5">
                <div className="w-14 h-14 bg-orange-50 text-[#FC8934] rounded-2xl flex items-center justify-center text-3xl group-hover:bg-[#FC8934] group-hover:text-white transition-all duration-300">
                  {step.icon}
                </div>

                <span className="text-3xl font-black text-orange-100">
                  {step.number}
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3">
                {step.title}
              </h3>

              <p className="text-gray-500 leading-relaxed text-sm">
                {step.description}
              </p>

              <div className="mt-5 flex items-center gap-2 text-[#FC8934] text-sm font-semibold">
                <MdCheckCircle />
                <span>Delivery Step</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-white py-16 md:py-20">
        <div className="container mx-auto px-4 sm:px-5">
          <div className="text-center mb-12">
            <span className="text-[#FC8934] font-bold text-xs sm:text-sm uppercase tracking-widest">
              NEED HELP?
            </span>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 mt-3">
              Frequently Asked Questions
            </h2>

            <p className="text-gray-500 mt-3 text-sm sm:text-base">
              Find answers to common delivery questions.
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            {faqItems.map((item, index) => (
              <Accordion
                key={index}
                elevation={0}
                disableGutters
                className="!mb-3 !rounded-xl !border !border-gray-100 before:!hidden hover:!border-orange-200 transition-colors"
                sx={{
                  "&:before": { display: "none" },
                  "&.Mui-expanded": {
                    borderColor: "#FC8934",
                  },
                }}
              >
                <AccordionSummary
                  expandIcon={
                    <MdExpandMore className="text-[#FC8934] text-2xl" />
                  }
                  className="!px-4 sm:!px-5 !py-2"
                >
                  <h3 className="font-semibold text-gray-800 text-sm sm:text-base pr-2">
                    {item.question}
                  </h3>
                </AccordionSummary>

                <AccordionDetails className="!px-4 sm:!px-5 !pb-5 !pt-0">
                  <p className="text-gray-500 leading-relaxed text-sm">
                    {item.answer}
                  </p>
                </AccordionDetails>
              </Accordion>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Delivery;
