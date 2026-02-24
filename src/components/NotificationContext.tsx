import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import moment from "moment";

interface Notification {
  message: string;
  arrivalTime: string | Date;
  type: "registration" | "reservation";
  room_no: number;
  id: number; // Added id field
  notification: number; // Added notification status field
}

interface NotificationContextType {
  notifications: Notification[];
  fetchNotifications: () => Promise<void>;
  markAsViewed: (rsv_id: number) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const token = localStorage.getItem("token");
  const user_id = localStorage.getItem("user_id");

  const markAsViewed = async (rsv_id: number) => {
    if (!token) return;

    try {
      const response = await axios.put(
        `/skyheaven-0.1/reservation/update/${rsv_id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 200) {
        // Remove the viewed notification from the local state
        setNotifications((prevNotifications) =>
          prevNotifications.filter((notif) => notif.id !== rsv_id)
        );
      }
    } catch (error) {
      console.error("Error marking notification as viewed:", error);
    }
  };

  const fetchNotifications = async () => {
    if (!token || !user_id) return;
    try {
      const response = await axios.get(
        `/skyheaven-0.1/user/data/${user_id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = response.data;
      const now = moment();
      const notificationsList: Notification[] = [];

      if (Array.isArray(data.reservationList)) {
        data.reservationList.forEach((item: any) => {
          if (item.arrivalTime && item.notification === 1) {
            // Only show notifications with status 1
            const arrivalMoment = moment.utc(item.arrivalTime).local();
            const hoursUntilArrival = arrivalMoment.diff(now, "hours");
            if (hoursUntilArrival <= 24 && hoursUntilArrival > 0) {
              notificationsList.push({
                message: `${item.firstName} ${
                  item.lastname || ""
                } (Reservation ID: ${item.id})`,
                arrivalTime: arrivalMoment.format("YYYY-MM-DD HH:mm"),
                room_no: item.room_no,
                type: "reservation",
                id: item.id,
                notification: item.notification,
              });
            }
          }
        });
        notificationsList.sort(
          (a, b) =>
            moment(b.arrivalTime).valueOf() - moment(a.arrivalTime).valueOf()
        );
      } else {
        console.warn("reservationList is not an array:", data.reservationList);
      }
      setNotifications(notificationsList);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const intervalId = setInterval(fetchNotifications, 3600000); // Check every hour
    return () => clearInterval(intervalId);
  }, []);

  return (
    <NotificationContext.Provider
      value={{ notifications, fetchNotifications, markAsViewed }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider"
    );
  }
  return context;
};
