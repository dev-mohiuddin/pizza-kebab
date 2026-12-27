"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import ProductCard from "../common/product-card";
import { MotionDiv } from "@/components/ui/motion";
import { fadeIn } from "@/lib/animation-variants";
import Pagination, { PageSizeSelector, PaginationRange } from "../common/pagination";
import { filterVariantsForChannel } from "@/lib/utils";

export default function MenuItem({ foodItems }: { foodItems: any | null }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const containerRef = useRef<HTMLDivElement>(null);

  const flattenedFoodItems = useMemo(() => {
    if (!foodItems) return [];

    return foodItems.flatMap((item: any) => {
      if (item.variants && item.variants.length > 0) {
        return filterVariantsForChannel(item.variants, "online").map((variant: any) => ({
          ...item,
          selectedVariant: variant,
          uniqueKey: `item-${item.id}-variant-${variant.id}`,
        }));
      }
      return [
        {
          ...item,
          selectedVariant: null,
          uniqueKey: `item-${item.id}`,
        },
      ];
    });
  }, [foodItems]);

  // Reset page to 1 whenever foodItems changes (category switch or search input)
  useEffect(() => {
    setCurrentPage(1);
  }, [foodItems]);

  const totalItems = flattenedFoodItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  // Ensure currentPage doesn't exceed totalPages if total items shrink
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;
    return flattenedFoodItems.slice(startIndex, startIndex + pageSize);
  }, [flattenedFoodItems, safeCurrentPage, pageSize]);

  const scrollToTop = () => {
    if (containerRef.current) {
      const topOffset = containerRef.current.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: topOffset, behavior: "smooth" });
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    scrollToTop();
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
    scrollToTop();
  };

  return (
    <main ref={containerRef} className="w-full min-h-[60vh] bg-background text-foreground pt-2 pb-12">
      {/* Top Toolbar: Range text and Items per page selector */}
      {totalItems > 0 && (
        <div className="flex items-center justify-between gap-4 pb-4 mb-2 border-b border-border/50">
          <PaginationRange
            currentPage={safeCurrentPage}
            pageSize={pageSize}
            totalItems={totalItems}
          />
          <PageSizeSelector
            pageSize={pageSize}
            onPageSizeChange={handlePageSizeChange}
            pageSizeOptions={[8, 12, 16, 24]}
          />
        </div>
      )}

      {/* Food Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
        {paginatedItems && paginatedItems.length > 0 ? (
          paginatedItems.map((flattenedItem: any) => (
            <ProductCard
              key={flattenedItem.uniqueKey}
              foodItem={flattenedItem}
            />
          ))
        ) : (
          <MotionDiv 
            key="no-items"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="col-span-full text-center py-20 text-muted-foreground"
          >
            No items available in this category.
          </MotionDiv>
        )}
      </div>

      {/* Bottom Pagination Controls */}
      {totalItems > 0 && (
        <Pagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          pageSizeOptions={[8, 12, 16, 24]}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          className="mt-8"
        />
      )}
    </main>
  );
}
