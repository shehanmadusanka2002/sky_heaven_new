/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu } from "lucide-react";
import thanayama from "../assets/thanayama.png";
import skyheaven from "../assets/Logo.webp";

// import ReservationNotification from "./ReservationNotification";
import { NotificationPanel } from "./NotificationPanel";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface NavbarProps {
  user_id: number;
}

const Navbar: React.FC<NavbarProps> = ({ user_id }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentLogo, setCurrentLogo] = useState<string>(thanayama);
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState<string | null>(null);


  useEffect(() => {
    const storedUserId = localStorage.getItem("user_id");
    if (storedUserId === "1") {
      setCurrentLogo(skyheaven);
    } else {
      setCurrentLogo(thanayama);
    }
  }, []);

  useEffect(() => {
    // Retrieve user role from localStorage during component mount
    const storedRole = localStorage.getItem("role");
    if (storedRole) {
      setUserRole(storedRole);
    }
  }, []);

  const handleLogOut = () => {
    localStorage.removeItem("token");
    // localStorage.removeItem('rgst_id')
    toast.success("Sign Out successful");
    setTimeout(() => {
      navigate("/");
    }, 2000);

    console.log("User logged out");
    localStorage.removeItem("user_id");
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? "text-white underline underline-offset-4 decoration-violet-600"
      : "text-white hover:text-violet-400 hover:text-lg transition-all duration-300 ease-in-out";

  return (
    <div>
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 text-white shadow-lg md:px-20 bg-slate-900 bg-opacity-60 backdrop-blur-lg">
        {/* Logo Section */}
        <div className="flex items-center m-1">
          <NavLink to="/dashboard" className="flex items-center">
            <img src={currentLogo} alt="Logo" className="h-16 md:h-20 " />
          </NavLink>
        </div>

        {/* Hamburger Menu for Mobile */}

        {/* Desktop Navigation Links */}
        <div className="items-center hidden space-x-8 md:flex">
          <NavLink to="/dashboard" className={navLinkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/calender" className={navLinkClass}>
            Calendar
          </NavLink>
          <NavLink to="/visitorRegistration" className={navLinkClass}>
            Visitor Registration
          </NavLink>
          {userRole === "ADMIN" && (
          <NavLink to="/userRegistration" className={navLinkClass}>
            User Registration
          </NavLink>)}
        </div>
        <div className="flex items-center">
          {/* Other navbar items */}
          <div className="mr-12 ">
            <NotificationPanel />
          </div>
          <button
            onClick={handleLogOut}
            className="items-center hidden px-4 py-2 transition rounded-md md:flex bg-violet-700 hover:bg-white hover:text-violet-700"
          >
            <LogOut className="mr-2" size={16} /> Sign Out
          </button>
        </div>
        <button
          className="text-white md:hidden"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          title="Toggle Menu"
        >
          <Menu size={32} />
        </button>
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="absolute left-0 right-0 flex flex-col p-4 space-y-4 top-16 bg-slate-600 md:hidden">
            <NavLink
              to="/dashboard"
              className={navLinkClass}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/calender"
              className={navLinkClass}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Calendar
            </NavLink>
            <NavLink
              to="/visitorRegistration"
              className={navLinkClass}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              New Registration
            </NavLink>
            {/* <ReservationNotification user_id={user_id}/> */}
            {/* Logout Button for Mobile */}
            <button
              onClick={handleLogOut}
              className="flex items-center max-w-xs px-4 py-2 transition rounded-md bg-violet-700 hover:bg-white hover:text-violet-700"
            >
              <LogOut className="mr-2" size={16} /> Sign Out
            </button>
          </div>
        )}
      </nav>
      <ToastContainer
        position="top-right"
        autoClose={5000} // Adjust time to 5 seconds
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
};

export default Navbar;
