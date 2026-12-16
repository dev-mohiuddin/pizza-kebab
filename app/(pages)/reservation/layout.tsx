import React, { ReactNode, Suspense } from "react";
import FoodItemButton, {
  FoodItemButtonSkeleton,
} from "@/components/reservation/food-item-button";
import { getMenuCategories } from "@/lib/api/server-api";

export const metadata = {
  title: "Menu | Ammanah Restaurant",
  description:
    "Explore our delicious menu at Ammanah Restaurant. Fresh meals, drinks, desserts, and more. Order online for fast delivery.",
  keywords:
    "ammanah, restaurant, menu, food, drinks, pizza, burger, dessert, online order, delivery, fresh meals",
  openGraph: {
    title: "Menu | Ammanah Restaurant",
    description:
      "Discover the best dishes and drinks at Ammanah Restaurant. Order online and enjoy fresh food delivered to your door.",
    url: "https://amaanah.uk/menu",
    images: [
      {
        url: "/images/about-bg.jpg",
        width: 1200,
        height: 630,
        alt: "Ammanah Restaurant Menu",
      },
    ],
    type: "website",
  },
};

interface MenuLayoutProps {
  children: ReactNode;
}

export default async function MenuLayout({
  children,
}: MenuLayoutProps) {
  const reservationId = undefined;
  const reservationKey = undefined;
  
  const foodMenu = await getMenuCategories(reservationId, reservationKey);
  const visibleCategories =
    foodMenu?.filter((foodItem: any) => Number(foodItem?.items_count || 0) > 0) ?? [];

  return (
    <div className="w-full min-h-screen bg-background text-foreground">
      <div className="py-10">
        <div className="container mx-auto px-4 md:px-8 max-w-7xl space-y-12 mt-16">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold tracking-tight"></h1>
            <p className="text-muted-foreground text-sm md:text-base">
              A curated selection of dishes designed to tantalize your taste
              buds
            </p>
          </div>
          {/* Categories Navigation */}
          <Suspense
            fallback={
              <div className="flex flex-wrap justify-center gap-3 md:gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  // eslint-disable-next-line react/jsx-key
                  <FoodItemButtonSkeleton key={i} />
                ))}
              </div>
            }
          >
            {visibleCategories.length > 0 ? (
              <div className="flex flex-wrap justify-center gap-3 md:gap-4">
                {visibleCategories.map((foodItem: any) => (
                  <FoodItemButton
                    key={foodItem?.id}
                    foodItem={foodItem}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground text-sm">
                No menu categories available at the moment.
              </div>
            )}
          </Suspense>

          {/* Child Route Content */}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
