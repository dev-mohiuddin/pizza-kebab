"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Utensils } from "lucide-react";
import { categoryIconMap } from "@/public/constants";
import { Skeleton } from "@/components/ui/skeleton";

export const FoodItemButtonSkeleton = () => (
  <div
    role="status"
    aria-hidden
    className="flex items-center gap-3 px-6 py-2 rounded-full border bg-muted/5 w-max"
  >
    <Skeleton className="w-5 h-5 rounded-sm" />

    <div className="flex flex-col items-start leading-none">
      <Skeleton className="h-4 w-28 rounded-md" />
      <Skeleton className="h-3 w-18 rounded-md mt-1" />
    </div>
  </div>
);

const FoodItemButton = ({ foodItem }: { foodItem: any }) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (Number(foodItem?.items_count || 0) <= 0) {
    return null;
  }

  const active = pathname === `/reservation/${foodItem.slug}`;
  const icon = categoryIconMap[foodItem.slug] || (
    <Utensils className="w-4 h-4" />
  );

  // Preserve query parameters when navigating to a different category
  const queryString = searchParams.toString();
  const href = queryString 
    ? `/reservation/${foodItem?.slug}?${queryString}`
    : `/reservation/${foodItem?.slug}`;

  return (
    <Link href={href}>
      <div
        className={`
          flex items-center gap-3 px-6 py-2 rounded-full border cursor-pointer transition-all
          ${
            active
              ? "bg-cyellow text-white border-cyellow"
              : "bg-background text-foreground border-border hover:bg-accent hover:text-accent-foreground"
          }
        `}
      >
        {icon}
        <div className="flex flex-col items-start leading-none">
          <span className="text-sm font-medium">{foodItem?.name}</span>
          <span
            className={`text-[10px] ${
              active ? "text-white/80" : "text-muted-foreground"
            }`}
          >
            {foodItem?.items_count}
            {foodItem?.items_count === 1 ? " item" : " items"}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default FoodItemButton;
