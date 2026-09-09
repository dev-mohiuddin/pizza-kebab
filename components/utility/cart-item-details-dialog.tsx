"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import Image from "next/image";
import { foodPlaceholder } from "@/public";

interface CartItemDetailsDialogProps {
  cartItem: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CartItemDetailsDialog({
  cartItem,
  open,
  onOpenChange,
}: CartItemDetailsDialogProps) {
  const foodItem = cartItem?.main_item;
  const variant = foodItem?.selectedVariant;
  const displayName = variant ? `${foodItem?.name}` : foodItem?.name;
  const price = cartItem?.price || "0";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
              <div className="aspect-square w-full rounded-lg overflow-hidden relative group bg-muted/20">
                <Image
                  src={foodItem?.file_manager_url || foodPlaceholder.src}
                  alt={foodItem?.name || "Food Item"}
                  fill
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 33vw"
                  priority={false}
                />

                {/* Badge: H (Top Left) */}
                {foodItem?.alcohol_percentage == 0 && (
                  <div className="absolute top-3 left-3 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center backdrop-blur-sm">
                    <span className="text-[var(--color-cyellow)] font-bold text-xs">H</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right Side Info */}
            <div className="flex flex-col gap-4">
              <h3 className="text-xl font-medium text-[var(--color-cyellow)]">
                £{price} × {cartItem?.quantity} = £
                {(price * cartItem?.quantity).toFixed(2)}
              </h3>

              {/* Tags Row */}
              {foodItem?.allergens?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {foodItem?.allergens?.map((tag: any) => (
                    <span
                      key={tag.id || tag}
                      className="px-3 py-1 bg-secondary text-foreground border border-border/60 text-white text-[10px] font-bold rounded-full uppercase tracking-wide"
                    >
                      {tag.name || `Allergen ${tag}`}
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
            {cartItem?.selectedVariant && (
              <div className="space-y-1.5">
                <h4 className="text-cyellow text-base font-black uppercase tracking-wider">Size</h4>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-gray-800 dark:text-gray-200 text-[15px]">
                    {foodItem?.selectedVariant?.name || "Regular"}
                  </span>
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="space-y-1.5">
              <h4 className="text-cyellow text-base font-black uppercase tracking-wider">Quantity</h4>
              <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                {cartItem?.quantity}
              </p>
            </div>

            {/* Ingredients */}
            {cartItem?.ingredients && cartItem?.ingredients?.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-cyellow text-base font-black uppercase tracking-wider">
                  Ingredients
                </h4>
                <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                  {foodItem?.ingredients
                    ?.filter((ing: any) =>
                      cartItem.ingredients.includes(ing.id || ing),
                    )
                    ?.map((ing: any) => ing?.name)
                    .join(", ") || "N/A"}
                </p>
              </div>
            )}

            {/* combo-Items */}
            {cartItem?.combo_items && cartItem?.combo_items?.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-cyellow text-base font-black uppercase tracking-wider">
                  Combo Items
                </h4>
                <div className="text-gray-800 dark:text-gray-200 text-[15px] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {cartItem?.combo_items?.map((combo_item: any, val: number) => (
                    <div  key={val} className="relative flex flex-col justify-center px-4 py-3.5 rounded-md border bg-secondary/40 border-border/60 hover:border-cyellow/50 hover:border-cyellow/40 cursor-pointer transition-all">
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
                  ))}
                </div>
              </div>
            )}

            {/* Add-ons (Combined Default + Extra) */}
            {(cartItem?.add_ons?.length > 0 ||
              cartItem?.extraAddon?.length > 0) && (
              <div className="space-y-1.5">
                <h4 className="text-cyellow text-base font-black uppercase tracking-wider">Add-ons</h4>
                <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                  {[
                    ...(cartItem?.add_ons?.map((addon: any) => ({
                      name: addon?.name,
                      label: addon.canceled ? "(Removed)" : "(Free)",
                      canceled: addon.canceled,
                    })) || []),
                    ...(cartItem?.extraAddon?.map((addon: any) => ({
                      name: addon?.name,
                      label: `(+£${addon?.price || "0"})`,
                      canceled: false,
                    })) || []),
                  ].map((item: any, idx: number) => (
                    <span key={idx}>
                      <span
                        className={
                          item.canceled ? "line-through text-gray-400" : ""
                        }
                      >
                        {item.name} {item.label}
                      </span>
                      {idx <
                        (cartItem?.add_ons?.length || 0) +
                          (cartItem?.extraAddon?.length || 0) -
                          1 && ", "}
                    </span>
                  ))}
                </p>
              </div>
            )}

            {/* Bases (Combined Default + Extra) */}
            {(cartItem?.bases?.length > 0 ||
              cartItem?.extraBases?.length > 0) && (
              <div className="space-y-1.5">
                <h4 className="text-cyellow text-base font-black uppercase tracking-wider">Bases</h4>
                <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                  {[
                    ...(cartItem?.bases?.map((base: any) => ({
                      name: base?.name,
                      label: base.canceled ? "(Removed)" : "(Free)",
                      canceled: base.canceled,
                    })) || []),
                    ...(cartItem?.extraBases?.map((base: any) => ({
                      name: base?.name,
                      label: `(+£${base?.price || "0"})`,
                      canceled: false,
                    })) || []),
                  ].map((item: any, idx: number) => (
                    <span key={idx}>
                      <span
                        className={
                          item.canceled ? "line-through text-gray-400" : ""
                        }
                      >
                        {item.name} {item.label}
                      </span>
                      {idx <
                        (cartItem?.bases?.length || 0) +
                          (cartItem?.extraBases?.length || 0) -
                          1 && ", "}
                    </span>
                  ))}
                </p>
              </div>
            )}

            {/* Crusts (Combined Default + Extra) */}
            {(cartItem?.crusts?.length > 0 ||
              cartItem?.extraCrusts?.length > 0) && (
              <div className="space-y-1.5">
                <h4 className="text-cyellow text-base font-black uppercase tracking-wider">Crusts</h4>
                <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                  {[
                    ...(cartItem?.crusts?.map((crust: any) => ({
                      name: crust?.name,
                      label: crust.canceled ? "(Removed)" : "(Free)",
                      canceled: crust.canceled,
                    })) || []),
                    ...(cartItem?.extraCrusts?.map((crust: any) => ({
                      name: crust?.name,
                      label: `(+£${crust?.price || "0"})`,
                      canceled: false,
                    })) || []),
                  ].map((item: any, idx: number) => (
                    <span key={idx}>
                      <span
                        className={
                          item.canceled ? "line-through text-gray-400" : ""
                        }
                      >
                        {item.name} {item.label}
                      </span>
                      {idx <
                        (cartItem?.crusts?.length || 0) +
                          (cartItem?.extraCrusts?.length || 0) -
                          1 && ", "}
                    </span>
                  ))}
                </p>
              </div>
            )}

            {/* Salads (Combined Default + Extra) */}
            {(cartItem?.salads?.length > 0 ||
              cartItem?.extraSalads?.length > 0) && (
              <div className="space-y-1.5">
                <h4 className="text-cyellow text-base font-black uppercase tracking-wider">Salads</h4>
                <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                  {[
                    ...(cartItem?.salads?.map((salad: any) => ({
                      name: salad?.name,
                      label: salad.canceled ? "(Removed)" : "(Free)",
                      canceled: salad.canceled,
                    })) || []),
                    ...(cartItem?.extraSalads?.map((salad: any) => ({
                      name: salad?.name,
                      label: `(+£${salad?.price || "0"})`,
                      canceled: false,
                    })) || []),
                  ].map((item: any, idx: number) => (
                    <span key={idx}>
                      <span
                        className={
                          item.canceled ? "line-through text-gray-400" : ""
                        }
                      >
                        {item.name} {item.label}
                      </span>
                      {idx <
                        (cartItem?.salads?.length || 0) +
                          (cartItem?.extraSalads?.length || 0) -
                          1 && ", "}
                    </span>
                  ))}
                </p>
              </div>
            )}

            {/* Sauces (Combined Default + Extra) */}
            {(cartItem?.sauces?.length > 0 ||
              cartItem?.extraSauces?.length > 0) && (
              <div className="space-y-1.5">
                <h4 className="text-cyellow text-base font-black uppercase tracking-wider">Sauces</h4>
                <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                  {[
                    ...(cartItem?.sauces?.map((sauce: any) => ({
                      name: sauce?.name,
                      label: sauce.canceled ? "(Removed)" : "(Free)",
                      canceled: sauce.canceled,
                    })) || []),
                    ...(cartItem?.extraSauces?.map((sauce: any) => ({
                      name: sauce?.name,
                      label: `(+£${sauce?.price || "0"})`,
                      canceled: false,
                    })) || []),
                  ].map((item: any, idx: number) => (
                    <span key={idx}>
                      <span
                        className={
                          item.canceled ? "line-through text-gray-400" : ""
                        }
                      >
                        {item.name} {item.label}
                      </span>
                      {idx <
                        (cartItem?.sauces?.length || 0) +
                          (cartItem?.extraSauces?.length || 0) -
                          1 && ", "}
                    </span>
                  ))}
                </p>
              </div>
            )}

            {/* Toppings (Combined Default + Extra) */}
            {(cartItem?.toppings?.length > 0 ||
              cartItem?.extraToppings?.length > 0) && (
              <div className="space-y-1.5">
                <h4 className="text-cyellow text-base font-black uppercase tracking-wider">Toppings</h4>
                <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                  {[
                    ...(cartItem?.toppings?.map((topping: any) => ({
                      name: topping?.name,
                      label: topping.canceled ? "(Removed)" : "(Free)",
                      canceled: topping.canceled,
                    })) || []),
                    ...(cartItem?.extraToppings?.map((topping: any) => ({
                      name: topping?.name,
                      label: `(+£${topping?.price || "0"})`,
                      canceled: false,
                    })) || []),
                  ].map((item: any, idx: number) => (
                    <span key={idx}>
                      <span
                        className={
                          item.canceled ? "line-through text-gray-400" : ""
                        }
                      >
                        {item.name} {item.label}
                      </span>
                      {idx <
                        (cartItem?.toppings?.length || 0) +
                          (cartItem?.extraToppings?.length || 0) -
                          1 && ", "}
                    </span>
                  ))}
                </p>
              </div>
            )}

            {/* Modifiers */}
            {cartItem?.modifiers && cartItem?.modifiers?.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-cyellow text-base font-black uppercase tracking-wider">
                  Modifiers
                </h4>
                <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                  {cartItem.modifiers.map((modifier: any, idx: number) => (
                    <span key={idx}>
                      {modifier?.name}
                      {modifier?.preFix && (
                        <span className="text-muted-foreground text-sm">
                          {" "}
                          ({modifier?.preFix})
                        </span>
                      )}
                      {idx < cartItem.modifiers.length - 1 && ", "}
                    </span>
                  ))}
                </p>
              </div>
            )}

            {/* Allergens */}
            {cartItem?.allergens && cartItem?.allergens?.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-cyellow text-base font-black uppercase tracking-wider">
                  Allergens
                </h4>
                <p className="text-gray-800 dark:text-gray-200 text-[15px]">
                  {foodItem?.allergens
                    ?.filter((all: any) =>
                      cartItem.allergens.includes(all.id || all),
                    )
                    ?.map((all: any) => all?.name)
                    .join(", ") || "N/A"}
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
