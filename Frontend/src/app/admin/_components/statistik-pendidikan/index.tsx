"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { PendidikanChart } from "./chart";
import { getDashboardStatistics, PendidikanStat } from "@/services/dashboardService";

type PropsType = {
  className?: string;
};

export function StatistikPendidikan({ className }: PropsType) {
  const [pendidikanData, setPendidikanData] = useState<PendidikanStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPendidikanData = async () => {
      try {
        const response = await getDashboardStatistics();
        console.log("Dashboard response:", response);
        if (response.success && response.data) {
          console.log("Pendidikan chart data:", response.data.pendidikanChart);
          setPendidikanData(response.data.pendidikanChart);
        } else {
          console.log("Response success or data is missing:", response.success, response.data);
        }
      } catch (error) {
        console.error("Failed to fetch pendidikan data:", error);
        // Keep dummy data as fallback
        setPendidikanData([
          { x: "S3", y: 85 },
          { x: "S2", y: 320 },
          { x: "S1", y: 650 },
          { x: "D4", y: 120 },
          { x: "D3", y: 45 },
          { x: "D2", y: 20 },
          { x: "D1", y: 10 },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchPendidikanData();
  }, []);

  if (loading) {
    return (
      <div
        className={cn(
          "rounded-[10px] bg-white shadow-1 dark:bg-gray-dark dark:shadow-card",
          className,
        )}
      >
        <div className="border-b border-stroke px-6 py-5.5 dark:border-dark-3">
          <h2 className="text-body-2xlg font-bold text-dark dark:text-white">
            Statistik Pendidikan Pegawai
          </h2>
        </div>
        <div className="p-6">
          <div className="h-64 w-full bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-[10px] bg-white shadow-1 dark:bg-gray-dark dark:shadow-card",
        className,
      )}
    >
      <div className="border-b border-stroke px-6 py-5.5 dark:border-dark-3">
        <h2 className="text-body-2xlg font-bold text-dark dark:text-white">
          Statistik Pendidikan Pegawai
        </h2>
      </div>

      <PendidikanChart data={pendidikanData} />
    </div>
  );
}

