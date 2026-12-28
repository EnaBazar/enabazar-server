
import React, { useContext } from "react";
import Header from "../../Components/Header";
import Sidebar from "../../Components/Sidebar";
import { MyContext } from "../../Context/MyContext";

const Layout = ({ children }) => {
  const context = useContext(MyContext);
  const { isToggleSidebar, setIsToggleSidebar } = context;

  return (
    <section>
      <Header />

      <div className="main d-flex relative">

        {/* Mobile Sidebar Overlay */}
        {isToggleSidebar && (
          <div
            className="fixed inset-0 bg-black/50 z-[40] lg:hidden"
            onClick={() => setIsToggleSidebar(false)}
          />
        )}

        {/* Sidebar */}
        <div
          className={`sidebarWrapper ${
            isToggleSidebar ? "toggle" : ""
          } transition-all relative z-[50]`}
        >
          <Sidebar />
        </div>

        {/* Main Content */}
        <div
          className={`content p-3 pt-20 ${
            isToggleSidebar ? "toggle" : ""
          } transition-all`}
        >
          {children}
        </div>

      </div>
    </section>
  );
};

export default Layout;
