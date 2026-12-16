import React from "react";
import { redirect } from "next/navigation";
import { getMenuCategories, getMenuItemsByMenuId } from "@/lib/api/server-api";
import MenuWithSearch from "@/components/menu/menu-with-search";

interface FoodItemPageProps {
  params: Promise<{
    category: string;
  }>;
}

export default async function Page({ params }: FoodItemPageProps) {
  const { category } = await params;

  const categories = (await getMenuCategories()) || [];

  const currentCategory = categories.find((item: any) => item?.slug === category);
  const currentCategoryHasItems = Number(currentCategory?.items_count || 0) > 0;

  const visibleCategories = categories.filter(
    (item: any) => Number(item?.items_count || 0) > 0
  );

  // If the accessed category has 0 items and there are other categories with items,
  // redirect to the first category that has items
  if (!currentCategoryHasItems && visibleCategories.length > 0 && visibleCategories[0].slug !== category) {
    redirect(`/menu/${visibleCategories[0].slug}`);
  }

  const firstMenuItemId = currentCategory?.id;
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
