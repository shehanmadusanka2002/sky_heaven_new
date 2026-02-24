import React, { useEffect, useState } from "react";
import PaymentMethodDropdown from "./PaymentMethodDropdown";
import axios from "axios";
import { Sun, Moon } from "react-feather";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Loader2 } from "lucide-react";

interface FormData {
  groupGuest: string;
  travelAgent: string;
  reservationNo: string;
  tourNo: string;
  registrationNumber: string;
  room_no: string;
  depature_time: string;
  arival_time: string;
  paymentMode: string;
  remarks: string;
}

interface CustomerDetailProps {
  user_id: number;
  rgst_id: number;
}

function CustomerDetail({ user_id, rgst_id }: CustomerDetailProps) {
  const [formData, setFormData] = useState<FormData>({
    groupGuest: "",
    travelAgent: "",
    reservationNo: "",
    tourNo: "",
    registrationNumber: "",
    room_no: "",
    depature_time: "",
    arival_time: "",
    paymentMode: "",
    remarks: "",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // Set loading state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true); // Show loading until data is fetched
      const token = localStorage.getItem("token");

      if (!token) {
        console.error("No token found");
        toast.error("Authentication token not found. Please login again.");
        navigate("/login");
        return;
      }

      try {
        const response = await axios.get(
          `/skyheaven-0.1/user/data/${user_id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const userData = response.data;

        if (!userData.registerList || !Array.isArray(userData.registerList)) {
          toast.error("No registration data found");
          return;
        }

        const targetRegistration = userData.registerList.find(
          (reg: any) => reg.rgst_id === Number(rgst_id)
        );

        if (targetRegistration) {
          setFormData({
            groupGuest: targetRegistration.groupGuest || "",
            travelAgent: targetRegistration.travelAgent || "",
            reservationNo: targetRegistration.reservationNo || "",
            tourNo: targetRegistration.tourNo || "",
            registrationNumber: targetRegistration.registrationNumber || "",
            room_no: targetRegistration.room_no || "",
            depature_time: targetRegistration.depature_time || "",
            arival_time: targetRegistration.arival_time || "",
            paymentMode: targetRegistration.paymentMode || "", // Ensures paymentMode is set
            remarks: targetRegistration.remarks || "",
          });
        } else {
          toast.error("Registration not found");
        }
      } catch (error) {
        toast.error("Failed to fetch user data");
      } finally {
        setIsLoading(false); // Stop loading once data is fetched
      }
    };

    if (user_id && rgst_id) {
      fetchData();
    }
  }, [user_id, rgst_id, navigate]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>,
    fieldName: string
  ) => {
    setFormData({ ...formData, [fieldName]: e.target.value });
  };

  const handlePaymentChange = (paymentMode: string) => {
    setFormData({ ...formData, paymentMode });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Authorization token not found. Please log in again.");
        return;
      }

      const updateData = {
        rgst_id,
        groupGuest: formData.groupGuest,
        travelAgent: formData.travelAgent,
        reservationNo: formData.reservationNo,
        tourNo: formData.tourNo,
        registrationNumber: formData.registrationNumber,
        room_no: formData.room_no,
        depature_time: formData.depature_time,
        arival_time: formData.arival_time,
        paymentMode: formData.paymentMode,
        remarks: formData.remarks,
      };

      const response = await axios.put(
        `/skyheaven-0.1/skyheaven/update/${rgst_id}`,
        updateData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data && response.data.rgst_id) {
        toast.success("Updated successfully!");

        setFormData({
          groupGuest: response.data.groupGuest || "",
          travelAgent: response.data.travelAgent || "",
          reservationNo: response.data.reservationNo || "",
          tourNo: response.data.tourNo || "",
          registrationNumber: response.data.registrationNumber || "",
          room_no: response.data.room_no || "",
          depature_time: response.data.depature_time || "",
          arival_time: response.data.arival_time || "",
          paymentMode: response.data.paymentMode || "",
          remarks: response.data.remarks || "",
        });

        setTimeout(() => {
          navigate("/dashboard");
        }, 3000);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error: any) {
      console.error("Update error:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to update data. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle("dark", !isDarkMode);
  };

  return (
    <div
      className={`flex items-center justify-center min-h-screen p-4 ${
        isDarkMode ? "bg-slate-900" : "bg-white"
      } transition-colors duration-300`}
    >
      <div
        className={`w-full max-w-4xl p-4 md:p-6 rounded-md shadow-lg ${
          isDarkMode ? "bg-slate-900 text-white" : "bg-white text-black"
        }`}
      >
        <h2 className="mb-4 text-xl font-bold text-center md:text-2xl">
          Customer Details
        </h2>

        {Object.keys(errors).map((key) => (
          <p key={key} className="mb-2 text-sm text-red-500 md:text-base">
            {errors[key]}
          </p>
        ))}

        <form onSubmit={handleSubmit} className="text-start">
          <div className="grid grid-cols-1 gap-4 mb-4 sm:grid-cols-2">
            {/* Form fields */}
            <InputField
              label="Group Guest"
              id="groupGuest"
              value={formData.groupGuest}
              onChange={(e) => handleInputChange(e, "groupGuest")}
              placeholder="Enter group guest name"
              isDarkMode={isDarkMode}
            />

            <InputField
              label="Travel Agent"
              id="travelAgent"
              value={formData.travelAgent}
              onChange={(e) => handleInputChange(e, "travelAgent")}
              placeholder="Enter travel agent name"
              isDarkMode={isDarkMode}
            />

            <InputField
              label="Reservation No"
              id="reservationNo"
              value={formData.reservationNo}
              onChange={(e) => handleInputChange(e, "reservationNo")}
              placeholder="Enter reservation number"
              isDarkMode={isDarkMode}
            />

            <InputField
              label="Tour No"
              id="tourNo"
              value={formData.tourNo}
              onChange={(e) => handleInputChange(e, "tourNo")}
              placeholder="Enter tour number"
              isDarkMode={isDarkMode}
            />

            <InputField
              label="Registration Number"
              id="registrationNumber"
              value={formData.registrationNumber}
              onChange={(e) => handleInputChange(e, "registrationNumber")}
              placeholder="Enter registration number"
              isDarkMode={isDarkMode}
            />

            <InputField
              label="Room No"
              id="room_no"
              value={formData.room_no}
              onChange={(e) => handleInputChange(e, "room_no")}
              placeholder="Enter room number"
              isDarkMode={isDarkMode}
            />

            <InputField
              label="Arrival Time"
              id="arival_time"
              type="datetime-local"
              value={formData.arival_time}
              onChange={(e) => handleInputChange(e, "arival_time")}
              isDarkMode={isDarkMode}
            />

            <InputField
              label="Departure Time"
              id="depature_time"
              type="datetime-local"
              value={formData.depature_time}
              onChange={(e) => handleInputChange(e, "depature_time")}
              isDarkMode={isDarkMode}
            />

            <div className="col-span-1 sm:col-span-2">
              <label
                className="block mb-1 text-sm font-medium md:text-base"
                htmlFor="paymentMode"
              >
                Payment Mode:
              </label>
              <PaymentMethodDropdown
                selectedPaymentMethod={formData.paymentMode}
                onPaymentChange={handlePaymentChange}
              />
            </div>

            <div className="col-span-1 sm:col-span-2">
              <label
                className="block mb-1 text-sm font-medium md:text-base"
                htmlFor="remarks"
              >
                Remarks:
              </label>
              <textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => handleInputChange(e, "remarks")}
                placeholder="Enter any remarks"
                className={`w-full h-20 px-3 py-2 text-sm md:text-base border rounded outline-none ${
                  isDarkMode
                    ? "dark:border-gray-800 dark:bg-slate-900 dark:text-slate-200"
                    : "border-gray-300 bg-white"
                }`}
              />
            </div>
          </div>

          <div className="flex justify-end mt-4">
            <button
              type="submit"
              className="flex items-center justify-center w-full px-6 py-2 text-sm text-white transition-colors duration-200 bg-green-600 rounded sm:w-auto md:text-base hover:bg-green-500"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : null}
              {isSubmitting ? "Updating..." : "Update"}
            </button>
          </div>
        </form>
      </div>
      <ToastContainer position="top-right" />
    </div>
  );
}

// Reusable Input Field Component
interface InputFieldProps {
  label: string;
  id: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  isDarkMode: boolean;
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  id,
  value,
  onChange,
  placeholder,
  type = "text",
  isDarkMode,
}) => (
  <div>
    <label className="block mb-1 text-sm font-medium md:text-base" htmlFor={id}>
      {label}:
    </label>
    <input
      type={type}
      id={id}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full h-10 px-3 py-2 text-sm md:text-base border rounded outline-none ${
        isDarkMode
          ? "dark:border-gray-800 dark:bg-slate-900 dark:text-slate-200"
          : "border-gray-300 bg-white"
      }`}
      required
    />
  </div>
);

export default CustomerDetail;
