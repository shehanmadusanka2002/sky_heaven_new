/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import "./InvoiceDetails.css";
import Navbar from "./Navbar";
import { toast } from "react-toastify";
import { Printer, Download, ArrowLeft } from "lucide-react";
import thanayama from "../assets/thanayama.png";
import skyheaven from "../assets/Logo.webp";
import Thanyama from "../assets/ThanayamaJpg.jpg";

interface AdditionalPayment {
  id: number;
  payment_name: string;
  payment_amount: number;
  rgst_id: number;
  createdAt: string;
}

interface Registration {
  rgst_id: number;
  fname: string;
  lname: string;
  arival_time: string;
  depature_time: string;
  registrationNumber: string;
  number_of_adults: number;
  room_no: string;
  nationality: string;
  number_of_children: number;
  paymentMode: string;
  contact_no: string;
  address : string;
  revenue: {
    rvn_id: number;
    rgst_id: number;
    total: number;
    service_charge: number;
    tax: number;
    balance_due: number;
    payment_status: string | null;
  } | null;
  additionalPaymentsList: AdditionalPayment[];
}

const InvoiceDetails: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { rgst_id } = useParams<{ rgst_id: string }>();
  const rgstId = rgst_id; // Using the same param but treating it as rgstId
  const user_id = localStorage.getItem("user_id");
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const [currentLogo, setCurrentLogo] = useState<string>(thanayama);

  useEffect(() => {
    const storedUserId = localStorage.getItem("user_id");
    if (storedUserId === "1") {
      setCurrentLogo(skyheaven);
    } else {
      setCurrentLogo(Thanyama);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);

      if (!user_id || !token || !rgst_id) {
        const missingParams = [];
        if (!user_id) missingParams.push("user_id");
        if (!token) missingParams.push("token");
        if (!rgst_id) missingParams.push("rgst_id");

        const errorMessage = `Missing required parameters: ${missingParams.join(
          ", "
        )}`;
        setError(errorMessage);
        toast.error(errorMessage);
        setIsLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          `/skyheaven-0.1/user/data/${user_id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const { registerList } = response.data;
        const targetRegistration = registerList?.find(
          (reg: Registration) => reg.revenue?.rgst_id.toString() === rgst_id
        );

        if (!targetRegistration) {
          throw new Error(`No registration found with revenue ID ${rgst_id}`);
        }

        setRegistration(targetRegistration);
      } catch (error: any) {
        console.error("Error fetching data:", error);
        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          "Failed to fetch data";
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user_id, token, rgst_id, navigate]);

  const printPage = () => {
    window.print();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const downloadPDF = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Loading data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      {/* Print Buttons - Outside the invoice */}
      <div className="flex justify-center gap-4 mb-6 print-hidden">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center px-6 py-3 text-white transition bg-violet-600 rounded-lg hover:bg-violet-700 shadow-lg"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Dashboard
        </button>
        <button
          onClick={printPage}
          className="flex items-center px-6 py-3 text-white transition bg-cyan-600 rounded-lg hover:bg-cyan-700 shadow-lg"
        >
          <Printer className="w-5 h-5 mr-2" />
          Print Invoice
        </button>
        <button
          onClick={downloadPDF}
          className="flex items-center px-6 py-3 text-white transition bg-gray-600 rounded-lg hover:bg-gray-700 shadow-lg"
        >
          <Download className="w-5 h-5 mr-2" />
          Download PDF
        </button>
      </div>

      {/* A4 Size Container */}
      <div className="invoice-container" style={{
        width: '210mm',
        minHeight: '297mm',
        margin: '0 auto',
        padding: '20mm',
        background: 'white',
        boxShadow: '0 0 10px rgba(0,0,0,0.1)'
      }}>
        {registration && registration.revenue && (
          <div>
            {/* Header Section */}
            <div className="flex items-start justify-between pb-6 mb-6 border-b-2 border-gray-300">
              <div className="flex items-center">
                <img
                  src={skyheaven}
                  alt="Sky Heaven Logo"
                  className="w-40 h-24 mr-4"
                />
                <div>
                  <h1 className="text-2xl font-bold text-amber-600">Sky Heaven</h1>
                  <p className="text-sm text-gray-600">Unique View Rd, Nuwara Eliya, Sri Lanka</p>
                  {/* <p className="text-sm text-gray-600">lahiru@gmail.com</p> */}
                  <p className="text-sm text-gray-600">Contact: 0522 235 634</p>
                </div>
              </div>
              <div className="text-right">
                <h2 className="text-3xl font-bold text-amber-600">INVOICE</h2>
              </div>
            </div>

            {/* Invoice Info Section */}
            <div className="grid grid-cols-2 gap-6 mb-2">
              <div>
                <p className="mb-2 text-sm">
                  <span className="font-semibold">Date:</span> {formatDate(registration.depature_time)}
                </p>
                
              </div>
              <div className="text-right">
                <p className="mb-2 text-sm">
                  <span className="font-semibold">Invoice No:</span> {registration.revenue.rgst_id}
                </p>
                <p className="text-sm">
                  <span className="font-semibold">Registration ID:</span> {registration.registrationNumber}
                </p>
              </div>
            </div>

            {/* Customer Details */}
            <div className="mb-6 grid grid-cols-2 gap-6">
              <div>
              <p className="mb-2 text-sm">
                <span className="font-semibold"> Name:</span> {registration.fname} {registration.lname}
              </p>
              <p className="mb-2 text-sm">
                <span className="font-semibold">Nationality:</span> {registration.nationality}
              </p>
              <p className="mb-2 text-sm">
                <span className="font-semibold">Phone No:</span> {registration.contact_no}
              </p>
              <p className="text-sm mb-2">
                  <span className="font-semibold">Payment Method:</span> {registration.paymentMode || 'CASH'}
                </p>
              
              </div>
              <div className="text-right">

              <p className="text-sm text-gray-600 mb-2">
                <span className="font-semibold">Room No:</span> {registration.room_no}
              </p>
              <p className="mb-2 text-sm">
                <span className="font-semibold">Address:</span> {registration.address}
              </p>
              </div>
            </div>

            {/* Invoice Table */}
            <div className="mb-8">
              <table className="w-full border-collapse border border-gray-400">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-3 text-sm font-semibold text-left border border-gray-400">Description</th>
                    <th className="p-3 text-sm font-semibold text-right border border-gray-400">Amount (Rs)</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Room Charges (Total - Additional Payments) */}
                  <tr>
                    <td className="p-3 text-sm border border-gray-400">Room Charges</td>
                    <td className="p-3 text-sm text-right border border-gray-400">
                      {(() => {
                        const additionalTotal = registration.additionalPaymentsList?.reduce(
                          (sum, payment) => sum + payment.payment_amount, 
                          0
                        ) || 0;
                        const roomCharge = registration.revenue.total - additionalTotal;
                        return roomCharge.toFixed(2);
                      })()}
                    </td>
                  </tr>
                  
                  {/* Additional Payments */}
                  {registration.additionalPaymentsList && registration.additionalPaymentsList.length > 0 && (
                    registration.additionalPaymentsList.map((payment) => (
                      <tr key={payment.id}>
                        <td className="p-3 text-sm border border-gray-400">{payment.payment_name}</td>
                        <td className="p-3 text-sm text-right border border-gray-400">{payment.payment_amount.toFixed(2)}</td>
                      </tr>
                    ))
                  )}

                  {/* Service Charge */}
                  {registration.revenue.service_charge > 0 && (
                    <tr>
                      <td className="p-3 text-sm border border-gray-400">Service Charge</td>
                      <td className="p-3 text-sm text-right border border-gray-400">{registration.revenue.service_charge.toFixed(2)}</td>
                    </tr>
                  )}

                  {/* Tax */}
                  {registration.revenue.tax > 0 && (
                    <tr>
                      <td className="p-3 text-sm border border-gray-400">Tax</td>
                      <td className="p-3 text-sm text-right border border-gray-400">{registration.revenue.tax.toFixed(2)}</td>
                    </tr>
                  )}

                  {/* Total */}
                  <tr className="bg-gray-50">
                    <td className="p-3 text-base font-bold border border-gray-400">Total</td>
                    <td className="p-3 text-base font-bold text-right border border-gray-400">{registration.revenue.balance_due.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Signature Section */}
            <div className="grid grid-cols-2 gap-12 pt-12 mt-28">
              <div className="text-center">
                <div className="mb-2 border-t-2 border-dashed border-gray-500"></div>
                <p className="text-sm font-semibold">Customer Signature</p>
              </div>
              <div className="text-center">
                <div className="mb-2 border-t-2 border-dashed border-gray-500"></div>
                <p className="text-sm font-semibold">Received By</p>
              </div>
            </div>

            {/* Footer Message */}
            <div className="mt-12 text-center">
              <p className="text-sm font-semibold text-amber-600">Thank You Come Again!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceDetails;
