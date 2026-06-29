import * as Icons from "../icons";

export const ADMIN_NAV_DATA = [
  {
    label: "MENU UTAMA",
    items: [
      {
        title: "Dashboard",
        icon: Icons.HomeIcon,
        url: "/admin",
        items: [],
      },
      {
        title: "Data Pegawai",
        icon: Icons.UsersIcon,
        url: "/admin/pegawai",
        items: [],
      },
      {
        title: "Approval Data",
        icon: Icons.CheckCircleIcon,
        url: "/admin/approval",
        items: [],
      },
      {
        title: "Kepegawaian",
        icon: Icons.BriefcaseIcon,
        items: [
          {
            title: "Prediksi Kenaikan Pangkat",
            url: "/admin/kepegawaian/prediksi-kenaikan-pangkat",
          },
          {
            title: "Prediksi Gaji Berkala",
            url: "/admin/kepegawaian/prediksi-gaji-berkala",
          },
          {
            title: "Prediksi Pensiun",
            url: "/admin/kepegawaian/prediksi-pensiun",
          },
        ],
      },
      {
        title: "Laporan",
        icon: Icons.FileTextIcon,
        items: [
          {
            title: "Daftar Urut Kepangkatan",
            url: "/admin/laporan/daftar-urut-kepangkatan",
          },
          {
            title: "Indisipliner",
            url: "/admin/laporan/indisipliner",
          },
          {
            title: "Rekap Nilai",
            url: "/admin/laporan/rekap-nilai",
          },
          {
            title: "Kenaikan Pangkat",
            url: "/admin/laporan/kenaikan-pangkat",
          },
          {
            title: "Daftar Cuti",
            url: "/admin/laporan/daftar-cuti",
          },
          {
            title: "Daftar Pensiun",
            url: "/admin/laporan/daftar-pensiun",
          },
        ],
      },
      {
        title: "Pengumuman",
        icon: Icons.BellIcon,
        url: "/admin/pengumuman",
        items: [],
      },
      {
        title: "Peraturan-Peraturan",
        icon: Icons.BookIcon,
        url: "/admin/peraturan",
        items: [],
      },
      {
        title: "Organisasi",
        icon: Icons.BuildingIcon,
        url: "/admin/organisasi",
        items: [],
      },
      {
        title: "Master Data",
        icon: Icons.SettingsIcon,
        items: [
          {
            title: "Nilai PPKP",
            url: "/admin/masterdata/nilai-ppkp",
          },
          {
            title: "Input Indisipliner",
            url: "/admin/masterdata/input-indisipliner",
          },
          {
            title: "Input Cuti",
            url: "/admin/masterdata/input-cuti",
          },
        ],
      },
    ],
  },
];

