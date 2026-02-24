import React, { useState } from "react";
import InvoiceDetails from "../components/InvoiceDetails";
import { Moon, Sun } from "lucide-react";

function Reciept() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  // const toggleMode = () => {
  //   setIsDarkMode(!isDarkMode);
  // };

  
   const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark', !isDarkMode);
   };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-white text-black'} transition-colors duration-300`}>
      <div className="flex justify-between p-4">
        <h1 className="text-lg font-bold"></h1>
        {/* <button
          onClick={toggleMode}
          className={`px-4 py-2 ${isDarkMode ? 'bg-yellow-500 text-black' : 'bg-gray-800 text-white'} rounded`}
        >
          Toggle {isDarkMode ? "Light" : "Dark"} Mode
        </button> */}
      </div>
      <InvoiceDetails isDarkMode={isDarkMode} />

      <div className="fixed flex space-x-3 bottom-3 right-3">
        <button onClick={toggleTheme} className="p-2 text-white rounded-full bg-violet-600">
          {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}

export default Reciept;
