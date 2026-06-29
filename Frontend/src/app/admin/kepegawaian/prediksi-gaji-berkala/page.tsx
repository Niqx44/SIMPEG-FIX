"use client";

import Link from "next/link";
import { DataTable } from "@/components/DataTable";

// Icon untuk Detail (Eye)
function DetailIcon() {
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

// Dummy data untuk Prediksi Gaji Berkala
const dummyData = [
  {
    id: 1,
    nip: "197310151998021004",
    nama: "FIRDAUS., S.Pd.,M.Pd.,Ph.D",
    kgbTerakhir: "01-02-2024",
    prediksiKgb: "01-02-2026",
  },
  {
    id: 2,
    nip: "196712161990032001",
    nama: "Sitti Ratnah",
    kgbTerakhir: "01-03-2024",
    prediksiKgb: "01-03-2026",
  },
  {
    id: 3,
    nip: "197706021999032002",
    nama: "St. Masita, S.Kom., MM",
    kgbTerakhir: "01-03-2024",
    prediksiKgb: "01-03-2026",
  },
  {
    id: 4,
    nip: "197512202007011002",
    nama: "Abdul Gaffar Mangambei, SM",
    kgbTerakhir: "01-03-2024",
    prediksiKgb: "01-03-2026",
  },
  {
    id: 5,
    nip: "196905101994032003",
    nama: "Dra. Andi Farisna, M.Pd",
    kgbTerakhir: "01-03-2024",
    prediksiKgb: "01-03-2026",
  },
  {
    id: 6,
    nip: "198906092022032004",
    nama: "Sitti Masyitah Meliyana R. S.Pd., M.Si.",
    kgbTerakhir: "01-03-2024",
    prediksiKgb: "01-03-2026",
  },
  {
    id: 7,
    nip: "199201012022032018",
    nama: "Zakiyah Mar'ah, S.Si., M.Si.",
    kgbTerakhir: "01-03-2024",
    prediksiKgb: "01-03-2026",
  },
  {
    id: 8,
    nip: "199007242022032004",
    nama: "Putriani, A.Md. KA, S.Pd",
    kgbTerakhir: "01-03-2024",
    prediksiKgb: "01-03-2026",
  },
];

export default function PrediksiGajiBerkalaPage() {
  const columns = [
    {
      key: "no",
      label: "No.",
      minWidth: "min-w-[50px] max-w-[60px]",
      render: (_: any, index: number) => index + 1,
    },
    {
      key: "nip",
      label: "NIP",
      minWidth: "min-w-[160px] max-w-[200px]",
      allowBreak: true,
      render: (item: any) => <span>{item.nip || "-"}</span>,
    },
    {
      key: "nama",
      label: "Nama",
      minWidth: "min-w-[220px] max-w-[280px]",
      allowBreak: true,
      render: (item: any) => <span>{item.nama || "-"}</span>,
    },
    {
      key: "kgbTerakhir",
      label: "KGB Terakhir",
      minWidth: "min-w-[120px] max-w-[140px]",
      allowBreak: true,
      render: (item: any) => <span>{item.kgbTerakhir || "-"}</span>,
    },
    {
      key: "prediksiKgb",
      label: "Prediksi KGB",
      minWidth: "min-w-[120px] max-w-[140px]",
      allowBreak: true,
      render: (item: any) => <span>{item.prediksiKgb || "-"}</span>,
    },
    {
      key: "detail",
      label: "Detail",
      minWidth: "min-w-[70px] max-w-[90px]",
      render: (item: any) => (
        <div className="flex justify-center">
          <Link
            href={`/admin/pegawai/${item.id}`}
            className="text-primary transition hover:text-primary/80"
            title="Lihat Detail"
          >
            <DetailIcon />
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark dark:text-white">
            Prediksi Gaji Berkala
          </h1>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary/90">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 3.75C5.83333 3.75 2.27417 6.34167 0.833332 10C2.27417 13.6583 5.83333 16.25 10 16.25C14.1667 16.25 17.7258 13.6583 19.1667 10C17.7258 6.34167 14.1667 3.75 10 3.75ZM10 14.5833C7.69917 14.5833 5.83333 12.7175 5.83333 10.4167C5.83333 8.11583 7.69917 6.25 10 6.25C12.3008 6.25 14.1667 8.11583 14.1667 10.4167C14.1667 12.7175 12.3008 14.5833 10 14.5833ZM10 7.91667C8.61917 7.91667 7.5 9.03583 7.5 10.4167C7.5 11.7975 8.61917 12.9167 10 12.9167C11.3808 12.9167 12.5 11.7975 12.5 10.4167C12.5 9.03583 11.3808 7.91667 10 7.91667Z"
              fill="currentColor"
            />
          </svg>
          KGB SEMUA PEGAWAI
        </button>
      </div>

      {/* Table */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          <div className="overflow-x-auto">
            <DataTable
              title=""
              columns={columns}
              data={dummyData}
              searchPlaceholder="Search..."
              pageSize={10}
              enableResponsiveFont={true}
              className="min-w-[700px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
