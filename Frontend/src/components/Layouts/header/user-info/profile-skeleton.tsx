"use client";

import { cn } from "@/lib/utils";

interface ProfileSkeletonProps {
  className?: string;
}

export function ProfileSkeleton({ className }: ProfileSkeletonProps) {
  return (
    <div className={cn("animate-pulse", className)}>
      <div className="flex items-center gap-3">
        <div className="size-12 rounded-full bg-gray-300 dark:bg-gray-600"></div>
        <div className="hidden space-y-1 md:block">
          <div className="h-4 w-24 rounded bg-gray-300 dark:bg-gray-600"></div>
          <div className="h-3 w-32 rounded bg-gray-300 dark:bg-gray-600"></div>
        </div>
      </div>
    </div>
  );
}
