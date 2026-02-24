/* eslint-disable @typescript-eslint/no-unused-vars */
// import React, { useEffect, useState } from "react";
// import {
//   BrowserRouter,
//   Route,
//   Routes,
//   Navigate,
//   useNavigate,
// } from "react-router-dom";
// import { NotificationProvider } from "./components/NotificationContext";
// import ReservationCalendar from "./pages/Calender";
// import Dashboard from "./pages/Dashboard";
// // import HotelForm from "./pages/HotelForm";
// import Login from "./pages/Login";
// import Reciept from "./pages/Reciept";
// import CustomerDetail from "./pages/Update";
// import VisitorRegistrationCard from "./pages/VisitorRegistrationCard";
// import Loading from "./components/Loading";
// import LoadingDemo from "./components/LodingPage";
// import Bill from "./pages/Bill";

// // Token validation function
// const isTokenValid = (token: string | null): boolean => {
//   if (!token) return false;

//   // Implement your token validation logic here
//   // For example, you could check if the token is expired
//   // This is a placeholder implementation
//   const tokenData = JSON.parse(atob(token.split(".")[1]));
//   const expirationTime = tokenData.exp * 1000; // Convert to milliseconds
//   return Date.now() < expirationTime;
// };

// // ProtectedRoute component
// const ProtectedRoute: React.FC<{ element: React.ReactElement }> = ({
//   element,
// }) => {
//   const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     const tokenValid = isTokenValid(token);
//     setIsAuthenticated(tokenValid);

//     if (!tokenValid) {
//       localStorage.removeItem("token"); // Remove invalid token
//       navigate("/", { replace: true });
//     }
//   }, [navigate]);

//   if (isAuthenticated === null) {
//     // Still checking authentication status
//     return (
//       <div>
//         <LoadingDemo />{" "}
//       </div>
//     );
//   }

//   return isAuthenticated ? element : null;
// };

// // AuthWrapper component to handle global authentication
// const AuthWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const navigate = useNavigate();

//   useEffect(() => {
//     const checkTokenValidity = () => {
//       const token = localStorage.getItem("token");
//       if (!isTokenValid(token)) {
//         localStorage.removeItem("token");
//         navigate("/", { replace: true });
//       }
//     };

//     // Check token validity every 5 minutes
//     const intervalId = setInterval(checkTokenValidity, 5 * 1000);

//     // Check token validity on page load
//     checkTokenValidity();

//     return () => clearInterval(intervalId);
//   }, [navigate]);

//   return <>{children}</>;
// };

// // App component
// function App() {
//   return (
//     <BrowserRouter>
//       <NotificationProvider>
//         <AuthWrapper>
//           <Routes>
//             <Route path="/" element={<Login />} />
//             <Route
//               path="/visitorRegistration"
//               element={<ProtectedRoute element={<VisitorRegistrationCard />} />}
//             />
//             {/* <Route path="/hotelForm" element={<ProtectedRoute element={<HotelForm />} />} /> */}
//             <Route
//               path="/dashboard"
//               element={<ProtectedRoute element={<Dashboard />} />}
//             />
//             <Route
//               path="/reciept/:rgst_id"
//               element={<ProtectedRoute element={<Reciept />} />}
//             />
//             <Route
//               path="/calender"
//               element={<ProtectedRoute element={<ReservationCalendar />} />}
//             />
//             <Route
//               path="/update"
//               element={<ProtectedRoute element={<CustomerDetail />} />}
//             />
//             <Route
//               path="/billing"
//               element={<ProtectedRoute element={<Bill />} />}
//             />
//           </Routes>
//         </AuthWrapper>
//       </NotificationProvider>
//     </BrowserRouter>
//   );
// }

// export default App;

import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Route,
  Routes,
  Navigate,
  useNavigate,
} from "react-router-dom";
import { NotificationProvider } from "./components/NotificationContext";
import ReservationCalendar from "./pages/Calender";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Reciept from "./pages/Reciept";
import CustomerDetail from "./pages/Update";
import VisitorRegistrationCard from "./pages/VisitorRegistrationCard";
import LoadingDemo from "./components/LodingPage";
import Bill from "./pages/Bill";
import InvoiceDetails from "./components/InvoiceDetails";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import UserRegistration from "./pages/UserRegistration";

// Token validation function with frontend expiry set to 5 minutes (300,000 ms)
const stripePromise = loadStripe(
  "pk_test_51Q69E1Q6Fgaw8nLroijqVkaXvbY5iT5b5YEtKBnfscfr0gplUUQSzlzLZyEjIxhSbMEYlds7paSqAt8XWEVE6GeC00moFYeGFh"
);
const isTokenValid = (token: string | null): boolean => {
  if (!token) return false;

  try {
    const tokenData = JSON.parse(atob(token.split(".")[1])); // Decode token
    const issueTime = tokenData.iat * 1000; // Issue time in milliseconds
    const expirationTime = issueTime + 120 * 60 * 1000; // 5 minutes expiration in milliseconds
    return Date.now() < expirationTime;
  } catch (error) {
    // Handle token parsing errors
    return false;
  }
};

// ProtectedRoute component
const ProtectedRoute: React.FC<{ element: React.ReactElement }> = ({
  element,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const tokenValid = isTokenValid(token);
    setIsAuthenticated(tokenValid);

    if (!tokenValid) {
      localStorage.removeItem("token"); // Remove invalid token
      navigate("/", { replace: true });
    }
  }, [navigate]);

  if (isAuthenticated === null) {
    // Still checking authentication status
    return (
      <div>
        <LoadingDemo />
      </div>
    );
  }

  return isAuthenticated ? element : null;
};

// AuthWrapper component to handle global authentication and refreshes
const AuthWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const checkTokenValidity = () => {
      const token = localStorage.getItem("token");
      if (!isTokenValid(token)) {
        localStorage.removeItem("token");
        navigate("/", { replace: true }); // Navigate to login if token is invalid
      }
    };

    // Check token validity every 5 seconds (for quick response)
    const intervalId = setInterval(checkTokenValidity, 5 * 1000);

    // Check token validity on page load/refresh
    checkTokenValidity();

    return () => clearInterval(intervalId); // Clear interval on unmount
  }, [navigate]);

  return <>{children}</>;
};

// App component
function App() {
  return (
    <Elements stripe={stripePromise}>
      <BrowserRouter>
        <NotificationProvider>
          <AuthWrapper>
            <Routes>
              <Route path="/" element={<Login />} />
              <Route path="/userRegistration" element={
                  <ProtectedRoute element={<UserRegistration />} />
                } />
             
              <Route
                path="/visitorRegistration"
                element={
                  <ProtectedRoute element={<VisitorRegistrationCard />} />
                }
              />
              <Route
                path="/dashboard"
                element={<ProtectedRoute element={<Dashboard />} />}
              />
              <Route
                path="/reciept/:rgst_id"
                element={<ProtectedRoute element={<Reciept />} />}
              />
              <Route
                path="/invoice/:rgst_id"
                element={<ProtectedRoute element={<InvoiceDetails isDarkMode={false} />} />}
              />
              <Route
                path="/calender"
                element={<ProtectedRoute element={<ReservationCalendar />} />}
              />
              <Route
                path="/update"
                element={<ProtectedRoute element={<CustomerDetail />} />}
              />
              <Route
                path="/billing"
                element={<ProtectedRoute element={<Bill />} />}
              />
            </Routes>
          </AuthWrapper>
        </NotificationProvider>
      </BrowserRouter>
    </Elements>
  );
}

export default App;
