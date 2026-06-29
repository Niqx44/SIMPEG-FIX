"use client";

import React from "react";
import { useState } from "react";
import { Modal } from "@/components/Modal";
import DashboardPengumuman from "@/components/DashboardPengumuman";

// Icon Download
function DownloadIcon() {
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
        d="M17.5 12.5V15.8333C17.5 16.2754 17.3244 16.6993 17.0118 17.0118C16.6993 17.3244 16.2754 17.5 15.8333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.83334 8.33334L10 12.5L14.1667 8.33334"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 12.5V2.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Icon Eye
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
        d="M10 4.375C3.75 4.375 1.25 10 1.25 10C1.25 10 3.75 15.625 10 15.625C16.25 15.625 18.75 10 18.75 10C18.75 10 16.25 4.375 10 4.375Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 13.125C11.7259 13.125 13.125 11.7259 13.125 10C13.125 8.27411 11.7259 6.875 10 6.875C8.27411 6.875 6.875 8.27411 6.875 10C6.875 11.7259 8.27411 13.125 10 13.125Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Icon Document
function DocumentIcon({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M9 12H15M9 16H15M12 2V8H16M6 2H12.586C13.116 2 13.628 2.21071 14.003 2.58579L19.414 8C19.789 8.37529 20 8.88701 20 9.41421V20C20 21.1046 19.1046 22 18 22H6C4.89543 22 4 21.1046 4 20V4C4 2.89543 4.89543 2 6 2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Icon Calendar
function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M8 2V6M16 2V6M3.5 9.09H20.5M21 8.5V17C21 19.2091 19.2091 21 17 21H7C4.79086 21 3 19.2091 3 17V8.5C3 6.29086 4.79086 4.5 7 4.5H17C19.2091 4.5 21 6.29086 21 8.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Icon Announcement
function AnnouncementIcon({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M12 8V12M12 16H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Icon Info
function InfoIcon({ className }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M10 18C14.4183 18 18 14.4183 18 10C18 5.58172 14.4183 2 10 2C5.58172 2 2 5.58172 2 10C2 14.4183 5.58172 18 10 18Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 10V14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 6H10.01"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Icon KGB
function KGBIcon({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M12 2L2 7L12 12L22 7L12 2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 17L12 22L22 17"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 12L12 17L22 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Persyaratan data
const persyaratanData = [
  {
    id: 1,
    title: "KGB",
    description: "Persyaratan untuk pengajuan Kenaikan Gaji Berkala periode April 2026",
    icon: <KGBIcon />,
    color: "green",
    requirements: [
      "Surat Pengajuan KGB",
      "DP3 2 tahun terakhir",
      "SK Jabatan terakhir",
      "Surat Keterangan Tidak Sedang Dijatuhi Hukuman Disiplin",
      "Surat Keterangan Sehat Jasmani dan Rohani",
      "Foto copy KTP",
      "Pas foto terbaru 3x4 (2 lembar)",
      "Buku Nikah (untuk yang sudah menikah)",
      "Akta Kelahiran Anak (jika ada)",
      "Surat Keterangan Gaji"
    ],
    documents: [
      { name: "Form Pengajuan KGB.pdf", size: "185 KB" },
      { name: "Template DP3 KGB.xlsx", size: "98 KB" },
      { name: "Panduan KGB.pdf", size: "890 KB" }
    ]
  },
  {
    id: 2,
    title: "Kenaikan Pangkat",
    description: "Persyaratan untuk pengajuan kenaikan pangkat periode Januari 2026",
    icon: <DocumentIcon />,
    color: "blue",
    requirements: [
      "Surat Pengajuan Kenaikan Pangkat",
      "DP3 (Daftar Penilaian Pelaksanaan Pekerjaan) 3 tahun terakhir",
      "SK Jabatan terakhir",
      "Sertifikat Pendidikan dan Pelatihan",
      "Surat Keterangan Bebas Narkoba",
      "Surat Keterangan Sehat Jasmani dan Rohani",
      "Foto copy KTP dan KK",
      "Pas foto terbaru 4x6 (3 lembar)",
      "Laporan Kinerja tahunan",
      "Surat Rekomendasi Atasan"
    ],
    documents: [
      { name: "Form Pengajuan Kenaikan Pangkat.pdf", size: "245 KB" },
      { name: "Template DP3.xlsx", size: "128 KB" },
      { name: "Panduan Kenaikan Pangkat.pdf", size: "1.2 MB" }
    ]
  },
  {
    id: 3,
    title: "Pensiun",
    description: "Persyaratan untuk pengajuan pensiun",
    icon: <AnnouncementIcon />,
    color: "purple",
    requirements: [
      "Surat Pengajuan Pensiun",
      "SK Jabatan terakhir",
      "Daftar Gaji 3 bulan terakhir",
      "Surat Keterangan Sehat",
      "Foto copy KTP dan KK",
      "Pas foto terbaru 4x6 (3 lembar)",
      "Buku Tabungan Asabri",
      "NPWP",
      "Surat Keterangan Keluarga",
      "Dokumen pendukung lainnya"
    ],
    documents: [
      { name: "Form Pengajuan Pensiun.pdf", size: "298 KB" },
      { name: "Checklist Dokumen Pensiun.pdf", size: "145 KB" },
      { name: "Panduan Pensiun.pdf", size: "2.1 MB" }
    ]
  }
];

export default function UserDashboard() {
  const [selectedPersyaratan, setSelectedPersyaratan] = useState<typeof persyaratanData[0] | null>(null);
  const [selectedJenisPangkat, setSelectedJenisPangkat] = useState<string | null>(null);

  const getColorClasses = (color: string) => {
    const colors = {
      blue: {
        bg: "bg-blue-50 dark:bg-blue-900/20",
        border: "border-blue-200 dark:border-blue-800",
        text: "text-blue-600 dark:text-blue-400",
        icon: "text-blue-500"
      },
      green: {
        bg: "bg-green-50 dark:bg-green-900/20",
        border: "border-green-200 dark:border-green-800",
        text: "text-green-600 dark:text-green-400",
        icon: "text-green-500"
      },
      purple: {
        bg: "bg-purple-50 dark:bg-purple-900/20",
        border: "border-purple-200 dark:border-purple-800",
        text: "text-purple-600 dark:text-purple-400",
        icon: "text-purple-500"
      }
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Dashboard SIMPEG
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Selamat datang di Sistem Informasi Kepegawaian
        </p>
      </div>

      {/* Persyaratan Cards */}
      <div>
        <h2 className="text-lg font-semibold text-dark dark:text-white mb-4">
          Persyaratan Administrasi
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {persyaratanData.map((item) => {
            const colors = getColorClasses(item.color);
            return (
              <div
                key={item.id}
                onClick={() => setSelectedPersyaratan(item)}
                className={`cursor-pointer rounded-lg border ${colors.border} ${colors.bg} p-6 transition-all hover:shadow-lg dark:hover:shadow-card`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg ${colors.bg}`}>
                    <div className={`${colors.icon} flex items-center justify-center`}>
                      {React.cloneElement(item.icon, { className: colors.icon })}
                    </div>
                  </div>
                  <InfoIcon className={`w-5 h-5 ${colors.text}`} />
                </div>
                <h3 className={`font-semibold text-dark dark:text-white mb-2`}>
                  {item.title}
                </h3>
                <p className={`text-sm ${colors.text} line-clamp-2`}>
                  {item.description}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className={`text-xs font-medium ${colors.text}`}>
                    {item.requirements.length} Persyaratan
                  </span>
                  <span className={`text-xs ${colors.text}`}>
                    Lihat detail →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pengumuman Section */}
      <DashboardPengumuman />

      {/* Persyaratan Modal */}
      <Modal
        isOpen={!!selectedPersyaratan}
        onClose={() => setSelectedPersyaratan(null)}
        title={selectedPersyaratan?.title || ""}
        className="max-w-4xl max-h-[90vh] overflow-y-auto"
      >
        {selectedPersyaratan && (
          <div className="space-y-6">
            <div>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {selectedPersyaratan.description}
              </p>
              
              {/* Kenaikan Pangkat Jenis Persyaratan */}
              {selectedPersyaratan.title === "Kenaikan Pangkat" && (
                <div className="mb-6">
                  <h3 className="font-semibold text-dark dark:text-white mb-3">
                    Jenis Persyaratan Kenaikan Pangkat:
                  </h3>
                  <div className="space-y-4">
                    <div 
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        selectedJenisPangkat === "reguler" 
                          ? "border-primary bg-blue-50 dark:bg-blue-900/20 dark:border-blue-500" 
                          : "border-stroke hover:bg-gray-50 dark:border-dark-3 dark:hover:bg-dark-2"
                      }`}
                      onClick={() => setSelectedJenisPangkat(selectedJenisPangkat === "reguler" ? null : "reguler")}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-dark dark:text-white">Kenaikan Pangkat Reguler</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Kenaikan pangkat rutin berdasarkan masa kerja</p>
                        </div>
                        <span className={`transition-transform ${
                          selectedJenisPangkat === "reguler" ? "rotate-90 text-primary" : "text-primary"
                        }`}>
                          →
                        </span>
                      </div>
                      
                      {selectedJenisPangkat === "reguler" && (
                        <div className="mt-4 pt-4 border-t border-stroke dark:border-dark-3">
                          <h5 className="font-medium text-dark dark:text-white mb-2">Persyaratan Khusus:</h5>
                          <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                            <li>• Masa kerja minimal 4 tahun pada golongan saat ini</li>
                            <li>• DP3 3 tahun terakhir dengan nilai minimal baik</li>
                            <li>• Tidak sedang dalam proses hukuman disiplin</li>
                            <li>• Surat keterangan berkelakuan baik</li>
                            <li>• Laporan penilaian kinerja tahunan</li>
                          </ul>
                        </div>
                      )}
                    </div>
                    
                    <div 
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        selectedJenisPangkat === "pilihan" 
                          ? "border-primary bg-blue-50 dark:bg-blue-900/20 dark:border-blue-500" 
                          : "border-stroke hover:bg-gray-50 dark:border-dark-3 dark:hover:bg-dark-2"
                      }`}
                      onClick={() => setSelectedJenisPangkat(selectedJenisPangkat === "pilihan" ? null : "pilihan")}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-dark dark:text-white">Kenaikan Pangkat Pilihan</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Kenaikan pangkat berdasarkan prestasi kerja</p>
                        </div>
                        <span className={`transition-transform ${
                          selectedJenisPangkat === "pilihan" ? "rotate-90 text-primary" : "text-primary"
                        }`}>
                          →
                        </span>
                      </div>
                      
                      {selectedJenisPangkat === "pilihan" && (
                        <div className="mt-4 pt-4 border-t border-stroke dark:border-dark-3">
                          <h5 className="font-medium text-dark dark:text-white mb-2">Persyaratan Khusus:</h5>
                          <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                            <li>• Masa kerja minimal 2 tahun pada golongan saat ini</li>
                            <li>• Prestasi kerja luar biasa (nilai DP3 sangat baik)</li>
                            <li>• Penghargaan/pengakuan dari instansi terkait</li>
                            <li>• Surat rekomendasi dari pejabat berwenang</li>
                            <li>• Bukti karya ilmiah atau inovasi</li>
                          </ul>
                        </div>
                      )}
                    </div>
                    
                    <div 
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        selectedJenisPangkat === "pengabdian" 
                          ? "border-primary bg-blue-50 dark:bg-blue-900/20 dark:border-blue-500" 
                          : "border-stroke hover:bg-gray-50 dark:border-dark-3 dark:hover:bg-dark-2"
                      }`}
                      onClick={() => setSelectedJenisPangkat(selectedJenisPangkat === "pengabdian" ? null : "pengabdian")}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-dark dark:text-white">Kenaikan Pangkat Pengabdian</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Kenaikan pangkat untuk pengabdian masyarakat</p>
                        </div>
                        <span className={`transition-transform ${
                          selectedJenisPangkat === "pengabdian" ? "rotate-90 text-primary" : "text-primary"
                        }`}>
                          →
                        </span>
                      </div>
                      
                      {selectedJenisPangkat === "pengabdian" && (
                        <div className="mt-4 pt-4 border-t border-stroke dark:border-dark-3">
                          <h5 className="font-medium text-dark dark:text-white mb-2">Persyaratan Khusus:</h5>
                          <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                            <li>• Minimal 10 tahun pengabdian pada daerah terpencil</li>
                            <li>• Surat keterangan dari pemerintah daerah</li>
                            <li>• Dokumentasi kegiatan pengabdian masyarakat</li>
                            <li>• Laporan dampak pengabdian yang dilakukan</li>
                            <li>• Rekomendasi dari komite etik</li>
                          </ul>
                        </div>
                      )}
                    </div>
                    
                    <div 
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        selectedJenisPangkat === "fungsional" 
                          ? "border-primary bg-blue-50 dark:bg-blue-900/20 dark:border-blue-500" 
                          : "border-stroke hover:bg-gray-50 dark:border-dark-3 dark:hover:bg-dark-2"
                      }`}
                      onClick={() => setSelectedJenisPangkat(selectedJenisPangkat === "fungsional" ? null : "fungsional")}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-dark dark:text-white">Kenaikan Pangkat Fungsional</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Kenaikan pangkat jabatan fungsional</p>
                        </div>
                        <span className={`transition-transform ${
                          selectedJenisPangkat === "fungsional" ? "rotate-90 text-primary" : "text-primary"
                        }`}>
                          →
                        </span>
                      </div>
                      
                      {selectedJenisPangkat === "fungsional" && (
                        <div className="mt-4 pt-4 border-t border-stroke dark:border-dark-3">
                          <h5 className="font-medium text-dark dark:text-white mb-2">Persyaratan Khusus:</h5>
                          <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                            <li>• Angka kredit yang mencukupi untuk jenjang berikutnya</li>
                            <li>• Publikasi ilmiah atau karya profesional</li>
                            <li>• Sertifikat pendidikan dan pelatihan fungsional</li>
                            <li>• Penilaian dari tim penilai angka kredit</li>
                            <li>• Portofolio karya fungsional</li>
                          </ul>
                        </div>
                      )}
                    </div>
                    
                    <div 
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        selectedJenisPangkat === "struktural" 
                          ? "border-primary bg-blue-50 dark:bg-blue-900/20 dark:border-blue-500" 
                          : "border-stroke hover:bg-gray-50 dark:border-dark-3 dark:hover:bg-dark-2"
                      }`}
                      onClick={() => setSelectedJenisPangkat(selectedJenisPangkat === "struktural" ? null : "struktural")}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-dark dark:text-white">Kenaikan Pangkat Struktural</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Kenaikan pangkat jabatan struktural</p>
                        </div>
                        <span className={`transition-transform ${
                          selectedJenisPangkat === "struktural" ? "rotate-90 text-primary" : "text-primary"
                        }`}>
                          →
                        </span>
                      </div>
                      
                      {selectedJenisPangkat === "struktural" && (
                        <div className="mt-4 pt-4 border-t border-stroke dark:border-dark-3">
                          <h5 className="font-medium text-dark dark:text-white mb-2">Persyaratan Khusus:</h5>
                          <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                            <li>• Pengalaman jabatan struktural minimal 2 tahun</li>
                            <li>• Surat keputusan penempatan pada jabatan</li>
                            <li>• Evaluasi kinerja sebagai pejabat struktural</li>
                            <li>• Rekomendasi dari atasan langsung</li>
                            <li>• Surat keterangan bebas dari konflik kepentingan</li>
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Persyaratan */}
                <div>
                  <h3 className="font-semibold text-dark dark:text-white mb-3">
                    Persyaratan yang Dibutuhkan:
                  </h3>
                  <ul className="space-y-2">
                    {selectedPersyaratan.requirements.map((req, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center mt-0.5">
                          {index + 1}
                        </span>
                        <span className="text-sm text-dark dark:text-gray-300">
                          {req}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Dokumen */}
                <div>
                  <h3 className="font-semibold text-dark dark:text-white mb-3">
                    Dokumen Template:
                  </h3>
                  <div className="space-y-2">
                    {selectedPersyaratan.documents.map((doc, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border border-stroke rounded-lg dark:border-dark-3">
                        <div className="flex items-center gap-3">
                          <DocumentIcon className="w-5 h-5 text-gray-500" />
                          <div>
                            <p className="text-sm font-medium text-dark dark:text-white">
                              {doc.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {doc.size}
                            </p>
                          </div>
                        </div>
                        <button className="text-primary hover:text-primary/80 transition-colors">
                          <DownloadIcon />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-stroke dark:border-dark-3">
              <button
                onClick={() => setSelectedPersyaratan(null)}
                className="rounded-lg border border-stroke bg-white px-4 py-2 text-sm font-medium text-dark transition hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

