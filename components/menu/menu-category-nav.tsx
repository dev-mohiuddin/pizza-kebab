"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import MenuFoodItemButton, {
  FoodItemButtonSkeleton as MenuFoodItemButtonSkeleton,
} from "@/components/common/food-item-button";
import ReservationFoodItemButton, {
  FoodItemButtonSkeleton as ReservationFoodItemButtonSkeleton,
} from "@/components/reservation/food-item-button";
import { getMenuCategories } from "@/lib/api/server-api";

export default function MenuCategoryNav({
  variant,
}: {
  variant: "menu" | "reservation";
}) {
  const searchParams = useSearchParams();
  const reservationId = searchParams.get("reservation_id");
  const reservationKey = searchParams.get("key");
  const [categories, setCategories] = useState<any[] | null>(null);

  const FoodItemButton =
    variant === "reservation" ? ReservationFoodItemButton : MenuFoodItemButton;
  const FoodItemButtonSkeleton =
    variant === "reservation"
      ? ReservationFoodItemButtonSkeleton
      : MenuFoodItemButtonSkeleton;

  useEffect(() => {
    let cancelled = false;

    getMenuCategories(reservationId, reservationKey).then((items) => {
      if (!cancelled) setCategories(items || []);
    });

    return () => {
      cancelled = true;
    };
  }, [reservationId, reservationKey]);

  if (!categories) {
    return (
      <div className="flex flex-wrap justify-center gap-3 md:gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <FoodItemButtonSkeleton key={i} />
        ))}
      </div>
    );
  }

  const visibleCategories = categories.filter(
    (foodItem: any) => Number(foodItem?.items_count || 0) > 0,
  );

  if (visibleCategories.length === 0) {
    return (
      <div className="text-center py-4 text-muted-foreground text-sm">
        No menu categories available at the moment.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap justify-center gap-3 md:gap-4">
      {visibleCategories.map((foodItem: any) => (
        <FoodItemButton key={foodItem?.id} foodItem={foodItem} />
      ))}
    </div>
  );
}
