// import React, { useState } from "react";
// import { useLocation } from "react-router-dom"; // Import useLocation
// import RoomDetail from "../components/RoomDetail";
// import CustomerDetail from "../components/CustomerDetail";
// import BillInfo from "../components/BillInfo";
// import Navbar from "../components/Navbar";
// import Footer from "../components/Footer";
// import { Moon, Sun } from "lucide-react";

// const HotelForm: React.FC = () => {
//   const location = useLocation(); // Get the location object

//   // Dynamically getting user_id and rgst_id from location state or localStorage
//   const user_id =
//     location.state?.user_id || localStorage.getItem("user_id") || "3"; // Default to "1" if not found
//   const rgst_id =
//     location.state?.rgst_id || localStorage.getItem("rgst_id") || "3"; // Default to "1" if not found

//   const initialSection = location.state?.activeSection || "user"; // Set the initial section based on the state passed

//   // State to track the currently selected section
//   const [activeSection, setActiveSection] = useState<"user" | "room" | "bill">(
//     initialSection
//   );

//   // Function to switch between sections
//   const handleSectionChange = (section: "user" | "room" | "bill") => {
//     setActiveSection(section);
//   };

//   const [isDarkMode, setIsDarkMode] = useState(false);

//   const toggleMode = () => {
//     setIsDarkMode(!isDarkMode);
//   };

  
//    const toggleTheme = () => {
//     setIsDarkMode(!isDarkMode);
//     document.documentElement.classList.toggle('dark', !isDarkMode);
//    };

//   return (
//     <>
//       <Navbar user_id={1} />
//       <div className={`max-w-6xl pt-32 mx-auto ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-white text-black'} transition-colors duration-300`}>
//         <div className="flex justify-center mt-6">
//           <button
//             onClick={() => handleSectionChange("user")}
//             className={`px-6 py-2 border font-semibold rounded-lg focus:outline-none transition-all
//               ${
//                 activeSection === "user"
//                   ? "bg-violet-600 text-white"
//                   : "bg-white text-violet-950 border-blue-900"
//               }`}
//           >
//             Customer Details
//           </button>

//           {/* Uncomment when Room Details are needed */}
//           {/* <button
//             onClick={() => handleSectionChange("room")}
//             className={`ml-4 px-6 py-2 border font-semibold rounded-lg focus:outline-none transition-all
//               ${activeSection === "room" ? "bg-violet-600 text-white" : "bg-white text-violet-950 border-blue-900"}`}
//           >
//             Room Details
//           </button> */}

//           <button
//             onClick={() => handleSectionChange("bill")}
//             className={`ml-4 px-6 py-2 border font-semibold rounded-lg focus:outline-none transition-all
//               ${
//                 activeSection === "bill"
//                   ? "bg-violet-600 text-white"
//                   : "bg-white text-violet-950 border-blue-900"
//               }`}
//           >
//             Bill Information
//           </button>
//         </div>

//         <div className="p-6">
//           {activeSection === "user" && (
//             <CustomerDetail user_id={user_id} rgst_id={rgst_id}  />
//           )}

//           {activeSection === "room" && (
//             <div>
//               <h2 className="mb-4 text-xl italic font-bold text-violet-950">
//                 Room Details
//               </h2>
//               <div className="p-4 rounded-md shadow-sm">
//                 <RoomDetail />
//               </div>
//             </div>
//           )}

//           {activeSection === "bill" && (
//             <div>
//               <div className="p-4 rounded-md shadow-sm">
//                 <BillInfo user_id={user_id} rgst_id={rgst_id} />
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//       {/* <div className="fixed flex space-x-3 bottom-3 right-3">
//         <button onClick={toggleTheme} className="p-2 text-white rounded-full bg-violet-600">
//           {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
//         </button>
//       </div> */}
//       <Footer />
//     </>
//   );
// };

// export default HotelForm;
