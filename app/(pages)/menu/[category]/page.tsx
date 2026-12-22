import React from "react";
import { redirect } from "next/navigation";
import { getMenuCategories, getMenuItemsByMenuId } from "@/lib/api/server-api";
import MenuWithSearch from "@/components/menu/menu-with-search";
import { appendSearchParams } from "@/lib/reservation-query";

interface FoodItemPageProps {
  params: Promise<{
    category: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function Page({ params, searchParams }: FoodItemPageProps) {
  const { category } = await params;
  const resolvedSearchParams = await searchParams;
  const reservationId =
    typeof resolvedSearchParams?.reservation_id === "string"
      ? resolvedSearchParams.reservation_id
      : undefined;
  const reservationKey =
    typeof resolvedSearchParams?.key === "string"
      ? resolvedSearchParams.key
      : undefined;

  const categories = (await getMenuCategories(reservationId, reservationKey)) || [];

  if (categories.length === 0) {
    redirect(appendSearchParams("/menu", resolvedSearchParams));
  }

  const currentCategory = categories.find((item: any) => item?.slug === category);
  const currentCategoryHasItems = Number(currentCategory?.items_count || 0) > 0;

  const visibleCategories = categories.filter(
    (item: any) => Number(item?.items_count || 0) > 0
  );

  // If the accessed category has 0 items and there are other categories with items,
  // redirect to the first category that has items
  if (!currentCategoryHasItems && visibleCategories.length > 0 && visibleCategories[0].slug !== category) {
    redirect(appendSearchParams(`/menu/${visibleCategories[0].slug}`, resolvedSearchParams));
  }

  const firstMenuItemId = currentCategory?.id;
  const menuDataPromise = getMenuItemsByMenuId(
    firstMenuItemId,
    reservationId,
    reservationKey,
  );

  return (
    <div>
      <MenuWithSearch 
        menuDataPromise={menuDataPromise} 
        category={category} 
        menuItemId={firstMenuItemId}
      />
    </div>
  );
}
