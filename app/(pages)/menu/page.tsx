import { redirect } from "next/navigation";
import { getMenuCategories } from "@/lib/api/server-api";
import { appendSearchParams } from "@/lib/reservation-query";

interface MenuPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function Menu({ searchParams }: MenuPageProps) {
  const resolvedSearchParams = await searchParams;
  const reservationId =
    typeof resolvedSearchParams?.reservation_id === "string"
      ? resolvedSearchParams.reservation_id
      : undefined;
  const reservationKey =
    typeof resolvedSearchParams?.key === "string"
      ? resolvedSearchParams.key
      : undefined;

  const foodMenu = await getMenuCategories(reservationId, reservationKey);

  // Prioritize drinks category
  const drinksCategory = foodMenu?.find(
    (item: any) =>
      item?.slug === "drink" ||
      item?.slug === "drinks" ||
      item?.name?.toLowerCase() === "drinks" ||
      item?.name?.toLowerCase() === "drink"
  );

  if (drinksCategory?.slug && Number(drinksCategory?.items_count || 0) > 0) {
    redirect(appendSearchParams(`/menu/${drinksCategory.slug}`, resolvedSearchParams));
  }

  if (drinksCategory?.slug) {
    redirect(appendSearchParams(`/menu/${drinksCategory.slug}`, resolvedSearchParams));
  }

  const firstAvailable = foodMenu?.find(
    (item: any) => Number(item?.items_count || 0) > 0
  );

  if (firstAvailable?.slug) {
    redirect(appendSearchParams(`/menu/${firstAvailable.slug}`, resolvedSearchParams));
  }

  if (foodMenu?.[0]?.slug) {
    redirect(appendSearchParams(`/menu/${foodMenu[0].slug}`, resolvedSearchParams));
  }

  return (
    <div className="text-center py-20 text-muted-foreground">
      No category available
    </div>
  );
}
