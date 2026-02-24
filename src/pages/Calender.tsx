/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "../components/CustomCalendar.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Swal from "sweetalert2";
import { useNotifications } from "../components/NotificationContext";

const localizer = momentLocalizer(moment);

interface Reservation {
  id: number;
  fname: string;
  lname: string;
  passport_no: string;
  room_no: string;
  arival_time: Date;
  depature_time: Date;
  number_of_adults: number;
  number_of_children: number;
  advance: number;
  user_id: number;
  isReservation: boolean;
}

const ReservationCalendar: React.FC = () => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [selectedReservation, setSelectedReservation] =
    useState<Reservation | null>(null);
  const [isCreatingReservation, setIsCreatingReservation] =
    useState<boolean>(false);
  const [newReservation, setNewReservation] =
    useState<Partial<Reservation> | null>(null);
  const user_id = localStorage.getItem("user_id");
  const token = localStorage.getItem("token");
  const { fetchNotifications } = useNotifications();

  useEffect(() => {
    fetchReservations();
  }, [token, user_id]);

  const fetchReservations = async () => {
    if (!token || !user_id) {
      return;
    }

    try {
      const response = await axios.get(
        `/skyheaven-0.1/user/data/${user_id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = response.data;

      const registerListReservations = (data.registerList || []).map(
        (item: any) => ({
          id: item.id,
          fname: item.fname,
          lname: item.lname,
          passport_no: item.passport_no || "",
          room_no: item.room_no,
          arival_time: moment.utc(item.arival_time).toDate(),
          depature_time: moment.utc(item.depature_time).toDate(),
          number_of_adults: item.number_of_adults || 1,
          number_of_children: item.number_of_children || 0,
          advance: 0,
          isReservation: false,
          user_id: parseInt(user_id),
        })
      );

      const reservationListReservations = (data.reservationList || []).map(
        (item: any) => ({
          id: item.id,
          fname: item.firstName,
          lname: item.lastname || "",
          passport_no: item.passport_no || "",
          room_no: item.room_no,
          arival_time: moment.utc(item.arrivalTime).toDate(),
          depature_time: moment.utc(item.departureTime).toDate(),
          number_of_adults: item.number_of_adults || 1,
          number_of_children: item.number_of_children || 0,
          advance: item.advance || 0,
          isReservation: true,
          user_id: parseInt(user_id),
        })
      );

      const allReservations = [
        ...registerListReservations,
        ...reservationListReservations,
      ];
      setReservations(allReservations);
    } catch (error) {
      console.error("Error fetching reservation data:", error);
    }
  };

  const events = reservations.map((reservation) => ({
    title: `${reservation.fname} ${reservation.lname} - ${reservation.room_no}`,
    start: reservation.arival_time,
    end: reservation.depature_time,
    reservationDetails: reservation,
  }));

  const handleSelectEvent = (event: any) => {
    setSelectedReservation(event.reservationDetails);
  };

  const handleSelectSlot = (slotInfo: any) => {
    setIsCreatingReservation(true);
    setNewReservation({
      arival_time: slotInfo.start,
      depature_time: slotInfo.end,
      advance: 0,
    });
  };

  const handleCloseModal = () => {
    setSelectedReservation(null);
    setIsCreatingReservation(false);
  };

  const handleNewReservationChange = (field: string, value: any) => {
    if (newReservation) {
      if (field === "arival_time" || field === "depature_time") {
        const newDate = moment(value).toDate();
        setNewReservation({ ...newReservation, [field]: newDate });
      } else {
        setNewReservation({ ...newReservation, [field]: value });
      }
    }
  };

  const handleCreateReservation = async () => {
    if (
      newReservation &&
      newReservation.fname &&
      newReservation.lname &&
      newReservation.room_no &&
      user_id
    ) {
      const reservationData = {
        firstName: newReservation.fname,
        lastname: newReservation.lname,
        passport_no: newReservation.passport_no!,
        room_no: newReservation.room_no,
        arrivalTime: moment(newReservation.arival_time).utc().format(),
        departureTime: moment(newReservation.depature_time).utc().format(),
        number_of_adults: newReservation.number_of_adults || 1,
        number_of_children: newReservation.number_of_children || 0,
        advance: newReservation.advance || 0,
        user_id: parseInt(user_id),
        advance_payment: 200.0,
      };

      try {
        const response = await axios.post(
          "/skyheaven-0.1/reservation/save",
          reservationData,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const createdReservation: Reservation = {
          id: response.data.user_id,
          fname: reservationData.firstName,
          lname: reservationData.lastname,
          passport_no: reservationData.passport_no,
          room_no: reservationData.room_no,
          arival_time: moment.utc(reservationData.arrivalTime).toDate(),
          depature_time: moment.utc(reservationData.departureTime).toDate(),
          number_of_adults: reservationData.number_of_adults,
          number_of_children: reservationData.number_of_children,
          advance: reservationData.advance,
          isReservation: true,
          user_id: parseInt(user_id),
        };

        setReservations([...reservations, createdReservation]);
        Swal.fire({
          icon: "success",
          title: "Success",
          text: "Reservation has been created successfully",
          confirmButtonColor: "#4CAF50",
        });
        fetchReservations(); // Refresh the reservations after creating a new one
      } catch (error) {
        console.error("Error creating reservation:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to create reservation",
          confirmButtonColor: "#D32F2F",
        });
      }
      handleCloseModal();
      fetchNotifications();
    }
  };

  const eventStyleGetter = (event: any) => {
    const isReservation = event.reservationDetails.isReservation;
    const style = {
      backgroundColor: isReservation ? "#4CAF50" : "#7C3AED",
      color: "#D1D5DB",
      borderRadius: "4px",
      padding: "5px",
    };
    return { style };
  };

  return (
    <>
      <Navbar user_id={user_id ? parseInt(user_id) : 0} />

      <div className="p-6 mt-36">
        <div style={{ height: "600px" }}>
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            eventPropGetter={eventStyleGetter}
            onSelectEvent={handleSelectEvent}
            selectable
            onSelectSlot={handleSelectSlot}
            defaultView="month"
            messages={{
              previous: "Previous",
              next: "Next",
              today: "Today",
              month: "Month",
              week: "Week",
              day: "Day",
            }}
          />
        </div>

        {selectedReservation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-slate-950/50"></div>
            <div className="relative w-full max-w-lg p-6 mx-3 bg-white rounded-lg shadow-lg ">
              {/* dark:bg-slate-900 */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-pink-600 ">
                  {selectedReservation.isReservation
                    ? "Pre-Reservation"
                    : "Reservation"}{" "}
                  Details
                </h2>
                <button
                  className="text-xl text-slate-700 hover:text-red-700 d"
                  onClick={handleCloseModal}
                >
                  &times;
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <p className="text-slate-700 dark:text-slate-600">
                  <strong>First Name:</strong> {selectedReservation.fname}
                </p>
                <p className="text-slate-700 dark:text-slate-600">
                  <strong>Last Name:</strong> {selectedReservation.lname}
                </p>
                <p className="text-slate-700 dark:text-slate-600">
                  <strong>Passport No:</strong>{" "}
                  {selectedReservation.passport_no}
                </p>
                <p className="text-slate-700 dark:text-slate-600">
                  <strong>Room No:</strong> {selectedReservation.room_no}
                </p>
                <p className="col-span-2 text-slate-700 dark:text-slate-600">
                  <strong>Arrival Time:</strong>{" "}
                  {selectedReservation.arival_time.toLocaleString()}
                </p>
                <p className="col-span-2 text-slate-700 dark:text-slate-600">
                  <strong>Departure Time:</strong>{" "}
                  {selectedReservation.depature_time.toLocaleString()}
                </p>
                <p className="text-slate-700 dark:text-slate-600">
                  <strong>Number of Adults:</strong>{" "}
                  {selectedReservation.number_of_adults}
                </p>
                <p className="text-slate-700 dark:text-slate-600">
                  <strong>Number of Children:</strong>{" "}
                  {selectedReservation.number_of_children}
                </p>{" "}
                {selectedReservation.isReservation && (
                  <p className="text-slate-600">
                    <strong>Advance Amount:</strong> Rs.
                    {selectedReservation.advance.toFixed(2)}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {isCreatingReservation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-slate-950/50"></div>
            <div className="relative w-full max-w-lg p-6 mx-3 bg-white rounded-lg shadow-lg ">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-center text-slate-950 dark:text-pink-600">
                  Organize Pre Reservation
                </h2>
                <button
                  className="text-3xl text-slate-500 hover:text-red-700"
                  onClick={handleCloseModal}
                >
                  &times;
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    className="block text-slate-700 dark:text-slate-900"
                    htmlFor="arrivalTime"
                  >
                    Arrival Time
                  </label>
                  <input
                    id="arrivalTime"
                    type="datetime-local"
                    value={
                      newReservation?.arival_time
                        ? moment(newReservation.arival_time).format(
                            "YYYY-MM-DDTHH:mm"
                          )
                        : ""
                    }
                    onChange={(e) =>
                      handleNewReservationChange("arival_time", e.target.value)
                    }
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label
                    className="block text-slate-700 dark:text-slate-900"
                    htmlFor="departureTime"
                  >
                    Departure Time
                  </label>
                  <input
                    id="departureTime"
                    type="datetime-local"
                    value={
                      newReservation?.depature_time
                        ? moment(newReservation.depature_time).format(
                            "YYYY-MM-DDTHH:mm"
                          )
                        : ""
                    }
                    onChange={(e) =>
                      handleNewReservationChange(
                        "depature_time",
                        e.target.value
                      )
                    }
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label
                    className="block text-slate-700 dark:text-slate-900"
                    htmlFor="firstName"
                  >
                    First Name
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    placeholder="Enter First Name"
                    className="p-2 border rounded"
                    onChange={(e) =>
                      handleNewReservationChange("fname", e.target.value)
                    }
                  />
                </div>
                <div>
                  <label
                    className="block text-slate-700 dark:text-slate-900"
                    htmlFor="lastName"
                  >
                    Last Name
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    placeholder="Enter Last Name"
                    className="p-2 border rounded"
                    onChange={(e) =>
                      handleNewReservationChange("lname", e.target.value)
                    }
                  />
                </div>
                <div>
                  <label
                    className="block text-slate-700 dark:text-slate-900"
                    htmlFor="passportNo"
                  >
                    Passport No
                  </label>
                  <input
                    id="passportNo"
                    type="text"
                    placeholder="Enter Passport No"
                    className="p-2 border rounded"
                    onChange={(e) =>
                      handleNewReservationChange("passport_no", e.target.value)
                    }
                  />
                </div>
                <div>
                  <label
                    className="block text-slate-700 dark:text-slate-900"
                    htmlFor="roomNo"
                  >
                    Room No
                  </label>
                  <input
                    id="roomNo"
                    type="text"
                    placeholder="Enter Room No"
                    className="p-2 border rounded"
                    onChange={(e) =>
                      handleNewReservationChange("room_no", e.target.value)
                    }
                  />
                </div>
                <div>
                  <label
                    className="block text-slate-700 dark:text-slate-900"
                    htmlFor="numberOfAdults"
                  >
                    Number of Adults
                  </label>
                  <input
                    id="numberOfAdults"
                    type="number"
                    placeholder="Enter Number of Adults"
                    className="p-2 border rounded"
                    onChange={(e) =>
                      handleNewReservationChange(
                        "number_of_adults",
                        parseInt(e.target.value)
                      )
                    }
                    defaultValue={1} // Default value
                  />
                </div>
                <div>
                  <label
                    className="block text-slate-700 dark:text-slate-900"
                    htmlFor="numberOfChildren"
                  >
                    Number of Children
                  </label>
                  <input
                    id="numberOfChildren"
                    type="number"
                    placeholder="Enter Number of Children"
                    className="p-2 border rounded"
                    onChange={(e) =>
                      handleNewReservationChange(
                        "number_of_children",
                        parseInt(e.target.value)
                      )
                    }
                    defaultValue={0} // Default value
                  />
                </div>
                <div>
                  <label
                    className="block text-slate-700 dark:text-slate-900"
                    htmlFor="advancePayment"
                  >
                    Advance Payment
                  </label>
                  <input
                    id="advancePayment"
                    type="number"
                    placeholder="Enter Advance Payment"
                    className="p-2 border rounded"
                    onChange={(e) =>
                      handleNewReservationChange(
                        "advance",
                        parseFloat(e.target.value)
                      )
                    }
                    defaultValue={0} // Default value
                  />
                </div>
                <button
                  className="p-2 mt-4 text-white bg-green-700 rounded hover:bg-green-600"
                  onClick={handleCreateReservation}
                >
                  Create Reservation
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
};

export default ReservationCalendar;
