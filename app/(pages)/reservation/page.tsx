import { redirect } from "next/navigation";
import { getMenuCategories } from "@/lib/api/server-api";

interface ReservationPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ReservationPage({ searchParams }: ReservationPageProps) {
  const resolvedParams = await searchParams;
  const reservationId =
    typeof resolvedParams?.reservation_id === "string"
      ? resolvedParams.reservation_id
      : undefined;
  const reservationKey =
    typeof resolvedParams?.key === "string" ? resolvedParams.key : undefined;

  const foodMenu = await getMenuCategories(reservationId, reservationKey);
  const firstAvailable = foodMenu?.find(
    (item: any) => Number(item?.items_count || 0) > 0
  );

  const targetCategory = firstAvailable?.slug || foodMenu?.[0]?.slug;

  if (!targetCategory) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        No category available
      </div>
    );
  }

  const queryParams = new URLSearchParams();
  if (resolvedParams) {
    Object.entries(resolvedParams).forEach(([key, value]) => {
      if (typeof value === "string") {
        queryParams.set(key, value);
      } else if (Array.isArray(value)) {
        value.forEach((v) => queryParams.append(key, v));
      }
    });
  }

  const queryString = queryParams.toString();
  const targetPath = queryString
    ? `/reservation/${targetCategory}?${queryString}`
    : `/reservation/${targetCategory}`;

  redirect(targetPath);
}
