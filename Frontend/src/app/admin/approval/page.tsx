"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { riwayatGolonganService } from "@/services/riwayatGolonganService";
import { riwayatJabatanService } from "@/services/riwayatJabatanService";
import { riwayatPendidikanService } from "@/services/riwayatPendidikanService";
import { riwayatDiklatService } from "@/services/riwayatDiklatService";
import { riwayatRisetService } from "@/services/riwayatRisetService";
import { riwayatPenghargaanService } from "@/services/riwayatPenghargaanService";
import { riwayatKGBService } from "@/services/riwayatKGBService";
import { arsipDigitalService } from "@/services/arsipDigitalService";

export default function ApprovalDataPage() {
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load summary data
  useEffect(() => {
    const loadSummaryData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load pending counts for each type with safe fallback
        const [
          golonganData,
          jabatanData,
          pendidikanData,
          diklatData,
          risetData,
          penghargaanData,
          kgbData,
          arsipData
        ] = await Promise.all([
          riwayatGolonganService.getPending().catch(() => []),
          // Check if method exists before calling
          (async () => {
            try {
              if ('getPending' in riwayatJabatanService) {
                return await (riwayatJabatanService as any).getPending();
              }
              return [];
            } catch {
              return [];
            }
          })(),
          (async () => {
            try {
              if ('getPending' in riwayatPendidikanService) {
                return await (riwayatPendidikanService as any).getPending();
              }
              return [];
            } catch {
              return [];
            }
          })(),
          (async () => {
            try {
              if ('getPending' in riwayatDiklatService) {
                return await (riwayatDiklatService as any).getPending();
              }
              return [];
            } catch {
              return [];
            }
          })(),
          (async () => {
            try {
              if ('getPending' in riwayatRisetService) {
                return await (riwayatRisetService as any).getPending();
              }
              return [];
            } catch {
              return [];
            }
          })(),
          (async () => {
            try {
              if ('getPending' in riwayatPenghargaanService) {
                return await (riwayatPenghargaanService as any).getPending();
              }
              return [];
            } catch {
              return [];
            }
          })(),
          (async () => {
            try {
              if ('getPending' in riwayatKGBService) {
                return await (riwayatKGBService as any).getPending();
              }
              return [];
            } catch {
              return [];
            }
          })(),
          (async () => {
            try {
              if ('getPending' in arsipDigitalService) {
                return await (arsipDigitalService as any).getPending();
              }
              return [];
            } catch {
              return [];
            }
          })()
        ]);

        setSummaryData({
          riwayatGolongan: golonganData.length,
          riwayatJabatan: jabatanData.length,
          riwayatPendidikan: pendidikanData.length,
          riwayatDiklat: diklatData.length,
          riwayatRiset: risetData.length,
          riwayatPenghargaan: penghargaanData.length,
          riwayatKGB: kgbData.length,
          arsipDigital: arsipData.length,
        });
      } catch (err: any) {
        setError(err.message || "Gagal memuat data");
        console.error("Error loading summary data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadSummaryData();
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Approval Data Pegawai
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Sistem Informasi Kepegawaian – Universitas Negeri Makassar
        </p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6">
              <div className="animate-pulse">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                  <div className="w-12 h-12 bg-gray-200 rounded-lg ml-4"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="text-center py-8">
          <div className="text-red-600 mb-2">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>
      )}

      {/* Navigation Cards */}
      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <Link href="/admin/approval/riwayat-golongan" className="block">
            <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat Golongan</h3>
                  <p className="text-2xl font-bold text-blue-600 mt-2">{summaryData.riwayatGolongan}</p>
                  <p className="text-sm text-gray-500">Menunggu Approval</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600 dark:text-blue-400 text-xl">📊</span>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/admin/approval/riwayat-jabatan" className="block">
            <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat Jabatan</h3>
                  <p className="text-2xl font-bold text-green-600 mt-2">{summaryData.riwayatJabatan}</p>
                  <p className="text-sm text-gray-500">Menunggu Approval</p>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                  <span className="text-green-600 dark:text-green-400 text-xl">💼</span>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/admin/approval/riwayat-pendidikan" className="block">
            <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat Pendidikan</h3>
                  <p className="text-2xl font-bold text-purple-600 mt-2">{summaryData.riwayatPendidikan}</p>
                  <p className="text-sm text-gray-500">Menunggu Approval</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                  <span className="text-purple-600 dark:text-purple-400 text-xl">🎓</span>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/admin/approval/riwayat-diklat" className="block">
            <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat Diklat</h3>
                  <p className="text-2xl font-bold text-orange-600 mt-2">{summaryData.riwayatDiklat}</p>
                  <p className="text-sm text-gray-500">Menunggu Approval</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                  <span className="text-orange-600 dark:text-orange-400 text-xl">📚</span>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/admin/approval/riwayat-riset" className="block">
            <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat Riset</h3>
                  <p className="text-2xl font-bold text-red-600 mt-2">{summaryData.riwayatRiset}</p>
                  <p className="text-sm text-gray-500">Menunggu Approval</p>
                </div>
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                  <span className="text-red-600 dark:text-red-400 text-xl">🔬</span>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/admin/approval/riwayat-penghargaan" className="block">
            <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat Penghargaan</h3>
                  <p className="text-2xl font-bold text-yellow-600 mt-2">{summaryData.riwayatPenghargaan}</p>
                  <p className="text-sm text-gray-500">Menunggu Approval</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-lg flex items-center justify-center">
                  <span className="text-yellow-600 dark:text-yellow-400 text-xl">🏆</span>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/admin/approval/riwayat-kgb" className="block">
            <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat KGB</h3>
                  <p className="text-2xl font-bold text-indigo-600 mt-2">{summaryData.riwayatKGB}</p>
                  <p className="text-sm text-gray-500">Menunggu Approval</p>
                </div>
                <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center">
                  <span className="text-indigo-600 dark:text-indigo-400 text-xl">💰</span>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/admin/approval/arsip" className="block">
            <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6 hover:shadow-lg transition-shadow h-full">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Arsip</h3>
                  <p className="text-2xl font-bold text-teal-600 mt-2">{summaryData.arsipDigital}</p>
                  <p className="text-sm text-gray-500">Menunggu Approval</p>
                </div>
                <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center">
                  <span className="text-teal-600 dark:text-teal-400 text-xl">📁</span>
                </div>
              </div>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
