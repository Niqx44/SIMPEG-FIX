"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/Modal";
import { StatusDropdown } from "@/components/Forms/StatusDropdown";
import { statusService, StatusPegawai } from "@/services/statusService";

export type UbahStatusModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  pegawaiId: number;
  pegawaiNama: string;
  currentStatus: string;
};

export type StatusChangeRequest = {
  id_status: number;
  tanggal_mulai: string;
  tanggal_selesai?: string;
  keterangan?: string;
};

export function UbahStatusModal({
  isOpen,
  onClose,
  onConfirm,
  pegawaiId,
  pegawaiNama,
  currentStatus
}: UbahStatusModalProps) {
  const [formData, setFormData] = useState<StatusChangeRequest>({
    id_status: 0,
    tanggal_mulai: new Date().toISOString().split('T')[0],
    tanggal_selesai: '',
    keterangan: ''
  });
  const [selectedStatus, setSelectedStatus] = useState<StatusPegawai | null>(null);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFormData({
        id_status: 0,
        tanggal_mulai: new Date().toISOString().split('T')[0],
        tanggal_selesai: '',
        keterangan: ''
      });
      setSelectedStatus(null);
    }
  }, [isOpen]);

  const handleStatusChange = (statusId: number, status: StatusPegawai) => {
    console.log("=== STATUS CHANGE VALIDATION ===");
    console.log("Current status (from prop):", currentStatus);
    console.log("Selected status nama:", status.nama_status);
    console.log("Comparison result:", currentStatus?.toLowerCase()?.trim() === status.nama_status?.toLowerCase()?.trim());
    
    // Check if trying to change to the same status (case-insensitive comparison)
    const currentStatusNormalized = currentStatus?.toLowerCase()?.trim();
    const newStatusNormalized = status.nama_status?.toLowerCase()?.trim();
    
    if (currentStatusNormalized === newStatusNormalized) {
      setWarningMessage(`Pegawai sudah memiliki status "${status.nama_status}". Silakan pilih status yang berbeda.`);
      setShowWarningModal(true);
      return;
    }
    
    setFormData((prev: StatusChangeRequest) => ({ ...prev, id_status: statusId }));
    setSelectedStatus(status);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.id_status) {
      setWarningMessage('Silakan pilih status baru');
      setShowWarningModal(true);
      return;
    }

    onConfirm(formData);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Ubah Status Pegawai"
    >
      <form onSubmit={handleConfirm} className="space-y-4">
        {/* Pegawai Info */}
        <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <p className="text-sm font-medium text-gray-900 dark:text-white">{pegawaiNama}</p>
        </div>

        {/* Current Status */}
        <div>
          <label className="mb-2 block text-sm font-medium text-dark dark:text-white">
            Status Saat Ini
          </label>
          <div className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg">
            <span className="text-gray-700 dark:text-gray-300">{currentStatus || 'Tidak diketahui'}</span>
          </div>
        </div>

        {/* New Status */}
        <div>
          <label className="mb-2 block text-sm font-medium text-dark dark:text-white">
            Status Baru <span className="text-red-500">*</span>
          </label>
          <StatusDropdown
            value={formData.id_status}
            onChange={handleStatusChange}
            placeholder="Pilih status baru"
          />
        </div>

        {/* Start Date */}
        <div>
          <label className="mb-2 block text-sm font-medium text-dark dark:text-white">
            Tanggal Mulai <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={formData.tanggal_mulai}
            onChange={(e) => setFormData((prev: StatusChangeRequest) => ({ ...prev, tanggal_mulai: e.target.value }))}
            className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white"
            required
          />
        </div>

        {/* End Date (Optional) */}
        <div>
          <label className="mb-2 block text-sm font-medium text-dark dark:text-white">
            Tanggal Selesai <span className="text-gray-400 dark:text-gray-500">(Opsional)</span>
          </label>
          <input
            type="date"
            value={formData.tanggal_selesai}
            onChange={(e) => setFormData((prev: StatusChangeRequest) => ({ ...prev, tanggal_selesai: e.target.value }))}
            min={formData.tanggal_mulai}
            className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="mb-2 block text-sm font-medium text-dark dark:text-white">
            Keterangan <span className="text-gray-400 dark:text-gray-500">(Opsional)</span>
          </label>
          <textarea
            value={formData.keterangan}
            onChange={(e) => setFormData((prev: StatusChangeRequest) => ({ ...prev, keterangan: e.target.value }))}
            rows={3}
            placeholder="Tambahkan keterangan perubahan status..."
            className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
          />
        </div>

        {/* Status Preview */}
        {selectedStatus && (
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <div className="flex items-center gap-2">
              <div className={`
                w-2 h-2 rounded-full
                ${selectedStatus.kategori === 'AKTIF' ? 'bg-green-500' : 'bg-red-500'}
              `} />
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  Status akan berubah menjadi: <span className="font-bold">{selectedStatus.nama_status}</span>
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">{selectedStatus.deskripsi}</p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stroke px-4 py-2.5 font-medium text-dark transition hover:bg-gray-100 dark:border-dark-3 dark:text-white dark:hover:bg-gray-700"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={!formData.id_status}
            className="rounded-lg bg-primary px-4 py-2.5 font-medium text-white transition hover:bg-opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Ubah Status
          </button>
        </div>
      </form>
      
      {/* Warning Modal */}
      <Modal
        isOpen={showWarningModal}
        onClose={() => setShowWarningModal(false)}
        title="Peringatan"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex-shrink-0">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-yellow-800">
                {warningMessage}
              </p>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setShowWarningModal(false)}
              className="rounded-lg bg-yellow-600 px-4 py-2.5 font-medium text-white transition hover:bg-yellow-700"
            >
              Mengerti
            </button>
          </div>
        </div>
      </Modal>
    </Modal>
  );
}