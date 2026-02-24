// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React, { useState, useEffect } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import axios from "axios";
// import { toast, ToastContainer } from "react-toastify";
// import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
// import { Moon, Sun } from "lucide-react";
// import "react-toastify/dist/ReactToastify.css";

// const Login: React.FC = () => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [isDarkMode, setIsDarkMode] = useState(false);
//   const [showPaymentForm, setShowPaymentForm] = useState(false);
//   const [customerName, setCustomerName] = useState("");
//   const [email, setEmail] = useState("");
//   const [isProcessing, setIsProcessing] = useState(false);
//   const navigate = useNavigate();
//   const stripe = useStripe();
//   const elements = useElements();

//   const toggleTheme = () => {
//     setIsDarkMode(!isDarkMode);
//     document.documentElement.classList.toggle("dark", !isDarkMode);
//   };

//   useEffect(() => {
//     const savedTheme = localStorage.getItem("theme");
//     if (savedTheme === "dark") {
//       setIsDarkMode(true);
//       document.documentElement.classList.add("dark");
//     }
//   }, []);

//   useEffect(() => {
//     localStorage.setItem("theme", isDarkMode ? "dark" : "light");
//   }, [isDarkMode]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError("");
//     toast.info("Attempting to log in...");

//     try {
//       const response = await axios.post(
//         "http://67.205.171.110:8080/skyheaven-0.1/skyheaven/login",
//         //"http://67.205.171.110:8080/skyheaven-0.1/skyheaven/login",
//         { username, password },
//         { headers: { "Content-Type": "application/json" } }
//       );

//       if (response.data.token) {
//         const {
//           token,
//           role,
//           user_id,
//           account_status,
//           email: userEmail,
//         } = response.data;

//         localStorage.setItem("token", token);
//         localStorage.setItem("user_id", user_id);
//         localStorage.setItem("role", role )

//         setEmail(userEmail || email);

//         if (account_status === "INACTIVE") {
//           toast.info("Please complete payment to activate your account");
//           setShowPaymentForm(true);
//         } else {
//           toast.success("Login successful");
//           setTimeout(() => navigate("/dashboard"), 2000);
//         }
//       } else {
//         setError("Invalid username or password");
//         toast.error("Invalid username or password");
//       }
//     } catch (err: any) {
//       const errorMessage =
//         err.response?.data?.message || "An error occurred. Please try again.";
//       setError(errorMessage);
//       toast.error(errorMessage);
//     }
//   };

//   // eslint-disable-next-line @typescript-eslint/no-explicit-any
//   const handleCardChange = (event: any) => {
//     if (event.error) {
//       setError(event.error.message);
//     } else {
//       setError("");
//     }
//   };

//   const handlePaymentSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setIsProcessing(true);
//     setError("");

//     if (!stripe || !elements) {
//       setError("Stripe.js has not loaded yet.");
//       setIsProcessing(false);
//       return;
//     }

//     try {
//       await updatePaymentStatus("PENDING");
//       const response = await fetch(
//         "https://thanayama.com/skyheaven-0.1/api/payment/create-payment-intent",
//         // "http://67.205.171.110:8080/skyheaven-0.1/api/payment/create-payment-intent",
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             name: customerName,
//             email,
//             account_status: "PENDING",
//             userId: localStorage.getItem("user_id"),
//           }),
//         }
//       );

//       const responseData = await response.json();
//       if (!response.ok) {
//         throw new Error(
//           responseData.error || "Failed to create PaymentIntent."
//         );
//       }

//       const { clientSecret } = responseData;
//       if (!clientSecret) {
//         throw new Error("Did not receive clientSecret from backend.");
//       }

//       const { error, paymentIntent } = await stripe.confirmCardPayment(
//         clientSecret,
//         {
//           payment_method: {
//             card: elements.getElement(CardElement)!,
//             billing_details: {
//               name: customerName,
//               email,
//             },
//           },
//         }
//       );

