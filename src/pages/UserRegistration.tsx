/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import { Moon, Sun } from "lucide-react";
import "react-toastify/dist/ReactToastify.css";

const UserRegistration = () => {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    nic: "",
  });
  const [error, setError] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const navigate = useNavigate();

  const goBack = () => {
    navigate(-1);
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle("dark", !isDarkMode);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    // Get user_id from localStorage
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      setError("User ID not found in localStorage");
      return;
    }

    toast.info("Creating your account...");

    try {
      const requestData = {
        ...formData,
        user_id: parseInt(userId),
      };

      const response = await axios.post(
        "/skyheaven-0.1/client/save",
        requestData,
        { headers: { "Content-Type": "application/json" } }
      );

      if (response.data) {
        toast.success("Account created successfully!");
        setTimeout(() => navigate(-1), 2000);
      }
    } catch (err) {
      const errorMessage =
        (err as any).response?.data?.message ||
        "An error occurred. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  return (
    <div
      className={`flex items-center justify-center min-h-screen ${
        isDarkMode ? "bg-slate-900" : "bg-white"
      } transition-colors duration-300`}
    >
      <div
        className={`absolute inset-0 ${
          isDarkMode ? "bg-slate-950/50" : "bg-slate-200/50"
        }`}
      />

      <div
        className={`relative z-10 w-full max-w-sm px-6 py-8 m-auto ${
          isDarkMode ? "bg-slate-900 text-white" : "bg-white text-black"
        } rounded-md shadow-lg`}
      >
        <h2 className="mb-4 text-xl font-bold text-center">
          User Registration
        </h2>
        <p className="mb-6 text-center">
          Create user accounts to your Organization
        </p>

        {error && <p className="mb-4 text-red-500">{error}</p>}

        <form onSubmit={handleSubmit} className="text-start">
          <div className="mb-4">
            <label className="font-medium form-label" htmlFor="name">
              Name:
            </label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
              className={`w-full h-10 px-3 py-2 mt-2 border rounded outline-none ${
                isDarkMode
                  ? "dark:border-gray-800 dark:bg-slate-900 dark:text-slate-200"
                  : "border-gray-300 bg-white"
              }`}
              required
            />
          </div>

          <div className="mb-4">
            <label className="font-medium form-label" htmlFor="username">
              Email:
            </label>
            <input
              type="email"
              id="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your email"
              className={`w-full h-10 px-3 py-2 mt-2 border rounded outline-none ${
                isDarkMode
                  ? "dark:border-gray-800 dark:bg-slate-900 dark:text-slate-200"
                  : "border-gray-300 bg-white"
              }`}
              required
            />
          </div>

          <div className="mb-4">
            <label className="font-medium form-label" htmlFor="password">
              Password:
            </label>
            <input
              type="password"
              id="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className={`w-full h-10 px-3 py-2 mt-2 border rounded outline-none ${
                isDarkMode
                  ? "dark:border-gray-800 dark:bg-slate-900 dark:text-slate-200"
                  : "border-gray-300 bg-white"
              }`}
              required
            />
          </div>

          <div className="mb-4">
            <label className="font-medium form-label" htmlFor="nic">
              NIC:
            </label>
            <input
              type="text"
              id="nic"
              value={formData.nic}
              onChange={handleChange}
              placeholder="Enter your NIC number"
              className={`w-full h-10 px-3 py-2 mt-2 border rounded outline-none ${
                isDarkMode
                  ? "dark:border-gray-800 dark:bg-slate-900 dark:text-slate-200"
                  : "border-gray-300 bg-white"
              }`}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full px-5 py-2 mb-4 text-base font-normal tracking-wide text-white transition duration-500 ease-in-out border rounded-md bg-violet-600 hover:bg-violet-700"
          >
            Register
          </button>

          <div className="text-center">
            <span>Don't want to create an account right now?</span>
            <button
              onClick={goBack}
              className="font-bold text-violet-600 hover:text-violet-700"
            >
              Go Back
            </button>
          </div>
        </form>
      </div>

      <button
        onClick={toggleTheme}
        className="fixed p-2 text-white rounded-full bottom-3 right-3 bg-violet-600 hover:bg-violet-700"
      >
        {isDarkMode ? (
          <Sun className="w-5 h-5" />
        ) : (
          <Moon className="w-5 h-5" />
        )}
      </button>

      <ToastContainer
        position="top-right"
        autoClose={5000}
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

export default UserRegistration;
