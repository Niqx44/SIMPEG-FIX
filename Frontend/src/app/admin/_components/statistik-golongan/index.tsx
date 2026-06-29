"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { GolonganChart } from "./chart";
import { getDashboardStatistics, GolonganStat } from "@/services/dashboardService";

type PropsType = {
  className?: string;
};

export function StatistikGolongan({ className }: PropsType) {
  const [golonganData, setGolonganData] = useState<GolonganStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGolonganData = async () => {
      try {
        const response = await getDashboardStatistics();
        console.log("Dashboard response:", response);
        if (response.success && response.data) {
          console.log("Golongan chart data:", response.data.golonganChart);
          setGolonganData(response.data.golonganChart);
        } else {
          console.log("Response success or data is missing:", response.success, response.data);
        }
      } catch (error) {
        console.error("Failed to fetch golongan data:", error);
        // Keep dummy data as fallback
        setGolonganData([
          { name: "IV/e", amount: 45 },
          { name: "IV/d", amount: 120 },
          { name: "IV/c", amount: 180 },
          { name: "IV/b", amount: 250 },
          { name: "IV/a", amount: 320 },
          { name: "III/d", amount: 335 },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchGolonganData();
  }, []);

  if (loading) {
    return (
      <div
        className={cn(
          "grid grid-cols-1 grid-rows-[auto_1fr] gap-9 rounded-[10px] bg-white p-7.5 shadow-1 dark:bg-gray-dark dark:shadow-card",
          className,
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-body-2xlg font-bold text-dark dark:text-white">
            Statistik Golongan Pegawai
          </h2>
        </div>
        <div className="grid place-items-center">
          <div className="h-64 w-full bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 grid-rows-[auto_1fr] gap-9 rounded-[10px] bg-white p-7.5 shadow-1 dark:bg-gray-dark dark:shadow-card",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-body-2xlg font-bold text-dark dark:text-white">
          Statistik Golongan Pegawai
        </h2>
      </div>

      <div className="grid place-items-center">
        <GolonganChart data={golonganData} />
      </div>
    </div>
  );
}

