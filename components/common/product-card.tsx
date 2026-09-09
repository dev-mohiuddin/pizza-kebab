"use client";

import { Card, CardContent } from "@/components/ui/card";
import InfoButton from "../menu/info-details-dialog";
import CustomizeButton from "../menu/customize-details-dialog";
import Image from "next/image";
import { Button } from "../ui/button";
import AddToCartButton from "../menu/add-to-cart-button";
import { formatLabel } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { MotionDiv } from "@/components/ui/motion";
import { foodItemVariant } from "@/lib/animation-variants";
import { foodPlaceholder } from "@/public";

export const ProductCardSkeleton = () => {
  return (
    <Card className="overflow-hidden p-0 border-border/60 bg-card shadow-sm rounded-3xl h-full">
      <CardContent className="p-4 flex flex-col gap-3 h-full">
        {/* Title Skeleton */}
        <div className="flex justify-center mb-1">
          <Skeleton className="h-7 w-3/4 rounded-md" />
        </div>

        {/* Image Placeholder Skeleton */}
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-muted/20">
          <Skeleton className="w-full h-full" />

          {/* Top-Left Badge Skeleton */}
          <div className="absolute top-2 left-2">
            <Skeleton className="w-6 h-6 rounded-sm opacity-80" />
          </div>

          {/* Top-Right Button Skeleton */}
          <div className="absolute top-2 right-2">
            <Skeleton className="w-5 h-5 rounded-full opacity-80" />
          </div>

          {/* Bottom-Left Badge Skeleton */}
          <div className="absolute bottom-2 left-2">
            <Skeleton className="w-16 h-5 rounded-sm opacity-80" />
          </div>

          {/* Bottom-Right Badge Skeleton */}
          <div className="absolute bottom-2 right-2">
            <Skeleton className="w-14 h-5 rounded-sm opacity-80" />
          </div>
        </div>

        {/* Variant and Price Skeleton */}
        <div className="flex items-center justify-between mt-1">
          <Skeleton className="h-4 w-24 rounded-md" />
          <Skeleton className="h-7 w-16 rounded-md" />
        </div>

        {/* Allergens Skeleton */}
        <div className="flex gap-2">
          <Skeleton className="w-7 h-7 rounded-full" />
          <Skeleton className="w-7 h-7 rounded-full" />
          <Skeleton className="w-7 h-7 rounded-full" />
        </div>

        {/* Buttons Skeleton */}
        <div className="flex justify-between items-center gap-4 mt-auto">
          <Skeleton className="h-10 flex-1 rounded-lg" />
          <Skeleton className="h-10 flex-1 rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
};

export const MenuSkeleton = () => (
  <div className="py-10">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  </div>
);

const ProductCard = ({ foodItem }: { foodItem: any }) => {
  const variant = foodItem?.selectedVariant;
  const displayName = variant ? `${foodItem?.name}` : foodItem?.name;
  const calorie = variant ? variant.calorie_amount : foodItem?.calorie || "0";
  const price = variant
    ? variant.out_price
    : foodItem?.price || foodItem?.out_price || "0";

  return (
    <MotionDiv
      variants={foodItemVariant}
      whileHover="hover"
      layout
      className="h-full"
    >
      <Card className="overflow-hidden p-0 border-border/60 bg-card hover:border-cyellow/40 shadow-sm hover:shadow-pizza transition-all duration-300 rounded-3xl relative z-0 h-full flex flex-col">
        <CardContent className="p-4 flex flex-col gap-3">
          <h3 className="text-center font-black uppercase tracking-wide text-foreground group-hover:text-cyellow transition-colors text-base line-clamp-1">{displayName}</h3>

          <div className="relative w-full aspect-video rounded-2xl overflow-hidden group border border-border/40 bg-muted/20">
            <Image
              src={foodItem?.file_manager_url || foodPlaceholder.src}
              alt={foodItem?.name || "Food Item"}
              fill
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 33vw"
              priority={false}
            />

            {foodItem?.alcohol_percentage == 0 && (
              <div className="absolute top-2 left-2 bg-black/70 text-cyellow text-[11px] font-black w-7 h-7 flex items-center justify-center rounded-lg border border-cyellow/40 shadow-sm">
                H
              </div>
            )}

            <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-cyellow/40">
              <InfoButton foodItem={foodItem} />
            </div>

            <div className="absolute bottom-2 left-2 bg-black/70 text-cyellow px-2.5 py-1 text-[11px] rounded-lg font-bold border border-white/10 backdrop-blur-md">
              {calorie} Kcal
            </div>
            {foodItem?.alcohol_percentage ? (
              <div className="absolute bg-black/70 bottom-2 right-2 px-2 py-0.5 text-cyellow text-[12px] rounded-sm font-medium">
                {foodItem?.alcohol_percentage || "0"} % Alc
              </div>
            ) : (
              <div className="absolute bg-black/70 bottom-2 right-2 px-2 py-0.5 text-cyellow text-[12px] rounded-sm font-medium">
                {formatLabel(foodItem?.spice_level) || "Mild"}
              </div>
            )}
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-sm font-medium text-muted-foreground capitalize">
              {variant ? variant.name : "Regular"}
            </span>

            {foodItem?.combo_items ? (
              <div>
                <span className="text-lg font-bold text-cyellow">
                  ${foodItem?.discount_price}
                </span>
                <small className="ml-1 line-through">${price}</small>
              </div>
            ) : (
              <span className="text-lg font-bold text-cyellow">${price}</span>
            )}
          </div>

          {/* Allergens Logic */}
          {foodItem?.allergens?.length > 0 && (
            <div className="flex gap-1.5">
              {foodItem?.allergens?.map((allergen: any) => (
                <span
                  key={allergen?.id}
                  className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[12px] font-bold"
                >
                  {allergen?.short_name}
                </span>
              ))}
            </div>
          )}

          <div className="flex justify-between items-center gap-5">
            <div className="w-full">
              <AddToCartButton foodItem={foodItem} />
            </div>
            {!foodItem?.combo_items && (
              <div className="w-full">
                <CustomizeButton foodItem={foodItem} />
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </MotionDiv>
  );
};

export default ProductCard;
