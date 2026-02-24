/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import { loadStripe } from "@stripe/stripe-js";
import { Moon, Sun } from "lucide-react";
import "react-toastify/dist/ReactToastify.css";

const stripePromise = loadStripe(
  "pk_live_51Q5Sl8LS4Zd4e05LQZZnCL4e9swIOOfqXD3O7BoaVxQTMq5E9ieMM743l8ZO2DFtmr8tNfRhi60cWw3oq0VXfbTP00W9cc5zSr"
  //"pk_test_51Q5Sl8LS4Zd4e05LmLWG7pd1fYnonhbGAG45vNpEy5ylPZRbUEMf6iK4lRAfvlgavE5vswkfUXRckuHOzH4Ly65d00IWyxjAJR"
);

const Login: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [email, setEmail] = useState("");
  const [priceId, setPriceId] = useState("price_1RBYDOLS4Zd4e05LAuNwH83U");
  //const [priceId, setPriceId] = useState("price_1R9KD8LS4Zd4e05LS6JnMjWL");

  const navigate = useNavigate();
  const location = useLocation();

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle("dark", !isDarkMode);
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setIsDarkMode(true);
      document.documentElement.classList.add("dark");
    }

    // Check for successful payment from backend redirect
    const queryParams = new URLSearchParams(location.search);
    const sessionId = queryParams.get("session_id");

    if (sessionId) {
      verifyPayment(sessionId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  const verifyPayment = async (sessionId: string) => {
    try {
      const response = await axios.get(
        `/skyheaven-0.1/api/checkout/verify-payment?session_id=${sessionId}`
      );

      if (response.data.success) {
        toast.success(
          "Payment successful! Your account is now active. Please log in.",
          {
            onClose: () => {
              localStorage.removeItem("token");
              localStorage.removeItem("user_id");
              localStorage.removeItem("role");
              setShowPaymentForm(false);
              setUsername("");
              setPassword("");
              setError("");
              navigate("/", { replace: true });
            },
          }
        );
      } else {
        toast.error("Payment verification failed. Please contact support.");
      }
    } catch (error) {
      toast.error("Error verifying payment. Please try again later.");
      console.error("Payment verification error:", error);
    }
  };

  useEffect(() => {
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    toast.info("Attempting to log in...");

    try {
      const response = await axios.post(
       // "http://67.205.171.110:8080/skyheaven-0.1/skyheaven/login",
       // "http://67.205.171.110:8080/skyheaven-0.1/skyheaven/login",
        "https://thanayama.com/skyheaven-0.1/skyheaven/login",

        { username, password },
        { headers: { "Content-Type": "application/json" } }
      );

      if (response.data.token) {
        const {
          token,
          role,
          user_id,
          account_status,
          email: userEmail,
        } = response.data;

        localStorage.setItem("token", token);
        localStorage.setItem("user_id", user_id);
        localStorage.setItem("role", role);

        setEmail(userEmail || email);

        if (account_status === "INACTIVE") {
          toast.info("Please complete payment to activate your account");
          setShowPaymentForm(true);
        } else {
          toast.success("Login successful");
          setTimeout(() => navigate("/dashboard"), 2000);
        }
      } else {
        setError("Invalid username or password");
        toast.error("Invalid username or password");
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || "An error occurred. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleCheckout = async () => {
    const stripe = await stripePromise;
    const user_id = localStorage.getItem("user_id");

    try {
      const response = await fetch(
        //"http://67.205.171.110:8080/skyheaven-0.1/api/checkout/create-session",
        "https://thanayama.com/skyheaven-0.1/api/checkout/create-session",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id,
            priceId,
            success_url: `${window.location.origin}/login?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${window.location.origin}/login?payment_canceled=true`,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create checkout session");
      }

      const session = await response.json();
      if (!stripe) {
        throw new Error("Stripe failed to initialize");
      }

      const result = await stripe.redirectToCheckout({ sessionId: session.id });
      if (result.error) {
        throw new Error(result.error.message);
      }
    } catch (error: any) {
      toast.error(error.message || "Error creating checkout session");
      console.error(error.message);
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
          {showPaymentForm ? "Account Activation" : "Login"}
        </h2>
        <p className="mb-6 text-center">
          {showPaymentForm
            ? "Please select a subscription plan to activate your account"
            : "Please enter your Username and Password"}
        </p>

        {error && <p className="mb-4 text-red-500">{error}</p>}

        {!showPaymentForm ? (
          <form onSubmit={handleSubmit} className="text-start">
            <div className="mb-4">
              <label className="font-medium form-label" htmlFor="username">
                Username:
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
              Login
            </button>

            <div className="text-center">
              <span>Don't have an account?</span>{" "}
              <Link to="https://thanayama.com/signup" className="font-bold">
                Sign Up
              </Link>
            </div>
          </form>
        ) : (
          <div className="text-start">
            <div className="mb-4">
              <label className="font-medium form-label">
                Select a Subscription Plan:
              </label>
              <select
                value={priceId}
                onChange={(e) => setPriceId(e.target.value)}
                className={`w-full h-10 px-3 py-2 mt-2 border rounded outline-none ${
                  isDarkMode
                    ? "dark:border-gray-800 dark:bg-slate-900 dark:text-slate-200"
                    : "border-gray-300 bg-white"
                }`}
              >
                <option value="price_1RBYDOLS4Zd4e05LAuNwH83U">
                  Basic Plan - $9.99
                </option>
                {/* <option value="price_1R9KD8LS4Zd4e05LS6JnMjWL">
                  Basic Plan - $9.99
                </option> */}
                {/* <option value="price_1RBU7MLS4Zd4e05L83BBhYrX">
                  Premium Plan - $19.99
                </option>
                <option value="price_1RBU8MLS4Zd4e05L83CCjYrX">
                  Pro Plan - $29.99
                </option> */}
              </select>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full px-5 py-2 mb-4 text-base font-normal tracking-wide text-white transition duration-500 ease-in-out bg-green-600 border rounded-md hover:bg-green-700"
            >
              Subscribe Now
            </button>
          </div>
        )}
      </div>

      <button
        onClick={toggleTheme}
        className="fixed p-2 text-white rounded-full bottom-3 right-3 bg-violet-600"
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
        theme={isDarkMode ? "dark" : "light"}
        style={{ zIndex: 9999 }}
      />
    </div>
  );
};

export default Login;
