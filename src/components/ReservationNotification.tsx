// import React, { useState, useEffect } from "react";
// import { Bell } from "lucide-react";

// interface Reservation {
//   id: number;
//   arrivalTime: string | null;
//   departureTime: string | null;
//   lastname: string | null;
//   firstName: string;
//   room_no: string;
//   passport_no: string;
// }

// interface UserData {
//   reservationList: Reservation[];
// }

// const ReservationNotification: React.FC<{ user_id: number }> = ({
//   user_id,
// }) => {
//   const [notifications, setNotifications] = useState<Reservation[]>([]);
//   const [isOpen, setIsOpen] = useState(false);

//   useEffect(() => {
//     const fetchReservations = async () => {
//       try {
//         const response = await fetch(
//           `http://67.205.171.110:8080/skyheaven-0.1/user/data/${user_id}`
//         );
//         const data: UserData = await response.json();
//         const upcomingReservations = processReservations(data.reservationList);
//         setNotifications(upcomingReservations);
//       } catch (error) {
//         console.error("Error fetching reservations:", error);
//       }
//     };

//     fetchReservations();
//     // Check for new notifications every 5 minutes
//     const interval = setInterval(fetchReservations, 300000);

//     return () => clearInterval(interval);
//   }, [user_id]);

//   const processReservations = (reservations: Reservation[]): Reservation[] => {
//     const now = new Date();
//     const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

//     return reservations.filter((reservation) => {
//       if (!reservation.arrivalTime) return false;
//       const arrivalDate = new Date(reservation.arrivalTime);
//       return arrivalDate > now && arrivalDate <= next24Hours;
//     });
//   };

//   const formatArrivalTime = (arrivalTime: string) => {
//     const date = new Date(arrivalTime);
//     return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
//   };

//   const getArrivalStatus = (arrivalTime: string) => {
//     const now = new Date();
//     const arrivalDate = new Date(arrivalTime);
//     const hoursUntilArrival =
//       (arrivalDate.getTime() - now.getTime()) / (1000 * 60 * 60);

//     if (hoursUntilArrival <= 1) return "Arriving soon!";
//     if (hoursUntilArrival <= 3) return "Arriving in a few hours";
//     return "Arriving tomorrow";
//   };

//   const toggleNotifications = () => setIsOpen(!isOpen);

//   return (
//     <div className="relative">
//       <button
//         onClick={toggleNotifications}
//         className="p-2 text-gray-900 hover:text-gray-800 focus:outline-none"
//       >
//         <Bell className="w-6 h-6" />
//         {notifications.length > 0 && (
//           <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
//             {notifications.length}
//           </span>
//         )}
//       </button>

//       {isOpen && (
//         <div className="absolute right-0 z-20 mt-2 overflow-hidden bg-white border border-gray-200 rounded-md shadow-lg w-80">
//           <div className="py-2">
//             <div className="px-4 py-2 font-semibold text-gray-800 bg-gray-100">
//               Upcoming Arrivals
//             </div>
//             {notifications.length > 0 ? (
//               notifications.map((reservation) => (
//                 <div
//                   key={reservation.id}
//                   className="px-4 py-3 border-b last:border-b-0 hover:bg-gray-50"
//                 >
//                   <div className="flex items-center justify-between">
//                     <p className="text-sm font-medium text-gray-800">
//                       {reservation.firstName} {reservation.lastname}
//                     </p>
//                     <span className="text-xs font-medium text-green-600">
//                       {getArrivalStatus(reservation.arrivalTime!)}
//                     </span>
//                   </div>
//                   <p className="mt-1 text-xs text-gray-600">
//                     Room {reservation.room_no} at{" "}
//                     {formatArrivalTime(reservation.arrivalTime!)}
//                   </p>
//                   <p className="mt-1 text-xs text-gray-500">
//                     Ready for arrival!
//                   </p>
//                 </div>
//               ))
//             ) : (
//               <p className="px-4 py-2 text-sm text-gray-600">
//                 No upcoming arrivals
//               </p>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default ReservationNotification;
