import * as Icons from "../icons";

export const USER_NAV_DATA = [
  {
    label: "MENU UTAMA",
    items: [
      {
        title: "Dashboard",
        icon: Icons.HomeIcon,
        url: "/user",
        items: [],
      },
      {
        title: "Profil Pegawai",
        icon: Icons.User,
        url: "/user/profil",
        items: [],
      },
      {
        title: "Data Pegawai",
        icon: Icons.UsersIcon,
        url: "/user/data-pegawai",
        items: [],
      },
      {
        title: "Data Organisasi",
        icon: Icons.BuildingIcon,
        url: "/user/data-organisasi",
        items: [],
      },
      {
        title: "Notifikasi",
        icon: Icons.NotificationIcon,
        url: "/user/notifications",
        items: [],
      },
      {
        title: "Pengumuman",
        icon: Icons.BellIcon,
        url: "/user/pengumuman",
        items: [],
      },
      {
        title: "Peraturan-Peraturan",
        icon: Icons.BookIcon,
        url: "/user/peraturan-peraturan",
        items: [],
      },
      {
        title: "Ganti Password",
        icon: Icons.LockIcon,
        url: "/user/ganti-password",
        items: [],
      },
    ],
  },
];

