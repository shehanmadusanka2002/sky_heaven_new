import React, { useState } from 'react'
import Navbar from '../components/Navbar'
import CustomerDetail from '../components/CustomerDetail';
import { useLocation } from 'react-router-dom';

function Update() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const location = useLocation(); 
  const user_id =
    location.state?.user_id || localStorage.getItem("user_id") || "3"; // Default to "1" if not found
  const rgst_id =
    location.state?.rgst_id || localStorage.getItem("rgst_id") || "3"; // Default to "1" if not found
  const toggleMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  
   const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark', !isDarkMode);
   };

  return (
    <div><Navbar user_id={user_id} />
    <div className={`max-w-6xl pt-32 mx-auto ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-white text-black'} transition-colors duration-300`}><CustomerDetail user_id={user_id} rgst_id={rgst_id}  />
    </div>
    </div>
  )
}

export default Update