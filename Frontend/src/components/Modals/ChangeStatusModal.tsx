"use client";

import { useState } from 'react';
import { XIcon } from '@/assets/icons';
import { StatusDropdown } from '@/components/Forms/StatusDropdown';
import { StatusPegawai } from '@/services/statusService';

interface ChangeStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  pegawai: {
    id_pegawai: number;
    nip: string;
    nama: string;
    status_lama: string;
  };
  onSubmit: (data: StatusChangeData) => void;
  loading?: boolean;
}

export interface StatusChangeData {
  id_status: number;
  tanggal_mulai: string;
  tanggal_selesai?: string;
  keterangan?: string;
}

export function ChangeStatusModal({
  isOpen,
  onClose,
  pegawai,
  onSubmit,
  loading = false
}: ChangeStatusModalProps) {
  const [formData, setFormData] = useState<StatusChangeData>({
    id_status: 0,
    tanggal_mulai: new Date().toISOString().split('T')[0],
    tanggal_selesai: '',
    keterangan: ''
  });
  const [selectedStatus, setSelectedStatus] = useState<StatusPegawai | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.id_status) {
      alert('Silakan pilih status baru');
      return;
    }

    if (!formData.tanggal_mulai) {
      alert('Silakan pilih tanggal mulai');
      return;
    }

    onSubmit(formData);
  };

  const handleStatusChange = (statusId: number, status: StatusPegawai) => {
    setFormData(prev => ({ ...prev, id_status: statusId }));
    setSelectedStatus(status);
  };

  const resetForm = () => {
    setFormData({
      id_status: 0,
      tanggal_mulai: new Date().toISOString().split('T')[0],
      tanggal_selesai: '',
      keterangan: ''
    });
    setSelectedStatus(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div className="relative z-10 w-full max-w-md mx-4 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Ubah Status Pegawai</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {pegawai.nip} - {pegawai.nama}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Current Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status Saat Ini
            </label>
            <div className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg">
              <span className="text-gray-700 dark:text-gray-300">{pegawai.status_lama || 'Tidak diketahui'}</span>
            </div>
          </div>

          {/* New Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Tanggal Mulai <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={formData.tanggal_mulai}
              onChange={(e) => setFormData(prev => ({ ...prev, tanggal_mulai: e.target.value }))}
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white"
              required
            />
          </div>

          {/* End Date (Optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Tanggal Selesai <span className="text-gray-400 dark:text-gray-500">(Opsional)</span>
            </label>
            <input
              type="date"
              value={formData.tanggal_selesai}
              onChange={(e) => setFormData(prev => ({ ...prev, tanggal_selesai: e.target.value }))}
              min={formData.tanggal_mulai}
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Keterangan <span className="text-gray-400 dark:text-gray-500">(Opsional)</span>
            </label>
            <textarea
              value={formData.keterangan}
              onChange={(e) => setFormData(prev => ({ ...prev, keterangan: e.target.value }))}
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
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600 rounded-lg font-medium transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading || !formData.id_status}
              className="flex-1 px-4 py-2.5 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Menyimpan...' : 'Ubah Status'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
