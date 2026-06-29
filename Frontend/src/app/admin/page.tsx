import { OverviewCardsGroup } from "./_components/overview-cards";
import { StatistikGolongan } from "./_components/statistik-golongan";
import { StatistikPendidikan } from "./_components/statistik-pendidikan";

export default function AdminDashboard() {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Dashboard SIMPEG
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Selamat datang di Sistem Informasi Kepegawaian
        </p>
      </div>

      <OverviewCardsGroup />

      <div className="mt-4 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-9 2xl:gap-7.5">
        <StatistikGolongan className="col-span-12 xl:col-span-5" />
        <StatistikPendidikan className="col-span-12 xl:col-span-7" />
      </div>
    </>
  );
}
