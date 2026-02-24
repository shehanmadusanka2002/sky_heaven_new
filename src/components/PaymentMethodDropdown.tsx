import React, { useState } from "react";
import { FaCcVisa, FaCcMastercard, FaPaypal, FaMoneyBill } from "react-icons/fa";
import { BiChevronDown } from "react-icons/bi";
import { JSX } from "react/jsx-runtime";

interface PaymentMethodDropdownProps {
  selectedPaymentMethod: string; // Change this to the correct name
  onPaymentChange: (paymentMode: string) => void; 
}

const PaymentMethodDropdown: React.FC<PaymentMethodDropdownProps> = ({ selectedPaymentMethod, onPaymentChange }) => {
  const [paymentMode, setPaymentMode] = useState(selectedPaymentMethod); // Use prop to initialize state
  const [isOpen, setIsOpen] = useState(false);
  const [errors, setErrors] = useState({ paymentMode: "" });

  const paymentOptions = [
    { value: "Visa", icon: <FaCcVisa />, label: "Visa" },
    { value: "MasterCard", icon: <FaCcMastercard />, label: "MasterCard" },
    { value: "PayPal", icon: <FaPaypal />, label: "PayPal" },
    { value: "Cash", icon: <FaMoneyBill />, label: "Cash" },
  ];

  const handleDropdownClick = () => {
    setIsOpen(!isOpen);
  };

  const handleOptionClick = (option: { value: string; icon?: JSX.Element; label?: string }) => {
    setPaymentMode(option.value);
    setIsOpen(false);
    setErrors({ ...errors, paymentMode: "" }); 
    onPaymentChange(option.value); 
  };

  return (
    <div className="relative md:col-span-2">
      <div className="relative">
        <div
          onClick={handleDropdownClick}
          className={`flex items-center cursor-pointer p-1 border-b border-solid border-black ${errors.paymentMode ? "border-red-500" : ""}`}
        >
          <span className="flex items-center">{paymentOptions.find(option => option.value === paymentMode)?.icon}</span>
          <span className="text-slate-400">{paymentMode || "Select Payment Method"}</span>
          <BiChevronDown className="ml-auto" />
        </div>
        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded shadow-lg">
            {paymentOptions.map((option) => (
              <div
                key={option.value}
                onClick={() => handleOptionClick(option)}
                className="flex items-center p-2 cursor-pointer hover:bg-gray-100"
              >
                {option.icon}
                <span className="ml-2">{option.label}</span>
              </div>
            ))}
          </div>
        )}
        {errors.paymentMode && (
          <p className="text-xs text-red-500">{errors.paymentMode}</p>
        )}
      </div>
    </div>
  );
};

export default PaymentMethodDropdown;
