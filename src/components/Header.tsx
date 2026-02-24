// import React from "react";
// import OIP from "../assets/OIP.png";

function Header() {
  return (
    <div>
      <div className="p-4 bg-white border-b-2 border-blue-900">
        <div className="flex flex-col items-center justify-center text-blue-900">
          {/* Logo and Title Row */}
          <div className="flex items-center justify-center mb-2">
            <img src='https://skyheavenlk.com/wp-content/uploads/2024/08/Logo.jpg' alt="Logo" className="w-20 h-8 mr-4" />
            <h1 className="text-4xl italic font-bold">SKY HEAVEN</h1>
          </div>

          {/* Address Section */}
          <div className="text-sm text-center">
            <p>40/15, Unic View Road, Nuwara Eliya, Sri Lanka</p>
            <p>Tel: 0522235634, 0779655515, 77-3767770</p>
          </div>

          {/* Form Number */}
          {/* <h1 className="mt-4 text-2xl">No: 74</h1> */}
        </div>
      </div>
    </div>
  );
}

export default Header;
