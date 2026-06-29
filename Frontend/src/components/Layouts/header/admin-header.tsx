"use client";

import { SearchIcon, UserIcon } from "@/assets/icons";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSidebarContext } from "../sidebar/sidebar-context";
import { MenuIcon } from "./icons";
import { Notification } from "./notification";
import { ThemeToggleSwitch } from "./theme-toggle";
import { AdminUserInfo } from "./user-info/admin-user-info";

export function AdminHeader() {
  const { toggleSidebar, isMobile } = useSidebarContext();
  const router = useRouter();

  const handleSwitchToUser = () => {
    router.push('/user');
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stroke bg-white px-4 py-5 shadow-1 dark:border-stroke-dark dark:bg-gray-dark md:px-5 2xl:px-10">
      <button
        onClick={toggleSidebar}
        className="rounded-lg border px-1.5 py-1 dark:border-stroke-dark dark:bg-[#020D1A] hover:dark:bg-[#FFFFFF1A] lg:hidden"
      >
        <MenuIcon />
        <span className="sr-only">Toggle Sidebar</span>
      </button>

      {isMobile && (
        <Link href={"/"} className="ml-2 max-[430px]:hidden min-[375px]:ml-4">
          <Image
            src={"/images/logo/logo-icon.svg"}
            width={32}
            height={32}
            alt=""
            role="presentation"
          />
        </Link>
      )}

      <div className="max-xl:hidden">
        <h1 className="mb-0.5 text-heading-5 font-bold text-dark dark:text-white">
          SIMPEG UNM
        </h1>
        <p className="font-medium">Sistem Informasi Kepegawaian Universitas Negeri Makassar</p>
      </div>

      <div className="flex flex-1 items-center justify-end gap-2 min-[375px]:gap-4">
        <ThemeToggleSwitch />

        <Notification />

        {/* Admin Switch to User Button */}
        <button
          onClick={handleSwitchToUser}
          className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/30"
          title="Switch to User Page"
        >
          <UserIcon className="h-4 w-4" />
          <span className="hidden sm:inline">User View</span>
        </button>

        <div className="shrink-0">
          <AdminUserInfo />
        </div>
      </div>
    </header>
  );
}
