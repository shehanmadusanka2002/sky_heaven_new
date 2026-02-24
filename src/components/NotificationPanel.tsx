import React, { useState, useEffect, useRef } from 'react';
import moment from 'moment';
import { useNotifications } from './NotificationContext';
import { BsBellFill } from 'react-icons/bs';

export const NotificationPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, markAsViewed } = useNotifications();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleViewNotification = async (notificationId: number) => {
    await markAsViewed(notificationId);
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-700 hover:text-violet-600 hover:scale-110"
      >
        <BsBellFill size={24} className='text-white hover:text-violet-300' />
        {notifications.length > 0 && (
          <span className="absolute inline-flex items-center justify-center w-4 h-4 text-xs font-bold text-white bg-red-500 rounded-full right-1 top-1">
            {notifications.length}
          </span>
        )}
      </button>
      {isOpen && (
         <div className="fixed inset-x-0 z-50 max-w-lg mx-auto bg-white rounded-md shadow-2xl w-72 top-14 md:absolute md:right-0 md:left-auto md:top-auto md:mt-2 md:w-72">
         <div className="sticky top-0 z-10 p-3 bg-white border-b border-gray-200">
           <h3 className="text-lg font-semibold text-cyan-800">Notifications</h3>
         </div>
         
         <div className="overflow-y-auto max-h-[80vh] md:max-h-96">
           {notifications.length > 0 ? (
             notifications.map((notification, index) => (
               <div 
                 key={index} 
                 className="p-4 border-b border-gray-200 hover:bg-gray-50 last:border-b-0"
               >
                 <div className="space-y-2">
                   <p className="text-sm font-medium text-pink-600">
                     Upcoming Arrival
                   </p>
                   <p className="text-sm text-slate-800">
                     {notification.message}
                   </p>
                   <div className="flex flex-wrap items-center justify-between gap-2">
                     <p className="text-xs font-extrabold text-slate-800">
                       Room No: {notification.room_no}
                     </p>
                     <p className="text-xs text-slate-500">
                       {moment(notification.arrivalTime).format('MMMM Do YYYY, h:mm a')}
                     </p>
                   </div>
                   <button
                     onClick={() => handleViewNotification(notification.id)}
                     className="px-4 py-2 text-sm transition-colors border  md:w-auto rounded-xl text-violet-600 hover:text-white border-violet-600 hover:bg-violet-700"
                   >
                     Mark as Viewed
                   </button>
                 </div>
               </div>
             ))
           ) : (
             <div className="p-4 text-sm text-center text-slate-500">
               No notifications
             </div>
           )}
         </div>
       </div>
      )}
    </div>
  );
};