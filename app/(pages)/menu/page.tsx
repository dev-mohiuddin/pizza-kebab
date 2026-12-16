
import { redirect } from "next/navigation";
import { getMenuCategories } from "@/lib/api/server-api";

export default async function Menu() {
  const foodMenu = await getMenuCategories();

  // Prioritize drinks category
  const drinksCategory = foodMenu?.find(
    (item: any) =>
      item?.slug === "drink" ||
      item?.slug === "drinks" ||
      item?.name?.toLowerCase() === "drinks" ||
      item?.name?.toLowerCase() === "drink"
  );

  if (drinksCategory?.slug && Number(drinksCategory?.items_count || 0) > 0) {
    redirect(`/menu/${drinksCategory.slug}`);
  }

  if (drinksCategory?.slug) {
    redirect(`/menu/${drinksCategory.slug}`);
  }

  const firstAvailable = foodMenu?.find(
    (item: any) => Number(item?.items_count || 0) > 0
  );

  if (firstAvailable?.slug) {
    redirect(`/menu/${firstAvailable.slug}`);
  }

  if (foodMenu?.[0]?.slug) {
    redirect(`/menu/${foodMenu[0].slug}`);
  }

  redirect("/");
}

