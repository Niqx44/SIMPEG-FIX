"use client";

import { cn } from "@/lib/utils";
import React, { createContext, useContext, useState } from "react";

type TabsContextType = {
  value: string;
  onValueChange: (value: string) => void;
  variant?: "styleOne" | "styleTwo" | "styleThree";
};

const TabsContext = createContext<TabsContextType | null>(null);

function useTabsContext() {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error("Tabs components must be used within Tabs");
  }
  return context;
}

type TabsProps = {
  defaultValue: string;
  children: React.ReactNode;
  variants?: "styleOne" | "styleTwo" | "styleThree";
  className?: string;
};

export function Tabs({
  defaultValue,
  children,
  variants = "styleOne",
  className,
}: TabsProps) {
  const [value, setValue] = useState(defaultValue);

  return (
    <TabsContext.Provider
      value={{ value, onValueChange: setValue, variant: variants }}
    >
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}

type TabListProps = {
  children: React.ReactNode;
  className?: string;
};

export function TabList({ children, className }: TabListProps) {
  const { variant } = useTabsContext();

  const baseStyles = "flex border-b border-stroke dark:border-dark-3";
  const variantStyles = {
    styleOne: "",
    styleTwo: "",
    styleThree: "gap-10",
  };

  return (
    <div className={cn(baseStyles, variantStyles[variant || "styleOne"], className)}>
      {children}
    </div>
  );
}

type TabTriggerProps = {
  value: string;
  children: React.ReactNode;
  className?: string;
};

export function TabTrigger({ value, children, className }: TabTriggerProps) {
  const { value: selectedValue, onValueChange, variant } = useTabsContext();
  const isActive = selectedValue === value;

  const baseStyles =
    "px-4 py-3 text-sm font-medium transition-colors border-b-2 border-transparent";
  const variantStyles = {
    styleOne: cn(
      isActive
        ? "border-primary text-primary"
        : "text-dark-6 hover:text-dark dark:text-dark-6 dark:hover:text-white"
    ),
    styleTwo: cn(
      isActive
        ? "border-primary text-primary"
        : "text-dark-6 hover:text-dark dark:text-dark-6 dark:hover:text-white"
    ),
    styleThree: cn(
      isActive
        ? "border-primary text-primary"
        : "text-dark-6 hover:text-dark dark:text-dark-6 dark:hover:text-white"
    ),
  };

  return (
    <button
      type="button"
      onClick={() => onValueChange(value)}
      className={cn(
        baseStyles,
        variantStyles[variant || "styleOne"],
        className
      )}
    >
      {children}
    </button>
  );
}

type TabContentProps = {
  value: string;
  children: React.ReactNode;
  className?: string;
};

export function TabContent({ value, children, className }: TabContentProps) {
  const { value: selectedValue } = useTabsContext();

  if (selectedValue !== value) return null;

  return <div className={className}>{children}</div>;
}
