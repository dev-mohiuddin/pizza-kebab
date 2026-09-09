"use client";

import { Info } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Image from "next/image";
import { Button } from "../ui/button";
import CustomizeButton from "./customize-details-dialog";

export default function InfoButton({ foodItem }: { foodItem: any }) {
  const [open, setOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const variant = foodItem?.selectedVariant;
  const displayName = variant ? `${foodItem?.name}` : foodItem?.name;
  const calorie = variant ? variant.calorie_amount : foodItem?.calorie || "0";
  const price = variant
    ? variant.in_price
    : foodItem?.price || foodItem?.in_price || "0";

  const openCustomize = () => {
    setOpen(false);
    setCustomizeOpen(true);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-white/80 hover:text-white cursor-pointer"
      >
        <Info className="w-5 h-5" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-3xl p-0 gap-0 bg-card text-card-foreground border border-border/60 shadow-2xl sm:rounded-3xl overflow-hidden block">
          {/* Header Section */}
          <div className="px-6 pt-6 pb-2 flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-foreground font-black uppercase tracking-tight">
              {displayName || "Product"} Details
            </DialogTitle>
          </div>

          {/* Scrollable Content Body */}
          <div className="p-6 space-y-8 overflow-y-auto max-h-[85vh]">
            {/* Top Section: Image + Primary Info */}
            <div className="flex flex-col md:flex-row gap-6">
              {/* Image Container */}
              <div className="relative w-full md:w-72 shrink-0">
                <div className="aspect-square w-full rounded-lg overflow-hidden relative group">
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
                      <span className="mt-2 text-lg font-semibold">
                        Image not available
                      </span>
                    </div>
                  )}

                  {/* Badge: H (Top Left) */}
                  {foodItem?.alcohol_percentage == 0 && (
                    <div className="absolute top-3 left-3 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center backdrop-blur-sm">
                      <span className="text-[var(--color-cyellow)] font-bold text-xs">
                        H
                      </span>
                    </div>
                  )}

                  {/* Badge: Calories (Bottom Right) */}
                  {/* <div className="absolute bottom-3 right-3 bg-black/70 px-3 py-1 rounded-md backdrop-blur-sm">
                    <span className="text-cyellow font-bold font-medium text-xs">
                      150kcal
                    </span>
                  </div> */}
                </div>
              </div>

              {/* Right Side Info */}
              <div className="flex flex-col gap-4">
                {foodItem?.combo_items ? (
                  <div>
                    <h3 className="text-xl font-medium text-[var(--color-cyellow)]">
                      ${foodItem?.discount_price}
                    </h3>
                    <small className="ml-1 line-through">${price}</small>
                  </div>
                ) : (
                  <h3 className="text-xl font-medium text-[var(--color-cyellow)]">
                    ${price}
                  </h3>
                )}

                {/* Tags Row */}
                {foodItem?.allergens?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {foodItem?.allergens?.map((all: any) => (
                      <span
                        key={all?.id}
                        className="px-3 py-1 bg-secondary text-foreground border border-border/60 text-white text-[10px] font-bold rounded-full uppercase tracking-wide"
                      >
                        {all?.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Description */}
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed text-justify">
                  {foodItem?.description || "No description available."}
                </p>
              </div>
            </div>

            {/* Bottom Section: Details List */}
            <div className="space-y-3">
              {/* Size */}
              {foodItem?.variants && foodItem?.variants.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-cyellow text-base font-black uppercase tracking-wider">Size</h4>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-gray-800 dark:text-gray-200 text-[15px]">
                      {variant ? variant.name : "Regular"}
                    </span>
                  </div>
                </div>
              )}

              {/* Ingredients */}
              {foodItem?.ingredients && foodItem?.ingredients?.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-cyellow text-base font-black uppercase tracking-wider">
                    Ingredients
                  </h4>
                  <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                    {foodItem?.ingredients
                      ?.map((ing: any) => ing?.name)
                      .join(", ")}
                  </p>
                </div>
              )}

              {/* Add-ons */}
              {foodItem?.add_ons && foodItem?.add_ons?.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-cyellow text-base font-black uppercase tracking-wider">
                    Add-ons
                  </h4>
                  <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                    {foodItem?.add_ons?.map((add: any) => add?.name).join(", ")}
                  </p>
                </div>
              )}

              {/* Allergen */}
              {foodItem?.allergens && foodItem?.allergens?.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-cyellow text-base font-black uppercase tracking-wider">
                    Allergen
                  </h4>
                  <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                    {foodItem?.allergens
                      ?.map((all: any) => all?.name)
                      .join(", ")}
                  </p>
                </div>
              )}

              {/* Sauces */}
              {foodItem?.sauces && foodItem?.sauces?.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-cyellow text-base font-black uppercase tracking-wider">Sauces</h4>
                  <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                    {foodItem?.sauces
                      ?.map((sauce: any) => sauce?.name)
                      .join(", ")}
                  </p>
                </div>
              )}

              {/* salads */}
              {foodItem?.salads && foodItem?.salads?.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-cyellow text-base font-black uppercase tracking-wider">Salads</h4>
                  <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                    {foodItem?.salads
                      ?.map((salad: any) => salad?.name)
                      .join(", ")}
                  </p>
                </div>
              )}

              {/* toppings */}
              {foodItem?.toppings && foodItem?.toppings?.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-cyellow text-base font-black uppercase tracking-wider">
                    Toppings
                  </h4>
                  <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                    {foodItem?.toppings
                      ?.map((topping: any) => topping?.name)
                      .join(", ")}
                  </p>
                </div>
              )}

              {/* crusts */}
              {foodItem?.crusts && foodItem?.crusts?.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-cyellow text-base font-black uppercase tracking-wider">Crusts</h4>
                  <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                    {foodItem?.crusts
                      ?.map((crust: any) => crust?.name)
                      .join(", ")}
                  </p>
                </div>
              )}

              {/* bases */}
              {foodItem?.bases && foodItem?.bases?.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-cyellow text-base font-black uppercase tracking-wider">Bases</h4>
                  <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                    {foodItem?.bases?.map((base: any) => base?.name).join(", ")}
                  </p>
                </div>
              )}

              {/* combo-Items */}
              {foodItem?.combo_items && foodItem?.combo_items?.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-cyellow text-base font-black uppercase tracking-wider">
                    Combo Items
                  </h4>
                  <div className="text-gray-800 dark:text-gray-200 text-[15px] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {foodItem?.combo_items?.map(
                      (combo_item: any, key: number) => (
                        <div
                          key={key}
                          className="relative flex flex-col justify-center px-4 py-3.5 rounded-md border bg-secondary/40 border-border/60 hover:border-cyellow/50 hover:border-cyellow/40 cursor-pointer transition-all"
                        >
                          {/* Main Label */}
                          <div className="relative group">
                            <span className="block truncate text-foreground font-bold font-medium text-sm md:text-base">
                              {combo_item?.display_name}
                            </span>

                            {/* Tooltip (Hover Design) */}
                            <div className="absolute left-0 top-full z-10 hidden group-hover:block whitespace-normal bg-secondary text-xs rounded px-2 py-1 mt-1 max-w-xs">
                              {combo_item?.display_name}
                            </div>
                          </div>

                          {/* Bottom Info Row */}
                          <div className="flex justify-between items-end mt-1">
                            <span className="text-gray-500 text-xs font-medium">
                              Quantity: {combo_item?.quantity}
                            </span>
                            <span className="text-gray-400 text-[12px] ml-auto">
                              {combo_item?.size ||
                                combo_item?.variant?.name ||
                                "Regular"}
                            </span>
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}
              {!foodItem?.combo_items && (
                <Button
                  onClick={openCustomize}
                  className="-ml-1.5 bg-green-500 hover:bg-green-600"
                >
                  Customize
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <div className="hidden">
        <CustomizeButton
          foodItem={foodItem}
          open={customizeOpen}
          onOpenChange={setCustomizeOpen}
        />
      </div>
    </>
  );
}
