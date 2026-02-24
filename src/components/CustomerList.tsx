/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Edit, DollarSign, X, Receipt } from "lucide-react";
import office from "../assets/office.png";

interface Customer {
  rgst_id: number;
  fname: string;
  lname: string;
  registrationNumber: string;
  address: string;
  passport_no: string;
  nationality: string;
  permanent_address: string;
  reservationNo: string | null;
  revenue: Revenue | null;
  arival_time: string;
  depature_time: string;
  basis: string;
  room_no: string;
  number_of_adults: number;
  number_of_children: number;
  contact_no: string;
  groupGuest: string;
  travelAgent: string;
  tourNo: string;
  paymentMode: string;
}

interface Revenue {
  rvn_id: number;
  rgst_id: number;
  total: number;
  service_charge: number;
  tax: number;
  balance_due: number;
  payment_status: string;
}
interface User {
  user_id: number;
  username: string;
  name: string | null;
  account_status: string;
  registerList: Customer[];
}

interface CustomerListProps {
  searchTerm: string;
}

const PAGE_SIZE = 7;

const CustomerList: React.FC<CustomerListProps> = ({ searchTerm }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [passportSearch, setPassportSearch] = useState("");
  const navigate = useNavigate();
  const user_id = localStorage.getItem("user_id");

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get<User>(
          `/skyheaven-0.1/user/data/${user_id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const customerData = response.data.registerList.map(
          (customer: Customer) => ({
            ...customer,
            isPaid: customer.revenue
              ? customer.revenue.payment_status === "Paid"
              : false,
          })
        );
        customerData.sort((a, b) => b.rgst_id - a.rgst_id);
        setCustomers(customerData);
        setFilteredCustomers(customerData);
      } catch (error) {
        console.error("Error fetching customer data:", error);
      }
    };

    fetchCustomers();
  }, []);

  const handlePassportSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const searchValue = e.target.value;
    setPassportSearch(searchValue);
    setCurrentPage(1);

    if (searchValue.trim() === "") {
      setFilteredCustomers(customers);
    } else {
      const filtered = customers.filter((customer) =>
        customer.passport_no.toLowerCase().includes(searchValue.toLowerCase())
      );
      setFilteredCustomers(filtered);
    }
  };

  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const totalPages = Math.ceil(filteredCustomers.length / PAGE_SIZE);

  const handleCustomerClick = (customer: Customer) => {
    setSelectedCustomer(customer);
    localStorage.setItem("rgst_id", customer.rgst_id.toString());
  };

  const handleClose = () => setSelectedCustomer(null);

  const handleNextPage = () =>
    currentPage < totalPages && setCurrentPage(currentPage + 1);

  const handlePrevPage = () =>
    currentPage > 1 && setCurrentPage(currentPage - 1);

  const handlePay = () => {
    navigate("/billing", {
      state: { customerId: selectedCustomer?.rgst_id },
    });
  };

  const handleViewReceipt = () => {
    if (selectedCustomer?.revenue?.rgst_id) {
      navigate(`/invoice/${selectedCustomer.revenue.rgst_id}`);
    }
  };

  const handleEdit = () => {
    navigate("/update", {
      state: { customerId: selectedCustomer?.rgst_id },
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <main className="flex flex-col flex-grow md:flex-row">
        <div className="w-full p-8 mt-20 md:w-1/2">
          <h1 className="mb-8 text-3xl font-bold text-gray-800">
            {" "}
            List of Visitors
          </h1>

          <div className="relative mb-6">
            <input
              type="text"
              placeholder="Search by passport number..."
              value={passportSearch}
              onChange={handlePassportSearch}
              className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            <Search className="absolute text-gray-400 top-3 left-4" />
          </div>

          <div className="mb-6 overflow-hidden bg-white rounded-lg shadow-md">
            <table className="w-full">
              <thead>
                <tr className="text-white bg-violet-600">
                  <th className="px-6 py-3 text-left">Name</th>
                  <th className="px-6 py-3 text-left"></th>

                  <th className="px-6 py-3 text-left">Passport Number</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCustomers.map((customer) => (
                  <tr
                    key={customer.rgst_id}
                    className="transition-colors border-b border-gray-200 cursor-pointer hover:bg-gray-50"
                    onClick={() => handleCustomerClick(customer)}
                  >
                    <td className="px-6 py-4">
                      {`${customer.fname} ${customer.lname}`}{" "}
                    </td>
                    <td className="px-6 py-4">
                      {customer.revenue &&
                      customer.revenue.payment_status === "Paid" ? (
                        <span className="px-2 py-1 text-sm font-medium text-green-700 bg-green-100 rounded-full">
                          Paid
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-sm font-medium text-red-700 bg-red-100 rounded-full">
                          Unpaid
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">{customer.passport_no}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between">
            <button
              className="px-4 py-2 text-white transition-colors rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handlePrevPage}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span className="text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="px-4 py-2 text-white transition-colors rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </div>

        <AnimatePresence>
          {selectedCustomer ? (
            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
              className="w-full h-full p-8 mt-12 overflow-y-auto bg-white shadow-lg md:w-1/2"
            >
              <button
                className="absolute text-gray-500 transition-colors top-4 right-4 hover:text-red-700"
                onClick={handleClose}
              >
                <X size={24} />
              </button>
              <h2 className="mb-6 text-2xl font-bold text-gray-800">
                Visitor Details
              </h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <h3 className="text-xs font-medium text-gray-500">Name</h3>
                  <p className="mt-1 text-gray-900">{`${selectedCustomer.fname} ${selectedCustomer.lname}`}</p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">Address</h3>
                  <p className="mt-1 text-gray-900">
                    {selectedCustomer.address}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">
                    Registration No
                  </h3>
                  <p className="mt-1 text-gray-900">
                    {selectedCustomer.registrationNumber || "N/A"}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">
                    Nationality
                  </h3>
                  <p className="mt-1 text-gray-900">
                    {selectedCustomer.nationality}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">
                    Permanent Address
                  </h3>
                  <p className="mt-1 text-gray-900">
                    {selectedCustomer.permanent_address}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">Room No</h3>
                  <p className="mt-1 text-gray-900">
                    {selectedCustomer.room_no}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">
                    Arrival Time
                  </h3>
                  <p className="mt-1 text-gray-900">
                    {selectedCustomer.arival_time}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">
                    Departure Time
                  </h3>
                  <p className="mt-1 text-gray-900">
                    {selectedCustomer.depature_time}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">Basis</h3>
                  <p className="mt-1 text-gray-900">{selectedCustomer.basis}</p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">
                    Group/Guest
                  </h3>
                  <p className="mt-1 text-gray-900">
                    {selectedCustomer.groupGuest}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">
                    Travel Agent
                  </h3>
                  <p className="mt-1 text-gray-900">
                    {selectedCustomer.travelAgent}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">Tour No</h3>
                  <p className="mt-1 text-gray-900">
                    {selectedCustomer.tourNo}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">Adults</h3>
                  <p className="mt-1 text-gray-900">
                    {selectedCustomer.number_of_adults}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">
                    Children
                  </h3>
                  <p className="mt-1 text-gray-900">
                    {selectedCustomer.number_of_children}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500">
                    Contact No
                  </h3>
                  <p className="mt-1 text-gray-900">
                    {selectedCustomer.contact_no}
                  </p>
                </div>
              </div>

              <h3 className="mt-8 mb-4 text-xl font-bold text-gray-800">
                Reservation
              </h3>
              <div className="p-4 rounded-lg bg-gray-50">
                <div className="flex items-center justify-between py-3 border-b border-gray-200 last:border-b-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {selectedCustomer.reservationNo ||
                        "Registration No. Not Added"}
                    </p>
                    <p className="text-sm text-gray-500">
                      {selectedCustomer.revenue?.payment_status === "Paid"
                        ? "Paid"
                        : "Not Paid"}
                    </p>
                  </div>
                  <div className="space-x-2">
                    <button
                      className="inline-flex items-center px-3 py-2 text-sm font-medium leading-4 text-white scale-110 bg-green-600 border border-transparent rounded-md hover:bg-green-700"
                      onClick={handleEdit}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </button>
                    {selectedCustomer.revenue?.payment_status !== "Paid" ? (
                      <button
                        className="inline-flex items-center px-3 py-2 text-sm font-medium leading-4 text-white scale-105 bg-pink-600 border border-transparent rounded-md hover:bg-pink-700"
                        onClick={handlePay}
                      >
                        <DollarSign className="w-4 h-4 mr-2" />
                        Pay
                      </button>
                    ) : (
                      <button
                        className="inline-flex items-center px-3 py-2 text-sm font-medium leading-4 text-white scale-105 bg-cyan-600 border border-transparent rounded-md hover:bg-cyan-700"
                        onClick={handleViewReceipt}
                      >
                        <Receipt className="w-4 h-4 mr-2" />
                        View Receipt
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full p-8 mt-10 bg-gray-50 md:w-1/2"
            >
              <img src={office} alt="Customer Management" />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default CustomerList;
