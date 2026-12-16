"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  className?: string;
  showPageSizeSelector?: boolean;
}

/**
 * Generate visible page numbers with ellipsis
 */
function getPageNumbers(currentPage: number, totalPages: number): (number | string)[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  // If current page is close to the start
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "...", totalPages];
  }

  // If current page is close to the end
  if (currentPage >= totalPages - 3) {
    return [1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }

  // If current page is somewhere in the middle
  return [
    1,
    "...",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "...",
    totalPages,
  ];
}

/**
 * Page Size / Max Items per page selector
 */
export function PageSizeSelector({
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [8, 12, 16, 24],
  className,
}: {
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  pageSizeOptions?: number[];
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <span className="text-xs sm:text-sm font-medium whitespace-nowrap">Items per page:</span>
      <Select
        value={String(pageSize)}
        onValueChange={(val) => onPageSizeChange(Number(val))}
      >
        <SelectTrigger className="h-8 w-[72px] bg-background border-border text-xs font-semibold cursor-pointer">
          <SelectValue placeholder={String(pageSize)} />
        </SelectTrigger>
        <SelectContent align="end" className="min-w-[5rem]">
          {pageSizeOptions.map((opt) => (
            <SelectItem key={opt} value={String(opt)} className="text-xs cursor-pointer">
              {opt}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/**
 * Items count / range display
 */
export function PaginationRange({
  currentPage,
  pageSize,
  totalItems,
  className,
}: {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  className?: string;
}) {
  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <p className={cn("text-xs sm:text-sm text-muted-foreground font-medium", className)}>
      Showing <span className="text-foreground font-semibold">{startItem}–{endItem}</span> of{" "}
      <span className="text-foreground font-semibold">{totalItems}</span> items
    </p>
  );
}

/**
 * Main Pagination Controls (buttons + numbers)
 */
export function PaginationControls({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  const pageNumbers = getPageNumbers(currentPage, totalPages);

  return (
    <nav
      role="navigation"
      aria-label="Pagination Navigation"
      className={cn("flex items-center gap-1 sm:gap-1.5", className)}
    >
      {/* First Page Button */}
      <Button
        variant="outline"
        size="icon-sm"
        onClick={() => onPageChange(1)}
        disabled={currentPage <= 1}
        title="First Page"
        className="hidden sm:inline-flex cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <ChevronsLeft className="h-4 w-4" />
      </Button>

      {/* Previous Button */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="cursor-pointer gap-1 px-2.5 sm:px-3 text-xs sm:text-sm disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="hidden sm:inline">Previous</span>
      </Button>

      {/* Page Numbers */}
      <div className="flex items-center gap-1 sm:gap-1.5">
        {pageNumbers.map((pageNum, index) => {
          if (pageNum === "...") {
            return (
              <span
                key={`ellipsis-${index}`}
                className="px-1.5 sm:px-2 py-1 text-xs sm:text-sm text-muted-foreground select-none"
              >
                …
              </span>
            );
          }

          const page = Number(pageNum);
          const isActive = page === currentPage;

          return (
            <Button
              key={page}
              variant={isActive ? "default" : "outline"}
              size="icon-sm"
              onClick={() => onPageChange(page)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "h-8 w-8 text-xs sm:text-sm font-medium transition-all cursor-pointer",
                isActive
                  ? "bg-cyellow text-white shadow-xs font-semibold hover:bg-cyellow/90 hover:text-white"
                  : "hover:bg-accent hover:text-accent-foreground border-border"
              )}
            >
              {page}
            </Button>
          );
        })}
      </div>

      {/* Next Button */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="cursor-pointer gap-1 px-2.5 sm:px-3 text-xs sm:text-sm disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="h-4 w-4" />
      </Button>

      {/* Last Page Button */}
      <Button
        variant="outline"
        size="icon-sm"
        onClick={() => onPageChange(totalPages)}
        disabled={currentPage >= totalPages}
        title="Last Page"
        className="hidden sm:inline-flex cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <ChevronsRight className="h-4 w-4" />
      </Button>
    </nav>
  );
}

/**
 * Complete Full-Featured Pagination Bar (Bottom layout)
 */
export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  pageSizeOptions = [8, 12, 16, 24],
  onPageChange,
  onPageSizeChange,
  className,
  showPageSizeSelector = true,
}: PaginationProps) {
  if (totalItems === 0) return null;

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-border/60",
        className
      )}
    >
      {/* Range Info */}
      <PaginationRange
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={totalItems}
      />

      {/* Navigation Buttons */}
      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />

      {/* Page Size Selector */}
      {showPageSizeSelector && (
        <PageSizeSelector
          pageSize={pageSize}
          onPageSizeChange={onPageSizeChange}
          pageSizeOptions={pageSizeOptions}
        />
      )}
    </div>
  );
}
