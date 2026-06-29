"use client";

import { SearchIcon } from "@/assets/icons";
import { cn } from "@/lib/utils";
import Link from "next/link";
import React, { useState, useEffect, useRef } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Column<T> = {
  key: string;
  label: string;
  render?: (item: T, index: number) => React.ReactNode;
  allowBreak?: boolean; // Untuk kolom yang boleh break jika teks panjang
  minWidth?: string; // Minimum width kolom (contoh: "min-w-[155px]")
  textAlign?: 'left' | 'center' | 'right'; // Alignment untuk header dan content
};

type DataTableProps<T> = {
  title?: string;
  columns: Column<T>[];
  data: T[];
  searchPlaceholder?: string;
  addButtonLabel?: string;
  addButtonHref?: string;
  onAddClick?: () => void;
  pageSize?: number;
  className?: string;
  enableResponsiveFont?: boolean; // New prop to enable responsive font sizing
};

export function DataTable<T extends Record<string, any>>({
  title,
  columns,
  data,
  searchPlaceholder = "Search...",
  addButtonLabel = "Tambah",
  addButtonHref,
  onAddClick,
  pageSize: defaultPageSize = 5,
  className,
  enableResponsiveFont = true,
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [fontSizeClass, setFontSizeClass] = useState("");
  const tableContainerRef = useRef<HTMLDivElement>(null);

  // Responsive font sizing logic
  useEffect(() => {
    if (!enableResponsiveFont) return;

    const updateFontSize = () => {
      if (!tableContainerRef.current) return;
      
      const containerWidth = tableContainerRef.current.offsetWidth;
      const tableElement = tableContainerRef.current.querySelector('table');
      if (!tableElement) return;
      
      const tableWidth = tableElement.scrollWidth;
      
      // If table is wider than container, reduce font size
      if (tableWidth > containerWidth) {
        const overflowRatio = tableWidth / containerWidth;
        if (overflowRatio > 2.0) {
          setFontSizeClass('text-[11px]');
        } else if (overflowRatio > 1.7) {
          setFontSizeClass('text-xs');
        } else if (overflowRatio > 1.4) {
          setFontSizeClass('text-[13px]');
        } else if (overflowRatio > 1.2) {
          setFontSizeClass('text-sm');
        } else {
          setFontSizeClass('text-[14px]');
        }
      } else {
        // Use larger font when there's plenty of space
        const spaceRatio = containerWidth / tableWidth;
        if (spaceRatio > 1.5) {
          setFontSizeClass('text-base');
        } else if (spaceRatio > 1.2) {
          setFontSizeClass('text-[15px]');
        } else {
          setFontSizeClass('text-sm');
        }
      }
    };

    updateFontSize();
    
    // Update on resize with debouncing
    let timeoutId: NodeJS.Timeout;
    const debouncedUpdate = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(updateFontSize, 150);
    };
    
    const resizeObserver = new ResizeObserver(debouncedUpdate);
    if (tableContainerRef.current) {
      resizeObserver.observe(tableContainerRef.current);
    }
    
    return () => {
      resizeObserver.disconnect();
      clearTimeout(timeoutId);
    };
  }, [enableResponsiveFont, columns, data]);

  // Filter data berdasarkan search term
  const filteredData = (data || []).filter((item) => {
    if (!searchTerm) return true;
    return Object.values(item).some((value) =>
      String(value).toLowerCase().includes(searchTerm.toLowerCase()),
    );
  });

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const startIndex = filteredData.length > 0 ? (currentPage - 1) * pageSize : 0;
  const endIndex = filteredData.length > 0 ? startIndex + pageSize : 0;
  const paginatedData = filteredData.length > 0 ? filteredData.slice(startIndex, endIndex) : [];

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages && filteredData.length > 0) {
      setCurrentPage(page);
    }
  };

  // Reset to page 1 if current page is invalid
  React.useEffect(() => {
    if (filteredData.length === 0) {
      setCurrentPage(1);
    } else if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [filteredData.length, totalPages, currentPage]);

  return (
    <div
      className={cn(
        "rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card min-w-0 max-w-full",
        className,
      )}
    >
      {/* Header dengan title, search, dan tombol tambah */}
      <div className="flex flex-col gap-4 border-b border-stroke px-7.5 py-4.5 dark:border-dark-6 sm:flex-row sm:items-center sm:justify-between">
        {title && (
          <h2 className="text-xl font-bold text-dark dark:text-white">
            {title}
          </h2>
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-4">
          {/* Search */}
          <div className="relative w-full sm:w-auto">
            <div className="absolute left-4 top-1/2 -translate-y-1/2">
              <SearchIcon className="text-dark-6" />
            </div>
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="h-[46px] w-full rounded border border-stroke bg-transparent pl-11 pr-4 outline-none focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary sm:w-[300px]"
            />
          </div>

          {/* Tombol Tambah */}
          {(addButtonHref || onAddClick) && (
            <>
              {addButtonHref ? (
                <Link
                  href={addButtonHref}
                  className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-white transition hover:bg-opacity-90"
                >
                  <span>+</span>
                  {addButtonLabel}
                </Link>
              ) : (
                <button
                  onClick={onAddClick}
                  className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-white transition hover:bg-opacity-90"
                >
                  <span>+</span>
                  {addButtonLabel}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Tabel */}
      <div className="w-full overflow-x-auto" ref={tableContainerRef}>
        <Table className={`w-full table-fixed ${fontSizeClass} transition-all duration-300 ease-in-out`}>
            <TableHeader>
              <TableRow className={`border-none bg-[#F7F9FC] dark:bg-dark-2 [&>th]:py-3 [&>th]:text-dark [&>th]:dark:text-white ${fontSizeClass} transition-all duration-300 ease-in-out`}>
                {columns.map((column) => (
                  <TableHead 
                    key={column.key} 
                    className={`xl:pl-7.5 ${column.minWidth ? column.minWidth : ''} ${fontSizeClass} transition-all duration-300 ease-in-out ${column.textAlign === 'center' ? 'text-center' : column.textAlign === 'right' ? 'text-right' : 'text-left'}`}
                    style={column.allowBreak ? {
                      wordBreak: 'normal', 
                      overflowWrap: 'break-word',
                      whiteSpace: 'normal'
                    } : { whiteSpace: 'nowrap' }}
                  >
                    <span className="font-semibold">{column.label}</span>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className={`text-center py-8 text-dark-6 ${fontSizeClass} transition-all duration-300 ease-in-out`}
                  >
                    Tidak ada data
                  </TableCell>
                </TableRow>
              ) : (
                paginatedData.map((item, index) => (
                  <TableRow
                    key={index}
                    className="border-[#eee] dark:border-dark-3 transition-all duration-300 ease-in-out"
                  >
                    {columns.map((column) => (
                      <TableCell
                        key={column.key}
                        className={`xl:pl-7.5 py-3 align-middle ${column.minWidth ? column.minWidth : ''} ${fontSizeClass} transition-all duration-300 ease-in-out ${column.textAlign === 'center' ? 'text-center' : column.textAlign === 'right' ? 'text-right' : 'text-left'}`}
                        style={column.allowBreak ? {
                          wordBreak: 'normal', 
                          overflowWrap: 'break-word',
                          hyphens: 'auto',
                          minWidth: 0
                        } : { whiteSpace: 'nowrap' }}
                      >
                        {column.render
                          ? column.render(item, startIndex + index)
                          : item[column.key]}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col gap-4 border-t border-stroke px-8 py-5 dark:border-dark-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-dark-6 dark:text-dark-6">
              Show
            </span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="h-8 min-w-[60px] rounded border border-stroke bg-transparent px-2 text-sm outline-none focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="text-sm font-medium text-dark-6 dark:text-dark-6">
              entries
            </span>
          </div>
          <div className="text-sm font-medium text-dark-6 dark:text-dark-6">
            {filteredData.length > 0 ? (
              <>
                Showing {startIndex + 1} to {Math.min(endIndex, filteredData.length)}{" "}
                of {filteredData.length} entries
              </>
            ) : (
              <>Showing 0 to 0 of 0 entries</>
            )}
          </div>
        </div>

        {filteredData.length > 0 && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1 || filteredData.length === 0}
              className={cn(
                "flex h-8 min-w-[80px] items-center justify-center rounded px-3 text-sm font-medium transition",
                currentPage === 1 || filteredData.length === 0
                  ? "cursor-not-allowed text-dark-6 opacity-50 dark:text-dark-6"
                  : "cursor-pointer text-dark-5 hover:bg-primary hover:text-white dark:text-dark-6 dark:hover:bg-primary dark:hover:text-white"
              )}
            >
              Previous
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={cn(
                    "flex h-8 w-8 cursor-pointer items-center justify-center rounded text-sm font-medium transition hover:bg-primary hover:text-white dark:text-dark-6 dark:hover:bg-primary dark:hover:text-white",
                    currentPage === page
                      ? "bg-primary text-white"
                      : "text-dark-5",
                  )}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages || filteredData.length === 0}
              className={cn(
                "flex h-8 min-w-[60px] items-center justify-center rounded px-3 text-sm font-medium transition",
                currentPage === totalPages || filteredData.length === 0
                  ? "cursor-not-allowed text-dark-6 opacity-50 dark:text-dark-6"
                  : "cursor-pointer text-dark-5 hover:bg-primary hover:text-white dark:text-dark-6 dark:hover:bg-primary dark:hover:text-white"
              )}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

