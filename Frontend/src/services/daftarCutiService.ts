import axios from 'axios';
import { apiClient } from './apiClient';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface ApiResponse<T> {
  error: boolean;
  message: string;
  data: T;
}

// Interface untuk Daftar Cuti (sama dengan CutiWithPegawai)
export interface DaftarCuti {
  id_cuti: number;
  id_pegawai: number;
  nip: string;
  nama: string;
  id_jenis_cuti: number;
  alasan_cuti: string;
  mulai_tgl: string;
  sampai_tgl: string;
  file_dokumen: string;
  lama_cuti: string;
  c_date: string;
  u_date: string;
}

export interface GetAllDaftarCutiResponse {
  data: DaftarCuti[];
}

// API Service untuk Daftar Cuti (hanya read-only)
class DaftarCutiService {
  // Get all daftar cuti records
  async getAllDaftarCuti(): Promise<DaftarCuti[] | null> {
    try {
      const response = await apiClient.get('/input-cuti');
      return response.data.data.data.data;
    } catch (error) {
      console.error('Error fetching daftar cuti records:', error);
      return null;
    }
  }

  // Get file URL for viewing
  getFileUrl(filename: string): string {
    if (!filename) return '';
    if (filename.startsWith('http')) return filename;
    
    // Use MinIO endpoint
    const minioEndpoint = process.env.NEXT_PUBLIC_MINIO_ENDPOINT || 'http://localhost:9000';
    const bucketName = process.env.NEXT_PUBLIC_MINIO_BUCKET_NAME || 'simpeg-files';
    return `${minioEndpoint}/${bucketName}/${filename}`;
  }

  // Export functions for CSV, Excel, and Print
  exportToCSV(data: DaftarCuti[] | null): void {
    if (!data || data.length === 0) {
      alert('Tidak ada data untuk diekspor');
      return;
    }

    const headers = ['NIP', 'Nama', 'Jenis Cuti', 'Alasan', 'Tanggal Mulai', 'Tanggal Selesai'];
    const csvContent = [
      headers.join(','),
      ...data.map(item => [
        `"${item.nip}"`,
        `"${item.nama}"`,
        `"${item.id_jenis_cuti}"`,
        `"${item.alasan_cuti}"`,
        `"${item.mulai_tgl}"`,
        `"${item.sampai_tgl}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `laporan_cuti_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  exportToExcel(data: DaftarCuti[] | null): void {
    if (!data || data.length === 0) {
      alert('Tidak ada data untuk diekspor');
      return;
    }

    // Create HTML table for Excel export
    const headers = ['NIP', 'Nama', 'Jenis Cuti', 'Alasan', 'Tanggal Mulai', 'Tanggal Selesai'];
    const tableContent = [
      '<table>',
      '<thead><tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr></thead>',
      '<tbody>',
      ...data.map(item => 
        '<tr>' + [
          `<td>${item.nip}</td>`,
          `<td>${item.nama}</td>`,
          `<td>${item.id_jenis_cuti}</td>`,
          `<td>${item.alasan_cuti}</td>`,
          `<td>${item.mulai_tgl}</td>`,
          `<td>${item.sampai_tgl}</td>`
        ].join('') + '</tr>'
      ),
      '</tbody>',
      '</table>'
    ].join('');

    const blob = new Blob([tableContent], { type: 'application/vnd.ms-excel' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `laporan_cuti_${new Date().toISOString().split('T')[0]}.xls`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  printData(data: DaftarCuti[] | null): void {
    if (!data || data.length === 0) {
      alert('Tidak ada data untuk dicetak');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Popup blocked. Please allow popups for this website.');
      return;
    }

    const headers = ['NIP', 'Nama', 'Jenis Cuti', 'Alasan', 'Tanggal Mulai', 'Tanggal Selesai'];
    const tableContent = [
      '<!DOCTYPE html>',
      '<html>',
      '<head>',
      '<title>Laporan Data Cuti</title>',
      '<style>',
      'body { font-family: Arial, sans-serif; margin: 20px; }',
      'h1 { text-align: center; }',
      'table { width: 100%; border-collapse: collapse; margin-top: 20px; }',
      'th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }',
      'th { background-color: #f2f2f2; font-weight: bold; }',
      'tr:nth-child(even) { background-color: #f9f9f9; }',
      '@media print { body { margin: 10px; } }',
      '</style>',
      '</head>',
      '<body>',
      '<h1>Laporan Data Cuti</h1>',
      '<p>Sistem Informasi Kepegawaian - Universitas Negeri Makassar</p>',
      '<p>Tanggal Cetak: ' + new Date().toLocaleDateString('id-ID') + '</p>',
      '<table>',
      '<thead><tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr></thead>',
      '<tbody>',
      ...data.map(item => 
        '<tr>' + [
          `<td>${item.nip}</td>`,
          `<td>${item.nama}</td>`,
          `<td>${item.id_jenis_cuti}</td>`,
          `<td>${item.alasan_cuti}</td>`,
          `<td>${item.mulai_tgl}</td>`,
          `<td>${item.sampai_tgl}</td>`
        ].join('') + '</tr>'
      ),
      '</tbody>',
      '</table>',
      '</body>',
      '</html>'
    ].join('');

    printWindow.document.write(tableContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  }
}

export const daftarCutiService = new DaftarCutiService();
