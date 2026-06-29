"use client";

import {
  Dropdown,
  DropdownContent,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { BellIcon } from "./icons";
import { notifikasiService, Notifikasi } from "@/services/notifikasiService";

export function Notification() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notifikasi[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const { getNotificationsPath, isAuthenticated } = useAuth();

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!isAuthenticated) {
      setError("Please login to view notifications");
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      const response = await notifikasiService.getUserNotifications("unread");
      // Check if response and notifications exist before slicing
      if (response && response.notifications) {
        setNotifications(response.notifications.slice(0, 5)); // Show only 5 latest
      } else {
        setNotifications([]);
      }
      setUnreadCount(response?.statistics?.unread || 0);
    } catch (error: any) {
      console.error("Failed to fetch notifications:", error);
      if (error.response?.status === 401) {
        setError("Session expired. Please login again.");
      } else if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
        setError("Network connection failed. Please check your connection.");
      } else {
        setError("Failed to load notifications.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [isAuthenticated]);

  const handleNotificationClick = async (notification: Notifikasi) => {
    if (!notification.is_read) {
      try {
        await notifikasiService.markUserNotificationAsRead(notification.id_notif);
        // Update local state
        setNotifications(prev => 
          prev.map(notif => 
            notif.id_notif === notification.id_notif 
              ? { ...notif, is_read: true } 
              : notif
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch (error) {
        console.error("Failed to mark as read:", error);
      }
    }
    setIsOpen(false);
    // Redirect to notifications page
    window.location.href = getNotificationsPath();
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notifikasiService.markAllUserNotificationsAsRead();
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, is_read: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  const getNotificationIcon = (jenisNotif: string) => {
    switch (jenisNotif.toLowerCase()) {
      case 'pengumuman':
        return '📢';
      case 'cuti':
        return '🏖️';
      case 'kinerja':
        return '📊';
      case 'keuangan':
        return '💰';
      case 'riwayat':
        return '📋';
      case 'kgb':
        return '📈';
      case 'pendidikan':
        return '🎓';
      case 'jabatan':
        return '💼';
      default:
        return '📬';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return date.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else if (diffDays === 1) {
      return 'Kemarin';
    } else if (diffDays < 7) {
      return `${diffDays} hari lalu`;
    } else {
      return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short'
      });
    }
  };

  return (
    <Dropdown
      isOpen={isOpen}
      setIsOpen={(open) => {
        setIsOpen(open);
        if (open) {
          fetchNotifications(); // Refresh when opening
        }
      }}
    >
      <DropdownTrigger
        className="grid size-12 place-items-center rounded-full border bg-gray-2 text-dark outline-none hover:text-primary focus-visible:border-primary focus-visible:text-primary dark:border-dark-4 dark:bg-dark-3 dark:text-white dark:focus-visible:border-primary"
        aria-label="View Notifications"
      >
        <span className="relative">
          <BellIcon />

          {unreadCount > 0 && (
            <span
              className={cn(
                "absolute right-0 top-0 z-1 flex size-5 items-center justify-center rounded-full bg-red-light text-xs font-medium text-white ring-2 ring-gray-2 dark:ring-dark-3",
              )}
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </span>
      </DropdownTrigger>

      <DropdownContent
        align={isMobile ? "end" : "center"}
        className="border border-stroke bg-white px-3.5 py-3 shadow-md dark:border-dark-3 dark:bg-gray-dark min-[350px]:min-w-[20rem]"
      >
        <div className="mb-1 flex items-center justify-between px-2 py-1.5">
          <span className="text-lg font-medium text-dark dark:text-white">
            Notifications
          </span>
          {unreadCount > 0 && (
            <span className="rounded-md bg-primary px-[9px] py-0.5 text-xs font-medium text-white">
              {unreadCount} new
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-4">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
          </div>
        ) : error ? (
          <div className="px-2 py-4 text-center">
            <p className="text-sm text-red-500 dark:text-red-400 mb-2">{error}</p>
            <button
              onClick={fetchNotifications}
              className="text-xs text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <ul className="mb-3 max-h-[23rem] space-y-1.5 overflow-y-auto">
              {notifications.length === 0 ? (
                <li className="px-2 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                  Tidak ada notifikasi baru
                </li>
              ) : (
                notifications.map((notification) => (
                  <li 
                    key={notification.id_notif} 
                    role="menuitem"
                    onClick={() => handleNotificationClick(notification)}
                    className="cursor-pointer"
                    title="Klik untuk melihat detail notifikasi"
                  >
                    <div className="flex items-center gap-4 rounded-lg px-2 py-1.5 outline-none hover:bg-gray-2 focus-visible:bg-gray-2 dark:hover:bg-dark-3 dark:focus-visible:bg-dark-3">
                      <div className="text-2xl flex-shrink-0">
                        {getNotificationIcon(notification.jenis_notif)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <strong className="block text-sm font-medium text-dark dark:text-white truncate">
                            {notification.judul}
                          </strong>
                          {!notification.is_read && (
                            <span className="h-2 w-2 rounded-full bg-blue-500 flex-shrink-0 mt-1"></span>
                          )}
                        </div>

                        <span className="line-clamp-2 text-sm font-medium text-dark-5 dark:text-dark-6">
                          {notification.deskripsi}
                        </span>
                        
                        <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 block">
                          {formatDate(notification.c_date)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))
              )}
            </ul>

            <div className="flex items-center justify-between gap-2">
              <Link
                href={getNotificationsPath()}
                onClick={() => setIsOpen(false)}
                className="flex-1 rounded-lg border border-primary p-2 text-center text-sm font-medium tracking-wide text-primary outline-none transition-colors hover:bg-blue-light-5 focus:bg-blue-light-5 focus:text-primary focus-visible:border-primary dark:border-dark-3 dark:text-dark-6 dark:hover:border-dark-5 dark:hover:bg-dark-3 dark:hover:text-dark-7 dark:focus-visible:border-dark-5 dark:focus-visible:bg-dark-3 dark:focus-visible:text-dark-7"
              >
                See all notifications
              </Link>
              
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
                >
                  Mark all read
                </button>
              )}
            </div>
          </>
        )}
      </DropdownContent>
    </Dropdown>
  );
}
