"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Card, CardContent } from "@/components/ui/card";
import InfoButton from "../menu/info-details-dialog";
import CustomizeButton from "../menu/customize-details-dialog";
import Image from "next/image";
import AddToCartButton from "../menu/add-to-cart-button";
import { formatLabel, formatCurrency } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { MotionDiv } from "@/components/ui/motion";
import { foodItemVariant } from "@/lib/animation-variants";

export const ProductCardSkeleton = ({ showImage = false }: { showImage?: boolean }) => {
  if (!showImage) {
    return (
      <Card className="overflow-hidden p-0 border-border bg-card dark:bg-cblack shadow-sm h-full rounded-xl">
        <CardContent className="p-3.5 sm:p-4 flex flex-col justify-between h-full gap-2.5">
          {/* Title and info skeleton */}
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-5 w-3/4 rounded-md" />
            <Skeleton className="h-6 w-6 rounded-full" />
          </div>

          {/* Badges skeleton */}
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-12 rounded" />
            <Skeleton className="h-4 w-16 rounded" />
            <Skeleton className="h-4 w-14 rounded" />
          </div>

          {/* Variant & Price skeleton */}
          <div className="flex items-center justify-between pt-1 border-t border-border/40">
            <Skeleton className="h-4 w-16 rounded-md" />
            <Skeleton className="h-5 w-12 rounded-md" />
          </div>

          {/* Buttons skeleton */}
          <div className="flex justify-between items-center gap-2 pt-1">
            <Skeleton className="h-9 flex-1 rounded-lg" />
            <Skeleton className="h-9 flex-1 rounded-lg" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden p-0 border-border bg-card dark:bg-cblack shadow-sm h-full">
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
  <div className="py-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <ProductCardSkeleton key={i} showImage={false} />
      ))}
    </div>
  </div>
);

