"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { Modal } from "@/components/Modal";
import { FormProfile } from "./_components/form-profile";
import { UbahStatusModal, StatusChangeRequest } from "../_components/ubah-status-modal";
import { pegawaiService } from "@/services/pegawaiService";
import { statusService, StatusPegawai } from "@/services/statusService";
import { apiClient } from "@/services/apiClient";
import { riwayatGolonganService, RiwayatGolongan } from "@/services/riwayatGolonganService";
import { riwayatJabatanService, RiwayatJabatan } from "@/services/riwayatJabatanService";
import { riwayatPendidikanService, RiwayatPendidikan } from "@/services/riwayatPendidikanService";
import { riwayatDiklatService, RiwayatDiklat } from "@/services/riwayatDiklatService";
import { riwayatRisetService, RiwayatRiset } from "@/services/riwayatRisetService";
import { riwayatPenghargaanService, RiwayatPenghargaan } from "@/services/riwayatPenghargaanService";
import { riwayatKGBService, RiwayatKGB } from "@/services/riwayatKGBService";
import { arsipDigitalService, ArsipDigital } from "@/services/arsipDigitalService";
import Link from "next/link";

function EditIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer"
    >
      <path
        d="M11.716 2.5L17.5 8.284L6.216 19.568H0.432V13.784L11.716 2.5ZM14.284 3.932L12.568 5.648L14.352 7.432L16.068 5.716L14.284 3.932ZM2.432 17.568H4.568V15.432H2.432V17.568ZM6.568 17.568H8.704V15.432H6.568V17.568ZM10.704 17.568H12.84V15.432H10.704V17.568Z"
        fill="currentColor"
      />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer"
    >
      <path
        d="M8.333 2.5V4.167H2.5V5.833H3.333V16.667C3.333 17.583 4.083 18.333 5 18.333H15C15.917 18.333 16.667 17.583 16.667 16.667V5.833H17.5V4.167H11.667V2.5H8.333ZM5 5.833H15V16.667H5V5.833ZM6.667 8.333V15H8.333V8.333H6.667ZM11.667 8.333V15H13.333V8.333H11.667Z"
        fill="currentColor"
      />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer"
    >
      <path
        d="M10 3.75C5.83333 3.75 2.27417 6.34167 0.833332 10C2.27417 13.6583 5.83333 16.25 10 16.25C14.1667 16.25 17.7258 13.6583 19.1667 10C17.7258 6.34167 14.1667 3.75 10 3.75ZM10 14.5833C7.69917 14.5833 5.83333 12.7175 5.83333 10.4167C5.83333 8.11583 7.69917 6.25 10 6.25C12.3008 6.25 14.1667 8.11583 14.1667 10.4167C14.1667 12.7175 12.3008 14.5833 10 14.5833ZM10 7.91667C8.61917 7.91667 7.5 9.03583 7.5 10.4167C7.5 11.7975 8.61917 12.9167 10 12.9167C11.3808 12.9167 12.5 11.7975 12.5 10.4167C12.5 9.03583 11.3808 7.91667 10 7.91667Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function DetailPegawaiPage() {
  const params = useParams();
  const router = useRouter();
  const pegawaiId = params.id;

  // State untuk pegawai data
  const [pegawaiData, setPegawaiData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // State untuk summary data
  const [summaryData, setSummaryData] = useState({
    riwayatGolongan: 0,
    riwayatJabatan: 0,
    riwayatPendidikan: 0,
    riwayatDiklat: 0,
    riwayatRiset: 0,
    riwayatPenghargaan: 0,
    riwayatKGB: 0,
    arsipDigital: 0,
  });

  // Load pegawai data by NIP
  useEffect(() => {
    const loadPegawaiData = async () => {
      try {
        setLoading(true);
        console.log("=== LOADING PEGAWAI DETAIL ===");
        console.log("NIP from URL:", pegawaiId);
        
        const response = await pegawaiService.getPegawaiByNIP(pegawaiId as string);
        console.log("Response from backend:", response);
        console.log("Response.data:", (response as any).data);
        console.log("Response keys:", Object.keys(response));
        if ((response as any).data) {
          console.log("Response.data keys:", Object.keys((response as any).data));
        }
        
        const pegawaiData = (response as any).data || response;
        console.log("Pegawai data to set:", pegawaiData);
        console.log("PegawaiData keys:", Object.keys(pegawaiData));
        console.log("jenis_ketenagaan:", pegawaiData.jenis_ketenagaan);
        console.log("pendidikan_terakhir:", pegawaiData.pendidikan_terakhir);
        console.log("status_detail:", pegawaiData.status_detail);
        console.log("status_pegawai:", pegawaiData.status_pegawai);
        
        // Workaround: Fetch status details from list endpoint if status_detail is empty
        if (!pegawaiData.status_detail?.nama_status && pegawaiData.id_pegawai) {
          const statusDetails = await getCurrentStatusDetails(pegawaiData.id_pegawai);
          if (statusDetails) {
            pegawaiData.status_detail = statusDetails;
            console.log("Updated pegawaiData with status details:", pegawaiData);
          }
        }
        
        console.log("getDisplayStatus result:", getDisplayStatus(pegawaiData));
        
        setPegawaiData(pegawaiData);
      } catch (error: any) {
        console.error('Failed to load pegawai data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (pegawaiId) {
      loadPegawaiData();
    }
  }, [pegawaiId]);

  // Load summary data when pegawaiData is available
  useEffect(() => {
    const loadSummaryData = async () => {
      if (!pegawaiData?.id_pegawai) return;
      
      try {
        const [
          riwayatGolongan,
          riwayatJabatan,
          riwayatPendidikan,
          riwayatDiklat,
          riwayatRiset,
          riwayatPenghargaan,
          riwayatKGB,
          arsipDigital
        ] = await Promise.all([
          riwayatGolonganService.getByPegawaiId(pegawaiData.id_pegawai),
          riwayatJabatanService.getByPegawaiId(pegawaiData.id_pegawai),
          riwayatPendidikanService.getByPegawaiId(pegawaiData.id_pegawai),
          riwayatDiklatService.getByPegawaiId(pegawaiData.id_pegawai),
          riwayatRisetService.getByPegawaiId(pegawaiData.id_pegawai),
          riwayatPenghargaanService.getByPegawaiId(pegawaiData.id_pegawai),
          riwayatKGBService.getByPegawaiId(pegawaiData.id_pegawai),
          arsipDigitalService.getByPegawaiId(pegawaiData.id_pegawai)
        ]);

        // Filter out PENDING data for summary counts (only count APPROVED/REJECTED)
        const approvedRiwayatGolongan = riwayatGolongan.filter(item => item.status_kode !== 'PENDING');
        const approvedRiwayatJabatan = riwayatJabatan.filter(item => item.status_kode !== 'PENDING');
        const approvedRiwayatPendidikan = riwayatPendidikan.filter(item => item.status_kode !== 'PENDING');
        const approvedRiwayatDiklat = riwayatDiklat.filter(item => item.status_kode !== 'PENDING');
        const approvedRiwayatRiset = riwayatRiset.filter(item => item.status_kode !== 'PENDING');
        const approvedRiwayatPenghargaan = riwayatPenghargaan.filter(item => item.status_kode !== 'PENDING');
        const approvedRiwayatKGB = riwayatKGB.filter(item => item.status_kode !== 'PENDING');
        const approvedArsipDigital = arsipDigital.filter(item => item.status_kode !== 'PENDING');

        setSummaryData({
          riwayatGolongan: approvedRiwayatGolongan.length,
          riwayatJabatan: approvedRiwayatJabatan.length,
          riwayatPendidikan: approvedRiwayatPendidikan.length,
          riwayatDiklat: approvedRiwayatDiklat.length,
          riwayatRiset: approvedRiwayatRiset.length,
          riwayatPenghargaan: approvedRiwayatPenghargaan.length,
          riwayatKGB: approvedRiwayatKGB.length,
          arsipDigital: approvedArsipDigital.length,
        });
      } catch (error) {
        console.error('Failed to load summary data:', error);
      }
    };

    loadSummaryData();
  }, [pegawaiData?.id_pegawai]);

  // State untuk modal
  const [profileModal, setProfileModal] = useState({ isOpen: false, mode: "tambah" as "tambah" | "edit", data: null as any });
  const [ubahStatusModal, setUbahStatusModal] = useState({ isOpen: false, pegawaiId: 0, pegawaiNama: "", currentStatus: "" });
  const [successModal, setSuccessModal] = useState({ isOpen: false, title: "", message: "", type: "success" as "success" | "warning" });
  const [redirectAfterModal, setRedirectAfterModal] = useState<{ nip?: string } | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  // Helper function to get display status (same as main page)
  const getDisplayStatus = (pegawai: any) => {
    console.log("=== GET DISPLAY STATUS ===");
    console.log("pegawai:", pegawai);
    console.log("status_detail:", pegawai.status_detail);
    console.log("status_pegawai:", pegawai.status_pegawai);
    console.log("is_active:", pegawai.is_active);
    
    // Gunakan status_detail.nama_status jika ada, fallback ke status_pegawai
    const displayStatus = pegawai.status_detail?.nama_status || pegawai.status_pegawai;
    console.log("final displayStatus:", displayStatus);
    
    return displayStatus;
  };

  // Function to get current status details (workaround for API inconsistency)
  const getCurrentStatusDetails = async (pegawaiId: number) => {
    try {
      // Fetch from the same endpoint that the main page uses
      const response = await apiClient.get('/pegawai');
      const pegawaiList = response.data.data || [];
      const currentPegawai = pegawaiList.find((p: any) => p.id_pegawai === pegawaiId);
      
      if (currentPegawai?.status_detail?.nama_status) {
        console.log("=== FOUND STATUS DETAILS FROM LIST ===");
        console.log("status_detail:", currentPegawai.status_detail);
        return currentPegawai.status_detail;
      }
    } catch (error) {
      console.error('Failed to fetch status details:', error);
    }
    return null;
  };

  const handleConfirmUbahStatus = async (data: StatusChangeRequest) => {
    if (!ubahStatusModal.pegawaiId) return;
    
    try {
      setStatusLoading(true);
      // Filter out empty fields to avoid Go parsing errors
      const filteredData = {
        id_status: data.id_status,
        tanggal_mulai: data.tanggal_mulai,
        ...(data.tanggal_selesai && { tanggal_selesai: data.tanggal_selesai }),
        ...(data.keterangan && { keterangan: data.keterangan })
      };
      
      console.log('Filtered request data:', filteredData);
      const response = await statusService.changePegawaiStatus(ubahStatusModal.pegawaiId, filteredData);
      console.log('Status changed successfully:', response);
      
      // Close modal first to prevent UI issues
      setUbahStatusModal({ isOpen: false, pegawaiId: 0, pegawaiNama: "", currentStatus: "" });
      
      // Reload data using current NIP with workaround for status details
      console.log("=== RELOADING DATA AFTER STATUS CHANGE ===");
      const updatedData = await pegawaiService.getPegawaiByNIP(pegawaiData.nip);
      let pegawaiDataToSet = (updatedData as any).data || updatedData;
      console.log("Initial updated data:", pegawaiDataToSet);
      
      // Apply the same workaround to get correct status details
      if (!pegawaiDataToSet.status_detail?.nama_status && pegawaiDataToSet.id_pegawai) {
        console.log("Applying status details workaround...");
        const statusDetails = await getCurrentStatusDetails(pegawaiDataToSet.id_pegawai);
        if (statusDetails) {
          pegawaiDataToSet.status_detail = statusDetails;
          console.log("Updated pegawaiData with status details after status change:", pegawaiDataToSet);
        } else {
          console.log("No status details found from workaround");
        }
      } else {
        console.log("Status details already present or no pegawaiId:", pegawaiDataToSet.status_detail);
      }
      
      console.log("Final pegawai data to set:", pegawaiDataToSet);
      console.log("Final display status will be:", getDisplayStatus(pegawaiDataToSet));
      
      setPegawaiData(pegawaiDataToSet);
      
      // Show success modal
      setSuccessModal({
        isOpen: true,
        title: "Status Berhasil Diubah",
        message: "Status pegawai berhasil diperbarui.",
        type: "success"
      });
    } catch (error: any) {
      console.error('Failed to change status:', error);
      
      // Get error message from backend response
      const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || 'Gagal mengubah status. Silakan coba lagi.';
      
      // Check if it's a "same status" error from backend
      if (errorMessage.includes('already has status')) {
        alert(`Status tidak dapat diubah!\n\n${errorMessage}`);
      } else {
        alert(`Gagal mengubah status!\n\n${errorMessage}`);
      }
    } finally {
      setStatusLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading data pegawai...</p>
        </div>
      </div>
    );
  }

  if (!pegawaiData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600">Data pegawai tidak ditemukan</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Detail Pegawai</h1>
          <p className="text-sm text-gray-500">{pegawaiData.nama} - {pegawaiData.nip}</p>
        </div>
        <Link 
          href="/admin/pegawai" 
          className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span>Kembali</span>
        </Link>
      </div>

      {/* Profile Section */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="border-b border-stroke px-6 py-4 dark:border-dark-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Profile Pegawai
            </h3>
            <button
              onClick={() => setProfileModal({ isOpen: true, mode: "edit", data: pegawaiData })}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <EditIcon />
              <span>Edit Profile</span>
            </button>
          </div>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">NIP</label>
                <p className="text-gray-900 dark:text-white">{pegawaiData.nip || "-"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Nama</label>
                <p className="text-gray-900 dark:text-white">{pegawaiData.nama || "-"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p className="text-gray-900 dark:text-white">{pegawaiData.email || "-"}</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">No HP</label>
                <p className="text-gray-900 dark:text-white">{pegawaiData.no_hp || "-"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Jenis Kelamin</label>
                <p className="text-gray-900 dark:text-white">
                  {pegawaiData.jk === "L" ? "Laki-laki" : pegawaiData.jk === "P" ? "Perempuan" : "-"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">No KARPEG</label>
                <p className="text-gray-900 dark:text-white">{pegawaiData.no_karpeg || "-"}</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">TMT CPNS</label>
                <p className="text-gray-900 dark:text-white">{pegawaiData.tmt_cpns || "-"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">TMT PNS</label>
                <p className="text-gray-900 dark:text-white">{pegawaiData.tmt_pns || "-"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Status</label>
                <div className="flex items-center space-x-2">
                  <p className="text-gray-900 dark:text-white">{getDisplayStatus(pegawaiData) || "-"}</p>
                  <button
                    onClick={() => setUbahStatusModal({
                      isOpen: true,
                      pegawaiId: pegawaiData.id_pegawai,
                      pegawaiNama: pegawaiData.nama,
                      currentStatus: getDisplayStatus(pegawaiData)
                    })}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-1"
                  >
                    <EditIcon />
                    <span>Ubah</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href={`/admin/pegawai/${pegawaiId}/riwayat/golongan`} className="block">
          <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat Golongan</h3>
                <p className="text-2xl font-bold text-blue-600 mt-2">{summaryData.riwayatGolongan}</p>
                <p className="text-sm text-gray-500">Data</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 dark:text-blue-400 text-xl">📊</span>
              </div>
            </div>
          </div>
        </Link>

        <Link href={`/admin/pegawai/${pegawaiId}/riwayat/jabatan`} className="block">
          <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat Jabatan</h3>
                <p className="text-2xl font-bold text-green-600 mt-2">{summaryData.riwayatJabatan}</p>
                <p className="text-sm text-gray-500">Data</p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                <span className="text-green-600 dark:text-green-400 text-xl">💼</span>
              </div>
            </div>
          </div>
        </Link>

        <Link href={`/admin/pegawai/${pegawaiId}/riwayat/pendidikan`} className="block">
          <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat Pendidikan</h3>
                <p className="text-2xl font-bold text-purple-600 mt-2">{summaryData.riwayatPendidikan}</p>
                <p className="text-sm text-gray-500">Data</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 dark:text-purple-400 text-xl">🎓</span>
              </div>
            </div>
          </div>
        </Link>

        <Link href={`/admin/pegawai/${pegawaiId}/riwayat/diklat`} className="block">
          <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat Diklat</h3>
                <p className="text-2xl font-bold text-orange-600 mt-2">{summaryData.riwayatDiklat}</p>
                <p className="text-sm text-gray-500">Data</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                <span className="text-orange-600 dark:text-orange-400 text-xl">📚</span>
              </div>
            </div>
          </div>
        </Link>

        <Link href={`/admin/pegawai/${pegawaiId}/riwayat/riset`} className="block">
          <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat Riset</h3>
                <p className="text-2xl font-bold text-red-600 mt-2">{summaryData.riwayatRiset}</p>
                <p className="text-sm text-gray-500">Data</p>
              </div>
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                <span className="text-red-600 dark:text-red-400 text-xl">🔬</span>
              </div>
            </div>
          </div>
        </Link>

        <Link href={`/admin/pegawai/${pegawaiId}/riwayat/penghargaan`} className="block">
          <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat Penghargaan</h3>
                <p className="text-2xl font-bold text-yellow-600 mt-2">{summaryData.riwayatPenghargaan}</p>
                <p className="text-sm text-gray-500">Data</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-lg flex items-center justify-center">
                <span className="text-yellow-600 dark:text-yellow-400 text-xl">🏆</span>
              </div>
            </div>
          </div>
        </Link>

        <Link href={`/admin/pegawai/${pegawaiId}/riwayat/kgb`} className="block">
          <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat KGB</h3>
                <p className="text-2xl font-bold text-indigo-600 mt-2">{summaryData.riwayatKGB}</p>
                <p className="text-sm text-gray-500">Data</p>
              </div>
              <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center">
                <span className="text-indigo-600 dark:text-indigo-400 text-xl">💰</span>
              </div>
            </div>
          </div>
        </Link>

        <Link href={`/admin/pegawai/${pegawaiId}/arsip`} className="block">
          <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Arsip Digital</h3>
                <p className="text-2xl font-bold text-teal-600 mt-2">{summaryData.arsipDigital}</p>
                <p className="text-sm text-gray-500">File</p>
              </div>
              <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center">
                <span className="text-teal-600 dark:text-teal-400 text-xl">📁</span>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* Profile Modal */}
      <FormProfile
        isOpen={profileModal.isOpen}
        onClose={() => setProfileModal({ isOpen: false, mode: "tambah", data: null })}
        onConfirm={async (data) => {
          try {
            console.log("Profile data:", data);
            
            if (profileModal.mode === "edit") {
              try {
                await pegawaiService.updatePegawaiByNIP(pegawaiData.nip, data);
                console.log("Profile updated successfully");
                
                setSuccessModal({
                  isOpen: true,
                  title: "Profile Berhasil Diperbarui",
                  message: "Data profile pegawai berhasil diperbarui.",
                  type: "success"
                });
                
                // Reload data with new NIP if it was changed
                const newNIP = data.nip || pegawaiData.nip;
                console.log("=== RELOADING DATA AFTER PROFILE EDIT ===");
                const updatedData = await pegawaiService.getPegawaiByNIP(newNIP);
                let pegawaiDataToSet = (updatedData as any).data || updatedData;
                console.log("Initial profile updated data:", pegawaiDataToSet);
                
                // Apply the same workaround to get correct status details
                if (!pegawaiDataToSet.status_detail?.nama_status && pegawaiDataToSet.id_pegawai) {
                  console.log("Applying status details workaround after profile edit...");
                  const statusDetails = await getCurrentStatusDetails(pegawaiDataToSet.id_pegawai);
                  if (statusDetails) {
                    pegawaiDataToSet.status_detail = statusDetails;
                    console.log("Updated pegawaiData with status details after profile edit:", pegawaiDataToSet);
                  } else {
                    console.log("No status details found from workaround after profile edit");
                  }
                } else {
                  console.log("Status details already present after profile edit or no pegawaiId:", pegawaiDataToSet.status_detail);
                }
                
                console.log("Final pegawai data to set after profile edit:", pegawaiDataToSet);
                console.log("Final display status will be after profile edit:", getDisplayStatus(pegawaiDataToSet));
                
                setPegawaiData(pegawaiDataToSet);
              } catch (updateError: any) {
                // Handle duplicate NIP error silently
                if (updateError.message.includes('NIP sudah terdaftar') || 
                    updateError.message.includes('NIP already exists')) {
                  setSuccessModal({
                    isOpen: true,
                    title: "NIP Sudah Terdaftar",
                    message: "NIP yang Anda masukkan sudah digunakan. Mohon gunakan NIP lain yang belum terdaftar.",
                    type: "warning"
                  });
                  return;
                }
                
                // For other errors, log and show modal
                console.error("Failed to save profile:", updateError);
                setSuccessModal({
                  isOpen: true,
                  title: "Gagal Menyimpan",
                  message: "Gagal menyimpan data: " + (updateError.message || "Terjadi kesalahan"),
                  type: "warning"
                });
                return;
              }
            }
            
            setProfileModal({ isOpen: false, mode: "tambah", data: null });
          } catch (error: any) {
            // This outer catch should not be reached for duplicate NIP errors
            console.error("Unexpected error:", error);
            setSuccessModal({
              isOpen: true,
              title: "Gagal Menyimpan",
              message: "Gagal menyimpan data: " + (error.message || "Terjadi kesalahan"),
              type: "warning"
            });
          }
        }}
        initialData={profileModal.data}
        mode={profileModal.mode}
      />

      {/* Ubah Status Modal */}
      <UbahStatusModal
        isOpen={ubahStatusModal.isOpen}
        onClose={() => setUbahStatusModal({ isOpen: false, pegawaiId: 0, pegawaiNama: "", currentStatus: "" })}
        onConfirm={handleConfirmUbahStatus}
        pegawaiId={ubahStatusModal.pegawaiId}
        pegawaiNama={ubahStatusModal.pegawaiNama}
        currentStatus={ubahStatusModal.currentStatus}
      />

      {/* Success Modal */}
      {successModal.isOpen && createPortal(
        <div 
          className="fixed inset-0"
          style={{ zIndex: 99999, isolation: "isolate" }}
        >
          <div
            className="absolute inset-0 bg-black bg-opacity-60 backdrop-blur-sm"
            onClick={() => {
              setSuccessModal({ isOpen: false, title: "", message: "", type: "success" });
              // Perform redirect after modal closes if needed
              if (redirectAfterModal?.nip) {
                router.replace(`/admin/pegawai/${redirectAfterModal.nip}`);
                setRedirectAfterModal(null);
              }
            }}
            style={{ pointerEvents: "auto" }}
          />
          
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl pointer-events-auto">
              <div className="flex items-center mb-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 ${
                  successModal.type === "success" 
                    ? "bg-green-100 dark:bg-green-900" 
                    : "bg-yellow-100 dark:bg-yellow-900"
                }`}>
                  {successModal.type === "success" ? (
                    <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-6 h-6 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{successModal.title}</h3>
                </div>
              </div>
              
              <div className="mb-6">
                <div className={`rounded-lg p-4 ${
                  successModal.type === "success"
                    ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
                    : "bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800"
                }`}>
                  <p className={`text-sm ${
                    successModal.type === "success"
                      ? "text-green-800 dark:text-green-300"
                      : "text-yellow-800 dark:text-yellow-300"
                  }`}>{successModal.message}</p>
                </div>
              </div>
              
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setSuccessModal({ isOpen: false, title: "", message: "", type: "success" });
                    // Perform redirect after modal closes if needed
                    if (redirectAfterModal?.nip) {
                      router.replace(`/admin/pegawai/${redirectAfterModal.nip}`);
                      setRedirectAfterModal(null);
                    }
                  }}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    successModal.type === "success"
                      ? "bg-green-600 text-white hover:bg-green-700"
                      : "bg-yellow-600 text-white hover:bg-yellow-700"
                  }`}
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