//       if (error) {
//         await updatePaymentStatus("FAILED");
//         throw new Error(error.message || "Payment failed");
//       }

//       if (paymentIntent && paymentIntent.status === "succeeded") {
//         await updatePaymentStatus("SUCCESS");
//         await activateUserAccount();
//         toast.success("Payment successful! Your account has been activated.");
//         setTimeout(() => {
//           navigate("/dashboard");
//         }, 2000);
//       } else {
//         setError("Payment failed. Please try again.");
//         toast.error("Payment failed. Please try again.");
//       }
//     } catch (error: any) {
//       toast.error(error.message || "An error occurred during payment.");
//       setError(error.message);
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   const updatePaymentStatus = async (status: string) => {
//     try {
//       const userId = localStorage.getItem("user_id");
//       const token = localStorage.getItem("token");

//       const account_status = status === "SUCCESS" ? "ACTIVE" : "INACTIVE";

//       await axios.post(
//         "https://thanayama.com/skyheaven-0.1/api/payment/update-payment-status",
//         // "http://67.205.171.110:8080/skyheaven-0.1/api/payment/update-payment-status",
//         {
//           userId,
//           email,
//           status: status === "SUCCESS" ? "Success" : "Fail",
//           account_status,
//         },
//         {
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//     } catch (error) {
//       console.error("Failed to update payment status:", error);
//       throw error;
//     }
//   };

//   const activateUserAccount = async () => {
//     const userId = localStorage.getItem("user_id");
//     const token = localStorage.getItem("token");

//     if (!userId || !token) {
//       throw new Error("User ID or token not found in localStorage");
//     }

//     try {
//       await axios.put(
//         `https://thanayama.com/skyheaven-0.1/user/account/status/?user_id=${userId}`,
//         // `http://67.205.171.110:8080/skyheaven-0.1/user/account/status/?user_id=${userId}`,
//         { account_status: "ACTIVE" },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//     } catch (error) {
//       console.error("Failed to activate user account:", error);
//       throw error;
//     }
//   };

//   const CARD_ELEMENT_OPTIONS = {
//     style: {
//       base: {
//         color: "#424770",
//         letterSpacing: "0.025em",
//         fontFamily: "Roboto, Helvetica, Arial, sans-serif",
//         fontSize: "16px",
//         "::placeholder": { color: "#aab7c4" },
//       },
//       invalid: { color: "#c23d4b" },
//     },
//     hidePostalCode: true,
//   };

//   return (
//     <div
//       className={`flex items-center justify-center min-h-screen ${
//         isDarkMode ? "bg-slate-900" : "bg-white"
//       } transition-colors duration-300`}
//     >
//       <div
//         className={`absolute inset-0 ${
//           isDarkMode ? "bg-slate-950/50" : "bg-slate-200/50"
//         }`}
//       />

//       <div
//         className={`relative z-10 w-full max-w-sm px-6 py-8 m-auto ${
//           isDarkMode ? "bg-slate-900 text-white" : "bg-white text-black"
//         } rounded-md shadow-lg`}
//       >
//         <h2 className="mb-4 text-xl font-bold text-center">
//           {showPaymentForm ? "Account Activation" : "Login"}
//         </h2>
//         <p className="mb-6 text-center">
//           {showPaymentForm
//             ? "Please complete payment to activate your account"
//             : "Please enter your Username and Password"}
//         </p>

//         {error && <p className="mb-4 text-red-500">{error}</p>}

//         {!showPaymentForm ? (
//           <form onSubmit={handleSubmit} className="text-start">
//             <div className="mb-4">
//               <label className="font-medium form-label" htmlFor="username">
//                 Username:
//               </label>
//               <input
//                 type="text"
//                 id="username"
//                 value={username}
//                 onChange={(e) => setUsername(e.target.value)}
//                 placeholder="Enter your username"
//                 className={`w-full h-10 px-3 py-2 mt-2 border rounded outline-none ${
//                   isDarkMode
//                     ? "dark:border-gray-800 dark:bg-slate-900 dark:text-slate-200"
//                     : "border-gray-300 bg-white"
//                 }`}
//                 required
//               />
//             </div>

//             <div className="mb-4">
//               <label className="font-medium form-label" htmlFor="password">
//                 Password:
//               </label>
//               <input
//                 type="password"
//                 id="password"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 placeholder="Enter your password"
//                 className={`w-full h-10 px-3 py-2 mt-2 border rounded outline-none ${
//                   isDarkMode
//                     ? "dark:border-gray-800 dark:bg-slate-900 dark:text-slate-200"
//                     : "border-gray-300 bg-white"
//                 }`}
//                 required
//               />
//             </div>

//             <button
//               type="submit"
//               className="w-full px-5 py-2 mb-4 text-base font-normal tracking-wide text-white transition duration-500 ease-in-out border rounded-md bg-violet-600 hover:bg-violet-700"
//             >
//               Login
//             </button>

//             <div className="text-center">
//               <span>Don't have an account?</span>{" "}
//               <Link to="https://thanayama.com/signup" className="font-bold">
//                 Sign Up
//               </Link>
//             </div>
//           </form>
//         ) : (
//           <form onSubmit={handlePaymentSubmit} className="text-start">
//             <div className="mb-4">
//               <label className="font-medium form-label" htmlFor="customerName">
//                 Name:
//               </label>
//               <input
//                 type="text"
//                 id="customerName"
//                 value={customerName}
//                 onChange={(e) => setCustomerName(e.target.value)}
//                 placeholder="Enter your name"
//                 className={`w-full h-10 px-3 py-2 mt-2 border rounded outline-none ${
//                   isDarkMode
//                     ? "dark:border-gray-800 dark:bg-slate-900 dark:text-slate-200"
//                     : "border-gray-300 bg-white"
//                 }`}
//                 required
//               />
//             </div>

//             <div className="mb-4">
//               <label className="font-medium form-label" htmlFor="email">
//                 Email:
//               </label>
//               <input
//                 type="email"
//                 id="email"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 placeholder="Enter your email"
//                 className={`w-full h-10 px-3 py-2 mt-2 border rounded outline-none ${
//                   isDarkMode
//                     ? "dark:border-gray-800 dark:bg-slate-900 dark:text-slate-200"
//                     : "border-gray-300 bg-white"
//                 }`}
//                 required
//               />
//             </div>

//             <div className="mb-4">
//               <label className="font-medium form-label" htmlFor="card-element">
//                 Card Details:
//               </label>
//               <div
//                 className={`w-full px-3 py-2 mt-2 border rounded outline-none ${
//                   isDarkMode
//                     ? "dark:border-gray-800 dark:bg-slate-900 dark:text-slate-200"
//                     : "border-gray-300 bg-white"
//                 }`}
//               >
//                 <CardElement
//                   options={CARD_ELEMENT_OPTIONS}
//                   onChange={handleCardChange}
//                 />
//               </div>
//             </div>

//             <button
//               type="submit"
//               className="w-full px-5 py-2 mb-4 text-base font-normal tracking-wide text-white transition duration-500 ease-in-out bg-green-600 border rounded-md hover:bg-green-700 disabled:opacity-50"
//               disabled={isProcessing}
//             >
//               {isProcessing ? "Processing..." : "Pay $9.99"}
//             </button>
//           </form>
//         )}
//       </div>

//       <button
//         onClick={toggleTheme}
//         className="fixed p-2 text-white rounded-full bottom-3 right-3 bg-violet-600"
//       >
//         {isDarkMode ? (
//           <Sun className="w-5 h-5" />
//         ) : (
//           <Moon className="w-5 h-5" />
//         )}
//       </button>

//       <ToastContainer
//         position="top-right"
//         autoClose={5000}
//         hideProgressBar={false}
//         newestOnTop={false}
//         closeOnClick
//         rtl={false}
//         pauseOnFocusLoss
//         draggable
//         pauseOnHover
//       />
//     </div>
//   );
// };

// export default Login;
