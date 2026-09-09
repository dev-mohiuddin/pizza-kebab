import React from "react";
import { foodMenu } from "@/public/constants";
import { getMenuItemsByMenuId } from "@/lib/api/server-api";
import MenuWithSearch from "@/components/reservation/menu-with-search";

interface FoodItemPageProps {
  params: Promise<{
    category: string;
  }>;
  searchParams: Promise<Record<string, string | string[]>>;
}

export default async function Page({ params, searchParams }: FoodItemPageProps) {
  const { category } = await params;
  const resolvedSearchParams = await searchParams;

  const menuItems = foodMenu.filter((item) => item?.slug === category);
  const firstMenuItemId = menuItems?.[0]?.id;

  const reservationId = resolvedSearchParams?.reservation_id;
  const reservationKey = resolvedSearchParams?.key;


  const menuDataPromise = getMenuItemsByMenuId(firstMenuItemId, reservationId, reservationKey);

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
