"use client";

import { useState } from 'react';
import { 
  SearchIcon, 
  UserIcon, 
  XIcon, 
  PencilSquareIcon, 
  TrashIcon,
  KeyIcon
} from '@/assets/icons';
import { ChangeStatusModal, StatusChangeData } from '@/components/Modals/ChangeStatusModal';
import { StatusPegawai } from '@/services/statusService';

interface Pegawai {
  id_pegawai: number;
  nip: string;
  nama: string;
  email: string;
  no_hp: string;
  is_active: boolean;
  status_pegawai: string;
  status_detail?: StatusPegawai;
  created_at: string;
  updated_at: string;
}

interface PegawaiTableProps {
  data: Pegawai[];
  loading?: boolean;
  onStatusChange?: (id: number, data: StatusChangeData) => void;
  onDetail?: (pegawai: Pegawai) => void;
  onEdit?: (pegawai: Pegawai) => void;
  onDelete?: (pegawai: Pegawai) => void;
  onResetPassword?: (pegawai: Pegawai) => void;
  onSearch?: (query: string) => void;
}

export function PegawaiTable({
  data,
  loading = false,
  onStatusChange,
  onDetail,
  onEdit,
  onDelete,
  onResetPassword,
  onSearch
}: PegawaiTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPegawai, setSelectedPegawai] = useState<Pegawai | null>(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    onSearch?.(value);
  };

  const handleStatusClick = (pegawai: Pegawai) => {
    setSelectedPegawai(pegawai);
    setIsStatusModalOpen(true);
  };

  const handleStatusSubmit = async (data: StatusChangeData) => {
    if (!selectedPegawai || !onStatusChange) return;
    
    try {
      setStatusLoading(true);
      await onStatusChange(selectedPegawai.id_pegawai, data);
      setIsStatusModalOpen(false);
      setSelectedPegawai(null);
    } catch (error) {
      console.error('Failed to change status:', error);
    } finally {
      setStatusLoading(false);
    }
  };

  const getStatusBadge = (pegawai: Pegawai) => {
    const status = pegawai.status_detail;
    if (!status) {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700">
          {pegawai.status_pegawai || 'Tidak diketahui'}
        </span>
      );
    }

    const colorClass = status.kategori === 'AKTIF' 
      ? 'bg-green-100 text-green-700 border-green-200'
      : 'bg-red-100 text-red-700 border-red-200';

    return (
      <span className={`px-2 py-1 text-xs rounded-full border ${colorClass}`}>
        {status.nama_status}
      </span>
    );
  };

  const getActiveBadge = (isActive: boolean) => {
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${
        isActive 
          ? 'bg-green-100 text-green-700' 
          : 'bg-red-100 text-red-700'
      }`}>
        {isActive ? 'Aktif' : 'Tidak Aktif'}
      </span>
    );
  };

  const filteredData = data.filter(pegawai => 
    pegawai.nip.toLowerCase().includes(searchQuery.toLowerCase()) ||
    pegawai.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
    pegawai.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Data Pegawai</h2>
              <p className="text-sm text-gray-500 mt-1">
                Menampilkan {filteredData.length} dari {data.length} pegawai
              </p>
            </div>
            
            {/* Search */}
            <div className="relative w-full sm:w-64">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Cari NIP, Nama, Email..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              {searchQuery && (
                <button
                  onClick={() => handleSearch('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <XIcon className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  NIP
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nama
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Aktif
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      <span className="ml-2">Memuat data...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    {searchQuery ? 'Tidak ada pegawai yang ditemukan' : 'Tidak ada data pegawai'}
                  </td>
                </tr>
              ) : (
                filteredData.map((pegawai) => (
                  <tr key={pegawai.id_pegawai} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {pegawai.nip}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <UserIcon className="h-4 w-4 text-gray-500" />
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">
                            {pegawai.nama}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {pegawai.email || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(pegawai)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getActiveBadge(pegawai.is_active)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-1">
                        {/* Detail */}
                        <button
                          onClick={() => onDetail?.(pegawai)}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Lihat Detail"
                        >
                          <UserIcon className="w-4 h-4" />
                        </button>
                        
                        {/* Change Status */}
                        <button
                          onClick={() => handleStatusClick(pegawai)}
                          className="p-1.5 text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                          title="Ubah Status"
                        >
                          <PencilSquareIcon className="w-4 h-4" />
                        </button>
                        
                        {/* Reset Password */}
                        <button
                          onClick={() => onResetPassword?.(pegawai)}
                          className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Reset Password"
                        >
                          <KeyIcon className="w-4 h-4" />
                        </button>
                        
                        {/* Delete */}
                        <button
                          onClick={() => onDelete?.(pegawai)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Change Status Modal */}
      {selectedPegawai && (
        <ChangeStatusModal
          isOpen={isStatusModalOpen}
          onClose={() => {
            setIsStatusModalOpen(false);
            setSelectedPegawai(null);
          }}
          pegawai={{
            id_pegawai: selectedPegawai.id_pegawai,
            nip: selectedPegawai.nip,
            nama: selectedPegawai.nama,
            status_lama: selectedPegawai.status_pegawai
          }}
          onSubmit={handleStatusSubmit}
          loading={statusLoading}
        />
      )}
    </>
  );
}
