"use client";

import React from "react";
import { DataTable } from "@/components/DataTable";

// Test data
const testData = [
  {
    id: 1,
    nip: "1234567890123456789",
    namaPegawai: "Ahmad Rizki Pratama",
    publikasi: "Journal of Computer Science Research",
    tingkat: "Internasional",
    jenis: "Jurnal",
    instansi: "Universitas Indonesia",
    sumberDana: "Mandiri",
    keterangan: "Penelitian tentang AI dan Machine Learning",
    waktu: "2024-01-15",
    file: "document.pdf",
  },
  {
    id: 2,
    nip: "9876543210987654321",
    namaPegawai: "Siti Nurhaliza",
    publikasi: "International Conference on Technology",
    tingkat: "Nasional",
    jenis: "Konferensi",
    instansi: "Institut Teknologi Bandung",
    sumberDana: "Hibah",
    keterangan: "Presentasi tentang teknologi web modern",
    waktu: "2024-02-20",
    file: "presentation.pdf",
  },
];

// Test columns with many columns to trigger responsive font sizing
const testColumns = [
  {
    key: "no",
    label: "No.",
    minWidth: "min-w-[50px] max-w-[60px]",
    render: (_: any, index: number) => index + 1,
  },
  {
    key: "nip",
    label: "NIP",
    minWidth: "min-w-[120px] max-w-[140px]",
    allowBreak: true,
    render: (item: any) => <span className="break-all">{item.nip || "-"}</span>,
  },
  {
    key: "namaPegawai",
    label: "Nama Pegawai",
    minWidth: "min-w-[140px] max-w-[160px]",
    allowBreak: true,
    render: (item: any) => <span>{item.namaPegawai || "-"}</span>,
  },
  {
    key: "publikasi",
    label: "Publikasi",
    minWidth: "min-w-[120px] max-w-[140px]",
    allowBreak: true,
    render: (item: any) => <span>{item.publikasi || "-"}</span>,
  },
  {
    key: "tingkat",
    label: "Tingkat",
    minWidth: "min-w-[80px] max-w-[100px]",
    render: (item: any) => <span>{item.tingkat || "-"}</span>,
  },
  {
    key: "jenis",
    label: "Jenis",
    minWidth: "min-w-[80px] max-w-[100px]",
    render: (item: any) => <span>{item.jenis || "-"}</span>,
  },
  {
    key: "instansi",
    label: "Instansi",
    minWidth: "min-w-[100px] max-w-[120px]",
    allowBreak: true,
    render: (item: any) => <span>{item.instansi || "-"}</span>,
  },
  {
    key: "sumberDana",
    label: "Sumber Dana",
    minWidth: "min-w-[100px] max-w-[120px]",
    allowBreak: true,
    render: (item: any) => <span>{item.sumberDana || "-"}</span>,
  },
  {
    key: "keterangan",
    label: "Keterangan",
    minWidth: "min-w-[120px] max-w-[140px]",
    allowBreak: true,
    render: (item: any) => <span>{item.keterangan || "-"}</span>,
  },
  {
    key: "waktu",
    label: "Waktu",
    minWidth: "min-w-[80px] max-w-[100px]",
    render: (item: any) => <span>{item.waktu || "-"}</span>,
  },
  {
    key: "file",
    label: "File",
    minWidth: "min-w-[60px] max-w-[80px]",
    render: (item: any) => (
      <button
        onClick={() => console.log("View file:", item.file)}
        className="text-primary transition hover:text-primary/80 flex justify-center"
        title="Lihat File"
      >
        📄
      </button>
    ),
  },
  {
    key: "action",
    label: "Action",
    minWidth: "min-w-[140px] max-w-[160px]",
    render: (item: any) => (
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={() => console.log("Approve:", item.id)}
          className="px-2 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
          title="Approve"
        >
          ✓
        </button>
        <button
          onClick={() => console.log("Reject:", item.id)}
          className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
          title="Reject"
        >
          ✗
        </button>
        <button
          onClick={() => console.log("Notify:", item.id)}
          className="px-2 py-1 bg-yellow-500 text-white rounded text-xs hover:bg-yellow-600"
          title="Kirim Notifikasi"
        >
          🔔
        </button>
      </div>
    ),
  },
];

export default function TestResponsiveTable() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Test Responsive Table</h1>
      
      <div className="mb-4 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Test Instructions:</strong>
        </p>
        <ul className="list-disc list-inside text-sm text-blue-800 mt-2">
          <li>Resize browser window to see font size automatically adjust</li>
          <li>Font should get smaller when table overflows container</li>
          <li>Try making window very narrow to see smallest font size</li>
          <li>Table should remain readable at all sizes</li>
        </ul>
      </div>

      <div className="overflow-x-auto">
        <DataTable
          title="Responsive Font Test Table"
          columns={testColumns}
          data={testData}
          searchPlaceholder="Search..."
          pageSize={10}
          enableResponsiveFont={true}
          className="min-w-[800px]"
        />
      </div>
    </div>
  );
}
