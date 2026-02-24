/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

interface BillInfoProps {
  user_id: string;
  rgst_id: string;
}

interface BillData {
  rgst_id: number;
  total: number;
  service_charge: number;
  tax: number;
  balance_due: number;
  payment_status: string | null;
}

interface AdditionalPayment {
  id?: number;
  payment_name: string;
  payment_amount: number;
  rgstId: number;
}

const BillInfo: React.FC<BillInfoProps> = ({ user_id, rgst_id }) => {
  const initialRows = [
    { name: "Single", valueRs: "", valueCts: "" },
    { name: "Double", valueRs: "", valueCts: "" },
    { name: "Triple", valueRs: "", valueCts: "" },
    { name: "Ex Bed", valueRs: "", valueCts: "" },
    { name: "B'Fast", valueRs: "", valueCts: "" },
    { name: "Lunch", valueRs: "", valueCts: "" },
    { name: "Dinner", valueRs: "", valueCts: "" },
    { name: "A'la Carte", valueRs: "", valueCts: "" },
    { name: "Bar", valueRs: "", valueCts: "" },
    { name: "Telephone", valueRs: "", valueCts: "" },
    { name: "Laundary", valueRs: "", valueCts: "" },
  ];

  const [rows, setRows] = useState(initialRows);
  const [subtotal, setSubtotal] = useState<number>(0);
  const [taxRate, setTaxRate] = useState<number>(0);
  const [serviceCharge, setServiceCharge] = useState({ rs: 0, cts: 0 });
  const [taxAmount, setTaxAmount] = useState<number>(0);
  const [paymentStatus, setPaymentStatus] = useState<string>("Unpaid");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [additionalPayments, setAdditionalPayments] = useState<
    AdditionalPayment[]
  >([]);
  const [newPayment, setNewPayment] = useState<
    Omit<AdditionalPayment, "rgstId">
  >({
    payment_name: "",
    payment_amount: 0,
  });
  const [showAddPaymentForm, setShowAddPaymentForm] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAdditionalPayments();
  }, [rgst_id]);

  const fetchAdditionalPayments = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please log in again.");
      return;
    }

    try {
      const response = await axios.get(
        //`http://67.205.171.110:8080/skyheaven-0.1/additional_payment/register/${rgst_id}`,
        `https://thanayama.com/skyheaven-0.1/additional_payment/register/${rgst_id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Extract PaymentList from the response data
      const payments = response.data.PaymentList || [];
      setAdditionalPayments(payments);
      // No error toast for empty array - this is a valid state
    } catch (error) {
      console.error("Failed to fetch additional payments:", error);
      // Only show error toast for actual API errors, not for empty results
      if (axios.isAxiosError(error) && error.response) {
        //toast.error("Failed to load additional payments");
      }
      setAdditionalPayments([]);
    }
  };

  const handleAddPayment = async () => {
    if (!newPayment.payment_name || newPayment.payment_amount <= 0) {
      toast.error("Please enter valid payment details");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please log in again.");
      return;
    }

    try {
      const paymentData: AdditionalPayment = {
        ...newPayment,
        rgstId: parseInt(rgst_id),
      };

      await axios.post(
        //`http://67.205.171.110:8080/skyheaven-0.1/additional_payment/save`,
        "https://thanayama.com/skyheaven-0.1/additional_payment/save",
        paymentData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      toast.success("Additional payment added successfully");
      setNewPayment({ payment_name: "", payment_amount: 0 });
      setShowAddPaymentForm(false);
      fetchAdditionalPayments();
    } catch (error) {
      console.error("Failed to add payment:", error);
      toast.error("Failed to add additional payment");
    }
  };

  const handleRowChange = (
    index: number,
    field: "valueRs" | "valueCts",
    value: string
  ) => {
    if (/^\d*$/.test(value)) {
      const updatedRows = rows.map((row, i) =>
        i === index ? { ...row, [field]: value } : row
      );
      setRows(updatedRows);
      calculateSubtotal(updatedRows);
    }
  };

  const calculateSubtotal = (
    currentRows: { name: string; valueRs: string; valueCts: string }[]
  ) => {
    const newSubtotal = currentRows.reduce((sum, row) => {
      const rs = parseFloat(row.valueRs) || 0;
      const cts = (parseFloat(row.valueCts) || 0) / 100;
      return sum + rs + cts;
    }, 0);
    setSubtotal(newSubtotal);
    calculateTaxAmount(newSubtotal, taxRate);
  };

  const handleTaxRateChange = (value: string) => {
    const rate = parseFloat(value) || 0;
    setTaxRate(rate);
    calculateTaxAmount(subtotal, rate);
  };

  const calculateTaxAmount = (subTotal: number, rate: number) => {
    const tax = subTotal * (rate / 100);
    setTaxAmount(tax);
  };

  const calculateAdditionalPaymentsTotal = () => {
    // Add safety check in case additionalPayments is not an array
    if (!Array.isArray(additionalPayments)) {
      return 0;
    }
    return additionalPayments.reduce(
      (sum, payment) => sum + (payment.payment_amount || 0),
      0
    );
  };

  const calculateTotal = () => {
    const totalServiceCharge = serviceCharge.rs + serviceCharge.cts / 100;
    const additionalPaymentsTotal = calculateAdditionalPaymentsTotal();
    return subtotal + totalServiceCharge + taxAmount + additionalPaymentsTotal;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const totalAmount = calculateTotal();
    const totalServiceCharge = serviceCharge.rs + serviceCharge.cts / 100;
    const additionalPaymentsTotal = calculateAdditionalPaymentsTotal();

    const billData: BillData = {
      rgst_id: parseInt(rgst_id),
      total: subtotal + additionalPaymentsTotal,
      service_charge: totalServiceCharge,
      tax: taxAmount,
      balance_due: totalAmount,
      payment_status: "Paid",
    };

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please log in again.");
      return;
    }

    Swal.fire({
      title: "Confirm Payment?",
      text: "Are you sure you want to confirm the payment?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#673AB7",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, confirm it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        setIsSubmitting(true);
        try {
          const response = await axios.post(
            `/skyheaven-0.1/revenue/save`,
            billData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (response.status === 200 || response.status === 201) {
            toast.success("Bill information created successfully!");
            localStorage.setItem("rgst_id", rgst_id);
            localStorage.setItem("rgts_id", rgst_id);
            navigate(`/reciept/${rgst_id}`, { replace: true });
            Swal.fire("Payment Confirmed!", "Success!", "success");
          }
        } catch (error: unknown) {
          let errorMessage = "Failed to create bill information. ";
          if (axios.isAxiosError(error) && error.response) {
            if (error.response.status === 400) {
              errorMessage += "Please check the data format.";
            } else if (error.response.status === 401) {
              errorMessage += "Please log in again.";
            } else {
              errorMessage += "Please try again later.";
            }
          } else {
            errorMessage += "An unexpected error occurred.";
          }
          toast.error(errorMessage);
        } finally {
          setIsSubmitting(false);
        }
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-6xl p-6 mx-auto">
      <h2 className="mb-6 text-2xl font-bold text-center text-gray-800">
        Charges Sheet
      </h2>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="p-4 bg-white rounded-lg shadow-md">
          <h3 className="pb-2 mb-4 text-lg font-semibold text-gray-700 border-b">
            Room Charges
          </h3>
          <div className="space-y-3">
            {rows.map((row, index) => (
              <div key={index} className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-600">
                  {row.name}:
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={row.valueRs}
                    onChange={(e) =>
                      handleRowChange(index, "valueRs", e.target.value)
                    }
                    className="w-20 p-1 text-sm text-right transition-colors duration-300 border-b border-gray-300 focus:border-violet-500 focus:outline-none"
                    placeholder="Rs."
                  />
                  <input
                    type="text"
                    value={row.valueCts}
                    onChange={(e) =>
                      handleRowChange(index, "valueCts", e.target.value)
                    }
                    className="w-16 p-1 text-sm text-right transition-colors duration-300 border-b border-gray-300 focus:border-violet-500 focus:outline-none"
                    placeholder="Cts"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-4 bg-white rounded-lg shadow-md">
            <h3 className="pb-2 mb-4 text-lg font-semibold text-gray-700 border-b">
              Additional Charges
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-600">
                  Service Charge:
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    value={serviceCharge.rs || ""}
                    onChange={(e) =>
                      setServiceCharge({
                        ...serviceCharge,
                        rs: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="flex-1 p-1 text-sm transition-colors duration-300 border-b border-gray-300 focus:border-violet-500 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="0"
                  />
                  <input
                    type="number"
                    value={serviceCharge.cts || ""}
                    onChange={(e) =>
                      setServiceCharge({
                        ...serviceCharge,
                        cts: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-20 p-1 text-sm transition-colors duration-300 border-b border-gray-300 focus:border-violet-500 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-600">
                  Tax Rate (%):
                </label>
                <input
                  type="number"
                  value={taxRate || ""}
                  onChange={(e) => handleTaxRateChange(e.target.value)}
                  className="w-full p-1 text-sm transition-colors duration-300 border-b border-gray-300 focus:border-violet-500 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-700">
                Additional Payments
              </h3>
              <button
                type="button"
                onClick={() => setShowAddPaymentForm(!showAddPaymentForm)}
                className="px-3 py-1 text-sm text-white transition-colors duration-300 bg-violet-600 rounded-md hover:bg-violet-700"
              >
                {showAddPaymentForm ? "Cancel" : "Add Payment"}
              </button>
            </div>

            {showAddPaymentForm && (
              <div className="p-3 mb-4 bg-gray-50 rounded-md">
                <div className="mb-2">
                  <label className="block mb-1 text-sm font-medium text-gray-600">
                    Payment Name:
                  </label>
                  <input
                    type="text"
                    value={newPayment.payment_name}
                    onChange={(e) =>
                      setNewPayment({
                        ...newPayment,
                        payment_name: e.target.value,
                      })
                    }
                    className="w-full p-2 text-sm transition-colors duration-300 border border-gray-300 rounded-md focus:border-violet-500 focus:outline-none"
                    placeholder="e.g., Breakfast, Extra Bed, etc."
                  />
                </div>
                <div className="mb-3">
                  <label className="block mb-1 text-sm font-medium text-gray-600">
                    Amount (Rs.):
                  </label>
                  <input
                    type="number"
                    value={newPayment.payment_amount || ""}
                    onChange={(e) =>
                      setNewPayment({
                        ...newPayment,
                        payment_amount: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full p-2 text-sm transition-colors duration-300 border border-gray-300 rounded-md focus:border-violet-500 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddPayment}
                  className="w-full py-2 text-sm font-medium text-white transition-colors duration-300 bg-green-600 rounded-md hover:bg-green-700"
                >
                  Add Payment
                </button>
              </div>
            )}

            {additionalPayments.length > 0 ? (
              <div className="space-y-2">
                {additionalPayments.map((payment, index) => (
                  <div
                    key={index}
                    className="flex justify-between p-2 text-sm bg-gray-50 rounded-md"
                  >
                    <span className="font-medium text-gray-700">
                      {payment.payment_name}
                    </span>
                    <span className="text-gray-600">
                      Rs. {payment.payment_amount.toFixed(2)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 mt-2 text-sm font-medium border-t border-gray-200">
                  <span>Subtotal:</span>
                  <span>
                    Rs. {calculateAdditionalPaymentsTotal().toFixed(2)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-center text-gray-500">
                No additional payments added
              </p>
            )}
          </div>

          <div className="p-4 rounded-lg shadow-md bg-violet-50">
            <h3 className="pb-2 mb-4 text-lg font-semibold text-gray-700 border-b">
              Summary
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">Rs. {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Additional Payments:</span>
                <span className="font-medium">
                  Rs. {calculateAdditionalPaymentsTotal().toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Service Charge:</span>
                <span className="font-medium">
                  Rs. {(serviceCharge.rs + serviceCharge.cts / 100).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tax Amount:</span>
                <span className="font-medium">Rs. {taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2 mt-2 text-base font-semibold border-t border-violet-200">
                <span className="text-gray-800">Total Amount Due :</span>
                <span className="text-violet-600">
                  Rs. {calculateTotal().toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-1/2 py-2 mt-6 text-sm font-semibold text-white transition-colors duration-300 bg-green-600 rounded-md p-x-4 hover:bg-green-700 focus:outline-none disabled:bg-green-800"
      >
        {isSubmitting ? "Processing..." : "Complete Payment"}
      </button>
    </form>
  );
};

export default BillInfo;
