"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { notifikasiService, Notifikasi } from "@/services/notifikasiService";
import { Modal } from "@/components/Modal";

export default function NotificationsPage() {
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [selectedNotification, setSelectedNotification] = useState<Notifikasi | null>(null);
  const [notifications, setNotifications] = useState<Notifikasi[]>([]);
  const [loading, setLoading] = useState(true);
  const [successModal, setSuccessModal] = useState({ isOpen: false, title: "", message: "" });
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    id: number | null;
    itemName: string;
  }>({ isOpen: false, id: null, itemName: "" });

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await notifikasiService.getAllNotifications();
      setNotifications(data);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
      alert("Gagal memuat notifikasi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const filteredNotifications = notifications.filter(notification => {
    if (filter === "all") return true;
    return notification.is_read === (filter === "read");
  });

  const markAsRead = async (id: number) => {
    try {
      await notifikasiService.markAsRead(id);
      // Update local state
      setNotifications(prev => 
        prev.map(notif => 
          notif.id_notif === id ? { ...notif, is_read: true } : notif
        )
      );
      // Silent update - no alert needed for individual notification
    } catch (error) {
      console.error("Failed to mark as read:", error);
      setSuccessModal({
        isOpen: true,
        title: "Error",
        message: "Gagal menandai notifikasi sebagai dibaca"
      });
    }
  };

  const deleteNotification = async (id: number) => {
    try {
      // Note: Anda perlu menambahkan delete service di notifikasiService
      // await notifikasiService.deleteNotification(id);
      // Update local state
      setNotifications(prev => prev.filter(notif => notif.id_notif !== id));
      setSelectedNotification(null);
      setDeleteModal({ isOpen: false, id: null, itemName: "" });
      setSuccessModal({
        isOpen: true,
        title: "Notifikasi Berhasil Dihapus",
        message: "Notifikasi berhasil dihapus."
      });
    } catch (error) {
      console.error("Failed to delete notification:", error);
      setSuccessModal({
        isOpen: true,
        title: "Error",
        message: "Gagal menghapus notifikasi"
      });
    }
  };

  const markAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(n => !n.is_read);
      await Promise.all(
        unreadNotifications.map(notif => notifikasiService.markAsRead(notif.id_notif))
      );
      // Update local state
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, is_read: true }))
      );
      setSuccessModal({
        isOpen: true,
        title: "Berhasil",
        message: "Semua notifikasi ditandai sebagai dibaca"
      });
    } catch (error) {
      console.error("Failed to mark all as read:", error);
      setSuccessModal({
        isOpen: true,
        title: "Error",
        message: "Gagal menandai semua notifikasi sebagai dibaca"
      });
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleNotificationClick = (notification: Notifikasi) => {
    setSelectedNotification(notification);
    if (!notification.is_read) {
      markAsRead(notification.id_notif);
    }
  };

  const handleDelete = (id: number) => {
    const notification = notifications.find(n => n.id_notif === id);
    if (notification) {
      setDeleteModal({ isOpen: true, id, itemName: notification.judul });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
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

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Notifikasi
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sistem Informasi Kepegawaian - Semua Notifikasi
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "all"
              ? "bg-primary text-white"
              : "bg-gray-100 text-dark hover:bg-gray-200 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
          }`}
        >
          Semua ({notifications.length})
        </button>
        <button
          onClick={() => setFilter("unread")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "unread"
              ? "bg-primary text-white"
              : "bg-gray-100 text-dark hover:bg-gray-200 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
          }`}
        >
          Belum Dibaca ({unreadCount})
        </button>
        <button
          onClick={() => setFilter("read")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "read"
              ? "bg-primary text-white"
              : "bg-gray-100 text-dark hover:bg-gray-200 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
          }`}
        >
          Dibaca ({notifications.length - unreadCount})
        </button>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="px-4 py-2 rounded-lg font-medium text-primary border border-primary hover:bg-primary hover:text-white transition-colors"
          >
            Tandai Semua Dibaca
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notifications List */}
        <div className="lg:col-span-2">
          <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
            <div className="p-4 border-b border-stroke dark:border-dark-3">
              <h2 className="text-lg font-semibold text-dark dark:text-white">
                Daftar Notifikasi
              </h2>
            </div>
            
            <div className="max-h-[600px] overflow-y-auto">
              {filteredNotifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  Tidak ada notifikasi
                </div>
              ) : (
                filteredNotifications.map((notification) => (
                  <div
                    key={notification.id_notif}
                    onClick={() => handleNotificationClick(notification)}
                    className={`p-4 border-b border-stroke dark:border-dark-3 cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-dark-2 ${
                      !notification.is_read ? "bg-blue-50 dark:bg-blue-900/20" : ""
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-2xl flex-shrink-0">
                        {getNotificationIcon(notification.jenis_notif)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-medium text-dark dark:text-white">
                            {notification.judul}
                          </h3>
                          {!notification.is_read && (
                            <span className="h-2 w-2 rounded-full bg-blue-500 flex-shrink-0 mt-1"></span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                          {notification.deskripsi}
                        </p>
                        <div className="flex items-center justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
                          <span>{notification.nama || `ID: ${notification.id_pegawai}`}</span>
                          <span>{formatDate(notification.c_date)} • {formatTime(notification.c_date)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Notification Detail */}
        <div className="lg:col-span-1">
          <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card sticky top-24">
            <div className="p-4 border-b border-stroke dark:border-dark-3">
              <h2 className="text-lg font-semibold text-dark dark:text-white">
                Detail Notifikasi
              </h2>
            </div>
            
            {selectedNotification ? (
              <div className="p-4">
                <div className="text-center mb-4">
                  <div className="text-4xl mb-2">
                    {getNotificationIcon(selectedNotification.jenis_notif)}
                  </div>
                  <h3 className="font-medium text-dark dark:text-white">
                    {selectedNotification.judul}
                  </h3>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Pegawai
                    </label>
                    <p className="text-dark dark:text-white">
                      {selectedNotification.nama || `NIP: ${selectedNotification.nip || `ID: ${selectedNotification.id_pegawai}`}`}
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Jenis
                    </label>
                    <p className="text-dark dark:text-white capitalize">
                      {selectedNotification.jenis_notif}
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Waktu
                    </label>
                    <p className="text-dark dark:text-white">
                      {formatDate(selectedNotification.c_date)} • {formatTime(selectedNotification.c_date)}
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Pesan
                    </label>
                    <p className="text-dark dark:text-white leading-relaxed">
                      {selectedNotification.deskripsi}
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Status
                    </label>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                      !selectedNotification.is_read
                        ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                    }`}>
                      {!selectedNotification.is_read ? "Belum Dibaca" : "Dibaca"}
                    </span>
                  </div>
                </div>
                
                <div className="mt-6 pt-4 border-t border-stroke dark:border-dark-3 space-y-2">
                  <button
                    onClick={() => {
                      if (!selectedNotification.is_read) {
                        markAsRead(selectedNotification.id_notif);
                      } else {
                        setSelectedNotification(null);
                      }
                    }}
                    className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-opacity-90"
                  >
                    {!selectedNotification.is_read ? "Tandai Dibaca" : "Tutup Detail"}
                  </button>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDelete(selectedNotification.id_notif)}
                      className="flex-1 rounded-lg border border-red-500 px-3 py-2 text-sm font-medium text-red-500 transition hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      Hapus
                    </button>
                    
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
                      >
                        Mark All Read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                <div className="text-4xl mb-2">📬</div>
                <p>Pilih notifikasi untuk melihat detail</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, itemName: "" })}
        title="Hapus Notifikasi"
      >
        <div className="space-y-4">
          <p className="text-dark-6 dark:text-dark-6">
            Apakah Anda yakin ingin menghapus notifikasi
            <span className="font-semibold text-dark dark:text-white">
              {" "}"{deleteModal.itemName}"?
            </span>
          </p>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setDeleteModal({ isOpen: false, id: null, itemName: "" })}
              className="rounded-lg border border-stroke bg-white px-4 py-2 text-sm font-medium text-dark transition hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
            >
              Batal
            </button>
            <button
              onClick={() => deleteNotification(deleteModal.id!)}
              className="rounded-lg bg-red px-4 py-2 text-sm font-medium text-white transition hover:bg-red/90"
            >
              Hapus
            </button>
          </div>
        </div>
      </Modal>

      {/* Success Modal */}
      {successModal.isOpen && createPortal(
        <div 
          className="fixed inset-0"
          style={{ zIndex: 99999, isolation: "isolate" }}
        >
          <div
            className="absolute inset-0 bg-black bg-opacity-60 backdrop-blur-sm"
            onClick={() => setSuccessModal({ isOpen: false, title: "", message: "" })}
            style={{ pointerEvents: "auto" }}
          />
          
          <div 
            className="absolute inset-0 flex items-center justify-center"
            style={{ pointerEvents: "none" }}
          >
            <div 
              className="bg-white dark:bg-gray-dark rounded-lg shadow-xl max-w-md mx-4 p-6"
              style={{ pointerEvents: "auto" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 20 20">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{successModal.title}</h3>
                </div>
              </div>
              
              <div className="mb-6">
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <p className="text-sm text-green-800 dark:text-green-300">{successModal.message}</p>
                </div>
              </div>
              
              <div className="flex justify-end">
                <button
                  onClick={() => setSuccessModal({ isOpen: false, title: "", message: "" })}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
