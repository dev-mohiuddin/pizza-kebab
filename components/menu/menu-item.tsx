import { useMemo } from "react";
import ProductCard from "../common/product-card";
import { MotionDiv } from "@/components/ui/motion";
import { fadeIn } from "@/lib/animation-variants";

export default function MenuItem({ foodItems }: { foodItems: any | null }) {
  const flattenedFoodItems = useMemo(() => {
    if (!foodItems) return [];

    return foodItems.flatMap((item: any) => {
      if (item.variants && item.variants.length > 0) {
        return item.variants.map((variant: any) => ({
          ...item,
          selectedVariant: variant,
          uniqueKey: `item-${item.id}-variant-${variant.id}`,
        }));
      }
      return [
        {
          ...item,
          selectedVariant: null,
          uniqueKey: `item-${item.id}`,
        },
      ];
    });
  }, [foodItems]);

  return (
    <main className="w-full min-h-screen bg-background text-foreground pt-5 pb-10">
      <div 
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        {/* <AnimatePresence mode="popLayout"> */}
        {flattenedFoodItems && flattenedFoodItems?.length > 0 ? (
          flattenedFoodItems.map((flattenedItem: any) => (
            <ProductCard
              key={flattenedItem.uniqueKey}
              foodItem={flattenedItem}
            />
          ))
        ) : (
          <MotionDiv 
            key="no-items"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="col-span-full text-center mt-20 text-muted-foreground"
          >
            No items available in this category.
          </MotionDiv>
        )}
        {/* </AnimatePresence> */}
      </div>
    </main>
  );
}
