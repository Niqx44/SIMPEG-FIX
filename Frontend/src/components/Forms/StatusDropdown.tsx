"use client";

import { useState, useEffect, useRef } from "react";
import { ArrowDownIcon } from "@/assets/icons";
import { StatusPegawai } from "@/services/statusService";

interface StatusDropdownProps {
  value?: number;
  onChange: (statusId: number, status: StatusPegawai) => void;
  placeholder?: string;
  className?: string;
  filterKategori?: 'AKTIF' | 'TIDAK_AKTIF';
  disabled?: boolean;
}

export function StatusDropdown({
  value,
  onChange,
  placeholder = 'Pilih Status',
  className = '',
  filterKategori,
  disabled = false
}: StatusDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [statusOptions, setStatusOptions] = useState<StatusPegawai[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<StatusPegawai | null>(null);
  const [loading, setLoading] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });

  useEffect(() => {
    loadStatusOptions();
  }, [filterKategori]);

  useEffect(() => {
    if (value && statusOptions && statusOptions.length > 0) {
      const status = statusOptions.find(opt => opt.id_status === value);
      setSelectedStatus(status || null);
    }
  }, [value, statusOptions]);

  const loadStatusOptions = async () => {
    try {
      setLoading(true);
      console.log('Loading status options...');
      console.log('Filter kategori:', filterKategori);
      
      // Import statusService dynamically to avoid circular dependencies
      const { statusService } = await import("@/services/statusService");
      
      // Use real API instead of mock data
      const response = filterKategori 
        ? await statusService.getAllStatus(filterKategori)
        : await statusService.getAllStatus();
      
      console.log('Full API response:', response);
      console.log('Response data:', response.data);
      console.log('Status list:', response.data?.status_list);
      console.log('Status list length:', response.data?.status_list?.length);
      
      setStatusOptions(response.data?.status_list || []);
    } catch (error: any) {
      console.error('Failed to load status options:', error);
      console.error('Error details:', error?.message || 'Unknown error');
      console.error('Error stack:', error?.stack || 'No stack available');
      
      // Fallback to mock data if API fails
      const mockResponse = {
        status_list: [
          { id_status: 1, nama_status: 'Aktif', kategori: 'AKTIF' as const, deskripsi: 'Status normal pegawai', created_at: '', updated_at: '' },
          { id_status: 2, nama_status: 'Beralih ke Dosen', kategori: 'AKTIF' as const, deskripsi: 'Pegawai beralih status menjadi dosen', created_at: '', updated_at: '' },
          { id_status: 3, nama_status: 'Beralih ke PNS', kategori: 'AKTIF' as const, deskripsi: 'Pegawai beralih status menjadi PNS', created_at: '', updated_at: '' },
          { id_status: 4, nama_status: 'Pensiun', kategori: 'TIDAK_AKTIF' as const, deskripsi: 'Pegawai sudah pensiun', created_at: '', updated_at: '' },
          { id_status: 5, nama_status: 'Meninggal', kategori: 'TIDAK_AKTIF' as const, deskripsi: 'Pegawai meninggal dunia', created_at: '', updated_at: '' },
          { id_status: 6, nama_status: 'Diberhentikan', kategori: 'TIDAK_AKTIF' as const, deskripsi: 'Pegawai diberhentikan', created_at: '', updated_at: '' },
          { id_status: 7, nama_status: 'Pindah', kategori: 'TIDAK_AKTIF' as const, deskripsi: 'Pegawai pindah ke instansi lain', created_at: '', updated_at: '' },
        ],
        total: 7
      };
      setStatusOptions(mockResponse.status_list);
      console.log('Fallback to mock data:', mockResponse.status_list);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (status: StatusPegawai) => {
    setSelectedStatus(status);
    onChange(status.id_status, status);
    setIsOpen(false);
  };

  // Update dropdown position when opening
  const updateDropdownPosition = () => {
    if (dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const dropdownHeight = 240; // Approximate max height for 7 items
      
      let top = rect.bottom + window.scrollY;
      const left = rect.left + window.scrollX;
      const width = rect.width;
      
      // Check if dropdown would go below viewport
      if (top + dropdownHeight > viewportHeight + window.scrollY) {
        // Position above the button instead
        top = rect.top + window.scrollY - dropdownHeight;
      }
      
      setDropdownPosition({ top, left, width });
    }
  };

  useEffect(() => {
    if (isOpen) {
      updateDropdownPosition();
    }
  }, [isOpen]);

  const getStatusColor = (kategori: string) => {
    switch (kategori) {
      case 'AKTIF':
        return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
      case 'TIDAK_AKTIF':
        return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      default:
        return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600';
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div ref={dropdownRef}>
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`
            w-full px-4 py-2.5 text-left border rounded-lg
            flex items-center justify-between
            transition-colors duration-200
            ${disabled 
              ? 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed' 
              : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
            }
          `}
        >
          <span className={selectedStatus ? getStatusColor(selectedStatus.kategori) : 'text-gray-500 dark:text-gray-400'}>
            {selectedStatus ? selectedStatus.nama_status : placeholder}
          </span>
          <ArrowDownIcon 
            className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''} ${
              disabled ? 'text-gray-400 dark:text-gray-500' : 'text-gray-600 dark:text-gray-400'
            }`} />
        </button>
      </div>

      {isOpen && !disabled && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-50" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div 
            className="fixed z-[60] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg overflow-y-auto"
            style={{
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
              width: `${dropdownPosition.width}px`,
              maxHeight: '240px'
            }}
          >
            {loading ? (
              <div className="px-4 py-3 text-gray-500 dark:text-gray-400 text-sm">
                Memuat status...
              </div>
            ) : (!statusOptions || statusOptions.length === 0) ? (
              <div className="px-4 py-3 text-gray-500 dark:text-gray-400 text-sm">
                Tidak ada status tersedia
              </div>
            ) : (
              <div className="py-1">
                {statusOptions.map((status) => (
                  <button
                    key={status.id_status}
                    type="button"
                    onClick={() => handleSelect(status)}
                    className={`
                      w-full px-4 py-2.5 text-left text-sm
                      flex items-center justify-between
                      hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150
                      border-b border-gray-100 dark:border-gray-700 last:border-b-0
                      ${selectedStatus?.id_status === status.id_status ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : ''}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`
                        w-2 h-2 rounded-full
                        ${status.kategori === 'AKTIF' ? 'bg-green-500' : 'bg-red-500'}
                      `} />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{status.nama_status}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{status.deskripsi}</div>
                      </div>
                    </div>
                    <div className={`
                      px-2 py-1 text-xs rounded-full font-medium
                      ${status.kategori === 'AKTIF' 
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
                        : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                      }
                    `}>
                      {status.kategori.replace('_', ' ')}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