const ProductCard = ({ foodItem }: { foodItem: any }) => {
  const settings = useSelector((state: any) => state.allSettings?.config);

  // Default is false: "default onosthai card image show korbe na r card ar height o kom thakbe"
  const [showCardImage, setShowCardImage] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.has("show_image")) {
        return urlParams.get("show_image") === "true";
      }
      const local = localStorage.getItem("website_show_card_image");
      if (local !== null) {
        return local === "true";
      }
    }
    return Boolean(
      settings?.display_card_images ??
      settings?.setting?.display_card_images ??
      settings?.setting?.show_card_image ??
      settings?.show_card_image ??
      false
    );
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.has("show_image")) {
        setShowCardImage(urlParams.get("show_image") === "true");
        return;
      }
      const local = localStorage.getItem("website_show_card_image");
      if (local !== null) {
        setShowCardImage(local === "true");
        return;
      }
    }
    if (settings?.display_card_images !== undefined) {
      setShowCardImage(Boolean(settings.display_card_images));
    } else if (settings?.setting?.display_card_images !== undefined) {
      setShowCardImage(Boolean(settings.setting.display_card_images));
    } else if (settings?.setting?.show_card_image !== undefined) {
      setShowCardImage(Boolean(settings.setting.show_card_image));
    } else if (settings?.show_card_image !== undefined) {
      setShowCardImage(Boolean(settings.show_card_image));
    }
  }, [settings?.display_card_images, settings?.setting?.display_card_images, settings?.setting?.show_card_image, settings?.show_card_image]);

  const variant = foodItem?.selectedVariant;
  const displayName = variant ? `${foodItem?.name}` : foodItem?.name;
  const calorie = variant ? variant.calorie_amount : foodItem?.calorie || "0";
  const price = variant
    ? variant.out_price
    : foodItem?.price || foodItem?.out_price || "0";

  // Compact Card View (No Image Mode - Default)
  if (!showCardImage) {
    return (
      <MotionDiv
        variants={foodItemVariant}
        whileHover="hover"
        layout
        className="h-full"
      >
        <Card className="overflow-hidden p-0 border-border bg-card dark:bg-cblack shadow-sm hover:shadow-md transition-all relative z-0 h-full flex flex-col justify-between rounded-xl">
          <CardContent className="p-3.5 sm:p-4 flex flex-col justify-between h-full gap-2.5">
            {/* Header: Item Name and Info Button */}
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-base leading-snug line-clamp-2 text-foreground">
                {displayName}
              </h3>
              <div className="shrink-0 h-6 w-6 rounded-full bg-cyellow/40 hover:bg-cyellow/55 dark:bg-cyellow/20 dark:hover:bg-cyellow/40 flex items-center justify-center transition-colors">
                <InfoButton foodItem={foodItem} />
              </div>
            </div>

            {/* Badges / Meta Info: Halal, Calories, Spice / Alcohol */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {/* {foodItem?.alcohol_percentage == 0 && (
                <span className="bg-black/80 text-cyellow font-bold px-1.5 py-0.5 rounded text-[11px] leading-tight flex items-center border border-cyellow/30">
                  Halal
                </span>
              )} */}
              {Number(calorie) > 0 && (
                <span className="bg-muted text-foreground/80 px-2 py-0.5 rounded font-medium text-[11px] leading-tight">
                  {calorie} Kcal
                </span>
              )}
              {foodItem?.alcohol_percentage ? (
                <span className="bg-muted text-foreground/80 px-2 py-0.5 rounded font-medium text-[11px] leading-tight">
                  {foodItem?.alcohol_percentage || "0"} % Alc
                </span>
              ) : (
                <span className="bg-muted text-foreground/80 px-2 py-0.5 rounded font-medium text-[11px] leading-tight">
                  {formatLabel(foodItem?.spice_level) || "Mild"}
                </span>
              )}
            </div>

            {/* Variant & Price */}
            <div className="flex items-center justify-between pt-1 border-t border-border/40">
              <span className="text-xs font-medium text-muted-foreground capitalize">
                {variant ? variant.name : "Regular"}
              </span>

              {foodItem?.combo_items ? (
                <div>
                  <span className="text-base font-bold text-cyellow">
                    {formatCurrency(foodItem?.discount_price)}
                  </span>
                  <small className="ml-1 line-through text-muted-foreground text-xs">
                    {formatCurrency(price)}
                  </small>
                </div>
              ) : (
                <span className="text-base font-bold text-cyellow">{formatCurrency(price)}</span>
              )}
            </div>

            {/* Allergens */}
            <div className="min-h-[20px] flex items-center gap-1.5">
              {foodItem?.allergens?.length > 0 &&
                foodItem.allergens.map((allergen: any) => (
                  <span
                    key={allergen?.id}
                    className="w-5 h-5 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground"
                    title={allergen?.name}
                  >
                    {allergen?.short_name}
                  </span>
                ))}
            </div>

            {/* Action Buttons: Add to Cart & Customize */}
            <div className="flex justify-between items-center gap-2 pt-1 mt-auto">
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
  }

  // Full Card View (With Image Mode)
  return (
    <MotionDiv
      variants={foodItemVariant}
      whileHover="hover"
      layout
      className="h-full"
    >
      <Card className="overflow-hidden p-0 border-border bg-card dark:bg-cblack shadow-sm hover:shadow-md transition-shadow relative z-0 h-full flex flex-col">
        <CardContent className="p-4 flex flex-col gap-3 h-full">
          <h3 className="text-center font-semibold text-lg line-clamp-1" title={displayName}>
            {displayName}
          </h3>

          <div className="relative w-full aspect-video rounded-lg overflow-hidden group">
            {foodItem?.file_manager_url ? (
              <Image
                src={foodItem?.file_manager_url}
                alt={foodItem?.name}
                fill
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 33vw"
                priority={false}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-black/50">
                <span className="mt-2 text-lg font-semibold text-white">
                  Image not available
                </span>
              </div>
            )}

            {foodItem?.alcohol_percentage == 0 && (
              <div className="absolute top-2 left-2 bg-black/70 text-cyellow text-[12px] font-bold w-6 h-6 flex items-center justify-center rounded-sm">
                H
              </div>
            )}

            <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-cyellow/40">
              <InfoButton foodItem={foodItem} />
            </div>

            {Number(calorie) > 0 && (
              <div className="absolute bottom-2 left-2 bg-black/70 text-cyellow px-2 py-0.5 text-[12px] rounded-sm font-medium">
                {calorie} Kcal
              </div>
            )}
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
                  {formatCurrency(foodItem?.discount_price)}
                </span>
                <small className="ml-1 line-through">{formatCurrency(price)}</small>
              </div>
            ) : (
              <span className="text-lg font-bold text-cyellow">{formatCurrency(price)}</span>
            )}
          </div>

          {/* Allergens Logic */}
          <div className="min-h-[24px] flex items-center gap-1.5">
            {foodItem?.allergens?.length > 0 &&
              foodItem.allergens.map((allergen: any) => (
                <span
                  key={allergen?.id}
                  className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[12px] font-bold"
                  title={allergen?.name}
                >
                  {allergen?.short_name}
                </span>
              ))}
          </div>

          <div className="flex justify-between items-center gap-5 mt-auto pt-1">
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
