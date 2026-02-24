import React, { useState } from "react";
// import Header from "../components/Header";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

const VisitorRegistrationCard: React.FC = () => {
  const [formValues, setFormValues] = useState({
    passport_no: "",
    address: "",
    arival_time: "",
    depature_time: "",
    basis: "",
    fname: "",
    lname: "",
    nationality: "",
    permanent_address: "",
    room_no: "",
    number_of_adults: 0,
    number_of_children: 0,
    contact_no: "",
  });

  const [errors, setErrors] = useState({} as any);
  const navigate = useNavigate();
  const user_id = localStorage.getItem("user_id");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormValues({
      ...formValues,
      [name]: value,
    });
  };

  // Form submission
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newErrors: any = {};

    if (!formValues.arival_time)
      newErrors.arival_time = "Enter arrival date and time";
    if (!formValues.depature_time)
      newErrors.depature_time = "Enter departure date and time";
    if (!formValues.address) newErrors.address = "Enter address";
    if (!formValues.contact_no) newErrors.contact_no = "Enter contact number";
    if (!formValues.passport_no)
      newErrors.passport_no = "Enter passport number";
    if (!formValues.lname) newErrors.lname = "Enter last name";
    if (!formValues.fname) newErrors.fname = "Enter first name";
    if (!formValues.nationality) newErrors.nationality = "Enter nationality";
    if (!formValues.number_of_adults)
      newErrors.number_of_adults = "Enter number of adults";
    // if (!formValues.number_of_children)
    //   newErrors.number_of_children = "Enter number of children";
    if (!formValues.permanent_address)
      newErrors.permanent_address = "Enter permanent address";
    if (!formValues.room_no) newErrors.room_no = "Enter room number";

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        const token = localStorage.getItem("token");
        const user_id = localStorage.getItem("user_id");
        // const client_id = localStorage.getItem("client_id");

        if (!token || !user_id) {
          alert("You are not authorized. Please login.");
          navigate("/dashboard");
          return;
        }
        const formattedArrivalTime = `${formValues.arival_time}:00`;
        const formattedDepartureTime = `${formValues.depature_time}:00`;

        const response = await fetch(
          "/skyheaven-0.1/skyheaven/register/save",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              passport_no: formValues.passport_no,
              address: formValues.address,
              arival_time: formattedArrivalTime,
              depature_time: formattedDepartureTime,
              basis: formValues.basis,
              fname: formValues.fname,
              lname: formValues.lname,
              nationality: formValues.nationality,
              permanent_address: formValues.permanent_address,
              room_no: formValues.room_no,
              number_of_adults: formValues.number_of_adults,
              number_of_children: formValues.number_of_children,
              contact_no: formValues.contact_no,
              user_id: user_id, /////
            }),
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        Swal.fire({
          icon: "success",
          title: "Form Submitted!",
          text: "Customer Registration successfully.",
          confirmButtonColor: "#4CAF50",
        });

        navigate("/dashboard");
      } catch (error) {
        console.error("There was an error submitting the form:", error);
        Swal.fire({
          icon: "error",
          title: "Submission Failed",
          text: "There was an error submitting the form. Please try again.",
          confirmButtonColor: "#E91E63",
        });
      }
    }
  };

  return (
    <>
      <Navbar user_id={user_id ? parseInt(user_id) : 0} />
      <div className="min-h-screen bg-gray-100 pt-36">
        {/* <Header /> */}

        <form
          onSubmit={handleSubmit}
          className="container max-w-4xl p-6 mx-auto bg-white rounded-lg shadow-lg "
        >
          <h2 className="mb-6 text-2xl font-bold text-center text-gray-900">
            Visitor's Registration
          </h2>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Arrival Date & Time
              </label>
              <input
                type="datetime-local"
                name="arival_time"
                value={formValues.arival_time}
                onChange={handleChange}
                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${
                  errors.arival_time ? "border-red-500" : ""
                }`}
              />
              {errors.arival_time && (
                <p className="text-xs text-red-500">{errors.arival_time}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Departure Date & Time
              </label>
              <input
                type="datetime-local"
                name="depature_time"
                value={formValues.depature_time}
                onChange={handleChange}
                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${
                  errors.depature_time ? "border-red-500" : ""
                }`}
              />
              {errors.depature_time && (
                <p className="text-xs text-red-500">{errors.depature_time}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                First Name
              </label>
              <input
                type="text"
                name="fname"
                value={formValues.fname}
                onChange={handleChange}
                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${
                  errors.fname ? "border-red-500" : ""
                }`}
              />
              {errors.fname && (
                <p className="text-xs text-red-500">{errors.fname}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Last Name
              </label>
              <input
                type="text"
                name="lname"
                value={formValues.lname}
                onChange={handleChange}
                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${
                  errors.lname ? "border-red-500" : ""
                }`}
              />
              {errors.lname && (
                <p className="text-xs text-red-500">{errors.lname}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Passport Number
              </label>
              <input
                type="text"
                name="passport_no"
                value={formValues.passport_no}
                onChange={handleChange}
                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${
                  errors.passport_no ? "border-red-500" : ""
                }`}
              />
              {errors.passport_no && (
                <p className="text-xs text-red-500">{errors.passport_no}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Contact Number
              </label>
              <input
                type="tel"
                name="contact_no"
                value={formValues.contact_no}
                onChange={handleChange}
                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${
                  errors.contact_no ? "border-red-500" : ""
                }`}
              />
              {errors.contact_no && (
                <p className="text-xs text-red-500">{errors.contact_no}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Nationality
              </label>
              <input
                type="text"
                name="nationality"
                value={formValues.nationality}
                onChange={handleChange}
                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${
                  errors.nationality ? "border-red-500" : ""
                }`}
              />
              {errors.nationality && (
                <p className="text-xs text-red-500">{errors.nationality}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Room Number
              </label>
              <input
                type="text"
                name="room_no"
                value={formValues.room_no}
                onChange={handleChange}
                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${
                  errors.room_no ? "border-red-500" : ""
                }`}
              />
              {errors.room_no && (
                <p className="text-xs text-red-500">{errors.room_no}</p>
              )}
            </div>
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700">
              Basis
            </label>
            <select
              name="basis"
              value={formValues.basis}
              onChange={handleChange}
              className="block mt-1 border-gray-300 rounded-md shadow-sm w-min"
            >
              <option value="">Select Basis</option>
              <option value="BO">BO - Bed Only</option>

              <option value="BB">BB - Bed & Breakfast</option>
              <option value="HB">HB - Half Board</option>
              <option value="FB">FB - Full Board</option>
            </select>
            {errors.basis && (
              <p className="text-xs text-red-500">{errors.basis}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6 ">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Permanent Address
              </label>
              <input
                type="text"
                name="permanent_address"
                value={formValues.permanent_address}
                onChange={handleChange}
                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${
                  errors.permanent_address ? "border-red-500" : ""
                }`}
              />
              {errors.permanent_address && (
                <p className="text-xs text-red-500">
                  {errors.permanent_address}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Current Address
              </label>
              <input
                type="text"
                name="address"
                value={formValues.address}
                onChange={handleChange}
                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${
                  errors.address ? "border-red-500" : ""
                }`}
              />
              {errors.address && (
                <p className="text-xs text-red-500">{errors.address}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Number of Adults
              </label>
              <input
                type="number"
                name="number_of_adults"
                value={formValues.number_of_adults}
                onChange={handleChange}
                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${
                  errors.number_of_adults ? "border-red-500" : ""
                }`}
              />
              {errors.number_of_adults && (
                <p className="text-xs text-red-500">
                  {errors.number_of_adults}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Number of Children
              </label>
              <input
                type="number"
                name="number_of_children"
                value={formValues.number_of_children}
                onChange={handleChange}
                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${
                  errors.number_of_children ? "border-red-500" : ""
                }`}
              />
              {errors.number_of_children && (
                <p className="text-xs text-red-500">
                  {errors.number_of_children}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-center mt-8">
            <button
              type="submit"
              className="px-6 py-2 text-white rounded-md shadow-md bg-violet-600 hover:bg-violet-900"
            >
              Submit
            </button>
          </div>
        </form>
        <div className="pt-10">
          <Footer />
        </div>
      </div>
    </>
  );
};

export default VisitorRegistrationCard;
