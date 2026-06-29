"use client";

import { SearchIcon, UserIcon } from "@/assets/icons";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSidebarContext } from "../sidebar/sidebar-context";
import { MenuIcon } from "./icons";
import { Notification } from "./notification";
import { ThemeToggleSwitch } from "./theme-toggle";
import { UserUserInfo } from "./user-info/user-user-info";
import { useAuth } from "@/hooks/use-auth";

export function UserHeader() {
  const { toggleSidebar, isMobile } = useSidebarContext();
  const router = useRouter();
  const { isAdmin } = useAuth();

  const handleSwitchToAdmin = () => {
    router.push('/admin');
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

        {/* Admin Switch Back Button - Only show if user has admin role and client is mounted */}
        {isAdmin && (
          <button
            onClick={handleSwitchToAdmin}
            className="flex items-center gap-2 rounded-lg border border-purple-200 bg-purple-50 px-3 py-2 text-sm font-medium text-purple-600 transition hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-900/20 dark:text-purple-400 dark:hover:bg-purple-900/30"
            title="Switch to Admin Page"
          >
            <UserIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Admin View</span>
          </button>
        )}

        <div className="shrink-0">
          <UserUserInfo />
        </div>
      </div>
    </header>
  );
}
