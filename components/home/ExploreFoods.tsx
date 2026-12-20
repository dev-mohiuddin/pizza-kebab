"use client";

import React, { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { MotionDiv, MotionSection } from "@/components/ui/motion";
import { fadeInUp, staggerContainer } from "@/lib/animation-variants";
import { formatLabel, formatCurrency } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import AddToCartButton from "@/components/menu/add-to-cart-button";
import CustomizeButton from "@/components/menu/customize-details-dialog";
import InfoButton from "@/components/menu/info-details-dialog";
import { Flame } from "lucide-react";

const TopSellingCardSkeleton = () => (
  <div className="overflow-hidden rounded-3xl bg-card border border-border/50 flex flex-col h-full">
    <Skeleton className="h-60 w-full rounded-none" />
    <div className="flex-1 p-6 space-y-3">
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-11 w-full rounded-xl" />
    </div>
  </div>
);

const TopSellingCard = ({ foodItem }: { foodItem: any }) => {
  const variant = foodItem?.selectedVariant;
  const calorie = variant ? variant.calorie_amount : foodItem?.calorie || "0";
  const price = variant
    ? variant.out_price
    : foodItem?.price || foodItem?.out_price || "0";

  return (
    <MotionDiv
      variants={fadeInUp}
      className="group overflow-hidden rounded-3xl bg-card border border-border/50 hover:border-cyellow/50 flex flex-col h-full transition-all duration-300 hover:shadow-pizza relative"
    >
      {/* ── Image & Badges Stage ───────────────────────────── */}
      <div className="relative h-64 w-full overflow-hidden bg-muted/40 flex items-center justify-center">
        {foodItem?.file_manager_url ? (
          <Image
            src={foodItem.file_manager_url}
            alt={foodItem.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-108"
            sizes="(max-width:768px) 100vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-secondary/30">
            <Flame className="w-12 h-12 text-cyellow/25" />
          </div>
        )}

        {/* Subtle Dark Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-cblack/80 via-transparent to-cblack/40" />

        {/* Halal Badge */}
        {foodItem?.alcohol_percentage == 0 && (
          <div className="absolute top-4 left-4 bg-cblack/85 backdrop-blur-md text-cyellow text-xs font-black w-8 h-8 flex items-center justify-center rounded-xl border border-cyellow/40 shadow-md">
            H
          </div>
        )}

        {/* Info Button */}
        <div className="absolute top-4 right-4 z-10">
          <InfoButton foodItem={foodItem} />
        </div>

        {/* Floating Price Tag on Image */}
        <div className="absolute bottom-4 right-4 z-10">
          {foodItem?.combo_items ? (
            <div className="flex items-center gap-1.5 bg-cblack/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-cyellow/40 shadow-lg">
              <span className="text-base font-black text-cyellow leading-none">
                {formatCurrency(foodItem?.discount_price)}
              </span>
              <span className="text-xs text-muted-foreground line-through">
                {formatCurrency(price)}
              </span>
            </div>
          ) : (
            <div className="bg-cblack/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-cyellow/40 shadow-lg">
              <span className="text-base font-black text-cyellow leading-none">
                {formatCurrency(price)}
              </span>
            </div>
          )}
        </div>

        {/* Calorie & Spice Badges (Bottom Left) */}
        <div className="absolute bottom-4 left-4 flex items-center gap-1.5 z-10">
          {Number(calorie) > 0 && (
            <span className="bg-cblack/85 backdrop-blur-md text-white/90 px-2.5 py-1 text-[11px] rounded-lg font-bold border border-white/10">
              {calorie} Kcal
            </span>
          )}
          {foodItem?.alcohol_percentage ? (
            <span className="bg-cblack/85 backdrop-blur-md text-cyellow px-2.5 py-1 text-[11px] rounded-lg font-bold border border-cyellow/30">
              {foodItem.alcohol_percentage}% Alc
            </span>
          ) : (
            <span className="bg-cblack/85 backdrop-blur-md text-cyellow px-2.5 py-1 text-[11px] rounded-lg font-bold border border-cyellow/30">
              {formatLabel(foodItem?.spice_level) || "Mild"}
            </span>
          )}
        </div>
      </div>

      {/* ── Content & Actions Stage ────────────────────────── */}
      <div className="flex-1 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="text-lg font-black uppercase tracking-wide text-foreground line-clamp-1 group-hover:text-cyellow transition-colors">
              {foodItem?.name}
            </h3>
          </div>

          <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-3">
            Portion: {variant ? variant.name : "Regular"}
          </p>

          {/* Allergens */}
          {foodItem?.allergens?.length > 0 && (
            <div className="flex gap-1.5 mb-4 flex-wrap">
              {foodItem.allergens.map((a: any) => (
                <span
                  key={a?.id}
                  className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-black text-foreground border border-border/50"
                  title={a?.name}
                >
                  {a?.short_name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2.5 pt-2">
          <div className="flex-1">
            <AddToCartButton foodItem={foodItem} />
          </div>
          {!foodItem?.combo_items && (
            <div className="flex-1">
              <CustomizeButton foodItem={foodItem} />
            </div>
          )}
        </div>
      </div>
    </MotionDiv>
  );
};

export default function ExploreFoods() {
  const [items, setItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/top-selling-items", {
          method: "GET",
          cache: "no-store",
        });
        const data = await res.json();
        if (!active) return;
        if (data?.status === "success" && data?.data?.items) {
          setItems(data.data.items);
        } else {
          setItems([]);
        }
      } catch {
        if (active) setItems([]);
      } finally {
        if (active) {
          setIsLoading(false);
          setDataLoaded(true);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const flattenedItems = useMemo(
    () =>
      items.map((item: any) => {
        const firstVariant = item.variants?.[0] ?? null;
        return {
          ...item,
          selectedVariant: firstVariant,
          uniqueKey: `item-${item.id}-${firstVariant?.id ?? "nv"}`,
        };
      }),
    [items]
  );

  return (
    <MotionSection
      className="w-full bg-background py-24 px-4 sm:px-6 md:px-10 lg:px-16"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={staggerContainer}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <MotionDiv
          variants={fadeInUp}
          className="flex flex-col items-center text-center mb-16 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="h-px w-10 bg-cyellow" />
            <span className="text-cyellow font-black text-xs uppercase tracking-[0.25em]">
              OUR KITCHEN & GRILL MENU
            </span>
            <div className="h-px w-10 bg-cyellow" />
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-foreground">
            Explore Pizzas & Sizzling Kebabs
          </h2>
          <p className="max-w-2xl text-muted-foreground text-sm md:text-base leading-relaxed font-normal">
            Discover our most popular signature pizzas and flame-grilled kebabs loved by our customers. Handcrafted with premium ingredients and bursting with authentic flavor in every single bite.
          </p>
        </MotionDiv>

        {/* Food Items Grid */}
        <MotionDiv
          key={dataLoaded ? "loaded" : "loading"}
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <TopSellingCardSkeleton key={i} />
            ))
          ) : flattenedItems.length > 0 ? (
            flattenedItems.map((item: any) => (
              <TopSellingCard key={item.uniqueKey} foodItem={item} />
            ))
          ) : (
            <MotionDiv
              variants={fadeInUp}
              className="col-span-full text-center py-12 text-muted-foreground"
            >
              No signature items available at the moment.
            </MotionDiv>
          )}
        </MotionDiv>
      </div>
    </MotionSection>
  );
}
