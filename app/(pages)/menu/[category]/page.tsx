import React from "react";
import { foodMenu } from "@/public/constants";
import { getMenuItemsByMenuId } from "@/lib/api/server-api";
import MenuWithSearch from "@/components/menu/menu-with-search";

interface FoodItemPageProps {
  params: Promise<{
    category: string;
  }>;
}

export default async function Page({ params }: FoodItemPageProps) {
  const { category } = await params;

  const menuItems = foodMenu.filter((item) => item?.slug === category);
  const firstMenuItemId = menuItems?.[0]?.id;

  const menuDataPromise = getMenuItemsByMenuId(firstMenuItemId);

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
