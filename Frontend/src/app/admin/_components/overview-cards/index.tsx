"use client";

import { useEffect, useState } from "react";
import { compactFormat } from "@/lib/format-number";
import { OverviewCard } from "./card";
import * as icons from "./icons";
import { getDashboardStatistics, OverviewCards } from "@/services/dashboardService";

export function OverviewCardsGroup() {
  const [overviewData, setOverviewData] = useState<OverviewCards>({
    totalPegawai: 0,
    tenagaPendidik: 0,
    tenagaKependidikan: 0,
    unitKerja: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverviewData = async () => {
      try {
        const response = await getDashboardStatistics();
        if (response.success && response.data) {
          setOverviewData(response.data.overviewCards);
        }
      } catch (error) {
        console.error("Failed to fetch overview data:", error);
        // Keep dummy data as fallback
        setOverviewData({
          totalPegawai: 1250,
          tenagaPendidik: 850,
          tenagaKependidikan: 400,
          unitKerja: 12,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchOverviewData();
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4 2xl:gap-7.5">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4 2xl:gap-7.5">
      <OverviewCard
        label="Total Pegawai"
        data={{
          value: compactFormat(overviewData.totalPegawai),
        }}
        Icon={icons.Users}
      />

      <OverviewCard
        label="Tenaga Pendidik"
        data={{
          value: compactFormat(overviewData.tenagaPendidik),
        }}
        Icon={icons.Teacher}
      />

      <OverviewCard
        label="Tenaga Kependidikan"
        data={{
          value: compactFormat(overviewData.tenagaKependidikan),
        }}
        Icon={icons.Staff}
      />

      <OverviewCard
        label="Unit Kerja"
        data={{
          value: compactFormat(overviewData.unitKerja),
        }}
        Icon={icons.Building}
      />
    </div>
  );
}

