"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Minus, Plus } from "lucide-react";
import { cn, formatCurrency, filterVariantsForChannel, getChannelPrice } from "@/lib/utils";
import { useState, useMemo, useCallback } from "react";
import { addItem } from "@/redux/slices/cart-slice";
import { fetchEssentialMenu } from "@/redux/slices/essentail-menu-slice";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/redux";
import { v4 as uuidv4 } from "uuid";
import { useCartAnimation } from "@/providers/cart-animation-provider";

// Section Header with Line
const SectionHeader = ({ title }: { title: string }) => (
  <div className="flex items-center gap-4 my-2.5">
    <h4 className="text-[#C08C5D] text-lg font-medium whitespace-nowrap">
      {title}
    </h4>
    <div className="h-px w-full bg-gray-100 dark:bg-zinc-800" />
  </div>
);

// Selection Card (Clickable for variants, add-ons)
interface OptionCardProps {
  label: string;
  subLabel?: string;
  detail?: string;
  tooltip: boolean;
  selected?: boolean;
  otherPrefixes?: string[];
  disabled?: boolean;
  onClick?: () => void;
  isDefault?: boolean;
  removed?: boolean;
}

const OptionCard = ({
  label,
  subLabel,
  detail,
  selected,
  otherPrefixes,
  disabled,
  tooltip,
  onClick,
  isDefault,
  removed,
}: OptionCardProps) => (
  <div
    onClick={() => !disabled && onClick?.()}
    className={cn(
      "relative flex flex-col justify-center px-4 py-2 rounded-md border bg-white dark:bg-zinc-900 cursor-pointer transition-all",
      disabled
        ? "border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/50 cursor-not-allowed opacity-60"
        : selected
          ? "border-[#C08C5D] shadow-sm"
          : "border-gray-200 dark:border-zinc-800 hover:border-gray-300",
    )}
  >
    {selected && !disabled && (
      <div className="absolute top-2 right-2 text-[#C08C5D]">
        <div className="rounded-full border border-[#C08C5D] w-4 h-4 flex items-center justify-center">
          <Check className="w-3 h-3" />
        </div>
      </div>
    )}
    <div className="relative group">
      <span
        className={cn(
          "block truncate text-gray-700 dark:text-gray-200 font-medium text-sm md:text-base",
          removed ? "line-through text-gray-400" : "",
        )}
      >
        {label}
      </span>

      {tooltip && (
        <div
          className="absolute left-0 top-full z-10 hidden group-hover:block
                  whitespace-normal bg-secondary  text-xs
                  rounded px-2 py-1 mt-1 max-w-xs"
        >
          {label}
        </div>
      )}
    </div>
    <div className="flex justify-between items-end mt-1">
      {subLabel && (
        <span className="text-gray-500 text-xs font-medium">{subLabel}</span>
      )}
      {detail && (
        <span className="text-gray-400 text-[10px] ml-auto">{detail}</span>
      )}
    </div>
  </div>
);

// Pill Option (No, Less, More, Extra)
const PillOption = ({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected?: boolean;
  onClick?: () => void;
}) => (
  <div
    onClick={onClick}
    className={cn(
      "px-6 py-1.5 rounded-full text-sm font-medium cursor-pointer text-center transition-colors",
      selected
        ? "bg-[#C08C5D] text-white"
        : "bg-gray-200 dark:bg-zinc-800 text-gray-500 dark:text-gray-400 hover:bg-gray-300",
    )}
  >
    {label}
  </div>
);
export default function CustomizeButton({
  foodItem,
  open: externalOpen,
  onOpenChange,
}: {
  foodItem: any;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const dispatch = useDispatch<AppDispatch>();
  const { triggerAddToCartAnimation } = useCartAnimation();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = onOpenChange || setInternalOpen;

  const [selectedVariant, setSelectedVariant] = useState<number | null>(
    foodItem?.selectedVariant?.id || null,
  );

  const [selectedAddOns, setSelectedAddOns] = useState<number[]>(
    Array.isArray(foodItem?.add_ons)
      ? foodItem.add_ons.map((addon: any) => addon.id)
      : [],
  );
  const [selectedBases, setSelectedBases] = useState<number[]>(
    Array.isArray(foodItem?.bases)
      ? foodItem.bases.map((base: any) => base.id)
      : [],
  );
  const [selectedCrusts, setSelectedCrusts] = useState<number[]>(
    Array.isArray(foodItem?.crusts)
      ? foodItem.crusts.map((crust: any) => crust.id)
      : [],
  );
  const [selectedSalads, setSelectedSalads] = useState<number[]>(
    Array.isArray(foodItem?.salads)
      ? foodItem.salads.map((salad: any) => salad.id)
      : [],
  );
  const [selectedSauces, setSelectedSauces] = useState<number[]>(
    Array.isArray(foodItem?.sauces)
      ? foodItem.sauces.map((sauce: any) => sauce.id)
      : [],
  );
  const [selectedToppings, setSelectedToppings] = useState<number[]>(
    Array.isArray(foodItem?.toppings)
      ? foodItem.toppings.map((topping: any) => topping.id)
      : [],
  );
  const [selectedModifiers, setSelectedModifiers] = useState<any[]>([]);
  const [selectedModifierPrefix, setSelectedModifierPrefix] = useState<
    string | null
  >(null);
  const [quantity, setQuantity] = useState(1);

  // Track removed defaults for cart data
  const [removedDefaultAddOns, setRemovedDefaultAddOns] = useState<number[]>(
    [],
  );
  const [removedDefaultBases, setRemovedDefaultBases] = useState<number[]>([]);
  const [removedDefaultCrusts, setRemovedDefaultCrusts] = useState<number[]>(
    [],
  );
  const [removedDefaultSalads, setRemovedDefaultSalads] = useState<number[]>(
    [],
  );
  const [removedDefaultSauces, setRemovedDefaultSauces] = useState<number[]>(
    [],
  );
  const [removedDefaultToppings, setRemovedDefaultToppings] = useState<
    number[]
  >([]);

  const wasCustomizeOpenRef = useRef(false);

  const resetCustomizationState = useCallback(() => {
    const ids = (items?: any[]) =>
      Array.isArray(items) ? items.map((item: any) => item.id) : [];

    setSelectedVariant(foodItem?.selectedVariant?.id || null);
    setSelectedAddOns(ids(foodItem?.add_ons));
    setSelectedBases(ids(foodItem?.bases));
    setSelectedCrusts(ids(foodItem?.crusts));
    setSelectedSalads(ids(foodItem?.salads));
    setSelectedSauces(ids(foodItem?.sauces));
    setSelectedToppings(ids(foodItem?.toppings));
    setSelectedModifiers([]);
    setSelectedModifierPrefix(null);
    setQuantity(1);
    setRemovedDefaultAddOns([]);
    setRemovedDefaultBases([]);
    setRemovedDefaultCrusts([]);
    setRemovedDefaultSalads([]);
    setRemovedDefaultSauces([]);
    setRemovedDefaultToppings([]);
  }, [foodItem]);

  const { essentialMenu, loading } = useSelector(
    (state: any) => state.essentialMenu,
  );

  // Get selected variant data (memoized)
  const channelVariants = useMemo(
    () => filterVariantsForChannel(foodItem?.variants, "reservation"),
    [foodItem?.variants],
  );

  const selectedVariantData = useMemo(
    () =>
      channelVariants.find((v: any) => v.id === selectedVariant) ||
      foodItem?.selectedVariant ||
      null,
    [selectedVariant, channelVariants, foodItem?.selectedVariant],
  );

  const displayName = selectedVariantData
    ? `${foodItem?.name} (${selectedVariantData?.name})`
    : foodItem?.name;

  const calorie =
    selectedVariantData?.calorie_amount || foodItem?.calorie || "0";

  // Calculate total price (memoized for performance)
  const totalPrice = useMemo(() => {
    const basePrice =
      getChannelPrice(selectedVariantData, "reservation") ||
      getChannelPrice(foodItem, "reservation") ||
      0;

    // Only calculate price for add-ons that are selected and NOT default
    const addOnPrice = (essentialMenu?.add_ons || []).reduce(
      (total: number, addon: any) => {
        const isDefault =
          Array.isArray(foodItem?.add_ons) &&
          foodItem.add_ons.some((a: any) => a.id === addon.id);
        if (selectedAddOns.includes(addon.id) && !isDefault) {
          return total + (parseFloat(addon.price) || 0);
        }
        return total;
      },
      0,
    );

    // Calculate price for bases (non-default only)
    const baseItemPrice = (essentialMenu?.bases || []).reduce(
      (total: number, base: any) => {
        const isDefault =
          Array.isArray(foodItem?.bases) &&
          foodItem.bases.some((b: any) => b.id === base.id);
        if (selectedBases.includes(base.id) && !isDefault) {
          return total + (parseFloat(base.price) || 0);
        }
        return total;
      },
      0,
    );

    // Calculate price for crusts (non-default only)
    const crustPrice = (essentialMenu?.crusts || []).reduce(
      (total: number, crust: any) => {
        const isDefault =
          Array.isArray(foodItem?.crusts) &&
          foodItem.crusts.some((c: any) => c.id === crust.id);
        if (selectedCrusts.includes(crust.id) && !isDefault) {
          return total + (parseFloat(crust.price) || 0);
        }
        return total;
      },
      0,
    );

    // Calculate price for salads (non-default only)
    const saladPrice = (essentialMenu?.salads || []).reduce(
      (total: number, salad: any) => {
        const isDefault =
          Array.isArray(foodItem?.salads) &&
          foodItem.salads.some((s: any) => s.id === salad.id);
        if (selectedSalads.includes(salad.id) && !isDefault) {
          return total + (parseFloat(salad.price) || 0);
        }
        return total;
      },
      0,
    );

    // Calculate price for sauces (non-default only)
    const saucePrice = (essentialMenu?.sauces || []).reduce(
      (total: number, sauce: any) => {
        const isDefault =
          Array.isArray(foodItem?.sauces) &&
          foodItem.sauces.some((s: any) => s.id === sauce.id);
        if (selectedSauces.includes(sauce.id) && !isDefault) {
          return total + (parseFloat(sauce.price) || 0);
        }
        return total;
      },
      0,
    );

    // Calculate price for toppings (non-default only)
    const toppingPrice = (essentialMenu?.toppings || []).reduce(
      (total: number, topping: any) => {
        const isDefault =
          Array.isArray(foodItem?.toppings) &&
          foodItem.toppings.some((t: any) => t.id === topping.id);
        if (selectedToppings.includes(topping.id) && !isDefault) {
          return total + (parseFloat(topping.price) || 0);
        }
        return total;
      },
      0,
    );

    const totalExtraPrice =
      addOnPrice +
      baseItemPrice +
      crustPrice +
      saladPrice +
      saucePrice +
      toppingPrice;

    return ((basePrice + totalExtraPrice) * quantity).toFixed(2);
  }, [
    selectedVariantData,
    foodItem?.in_price,
    selectedAddOns,
    selectedBases,
    selectedCrusts,
    selectedSalads,
    selectedSauces,
    selectedToppings,
    essentialMenu?.add_ons,
    essentialMenu?.bases,
    essentialMenu?.crusts,
    essentialMenu?.salads,
    essentialMenu?.sauces,
    essentialMenu?.toppings,
    foodItem?.add_ons,
    foodItem?.bases,
    foodItem?.crusts,
    foodItem?.salads,
    foodItem?.sauces,
    foodItem?.toppings,
    quantity,
  ]);

  const perItemPrice = useMemo(() => {
    const total = parseFloat(totalPrice) || 0;
    // Round to 2 decimal places to avoid floating point precision issues
    return quantity > 0 ? parseFloat((total / quantity).toFixed(2)) : 0;
  }, [totalPrice, quantity]);

  useEffect(() => {
    if (open && !wasCustomizeOpenRef.current) {
      resetCustomizationState();
    }
    wasCustomizeOpenRef.current = open;

    if (open) {
      dispatch(fetchEssentialMenu(foodItem?.menu_item_id));
    }
  }, [foodItem.menu_item_id, open, dispatch, resetCustomizationState]);

  // Memoized toggle functions
  const toggleAddOn = useCallback(
    (addOnId: number) => {
      setSelectedAddOns((prev) => {
        if (prev.includes(addOnId)) {
          // Unselecting
          if (
            Array.isArray(foodItem?.add_ons) &&
            foodItem.add_ons.some((a: any) => a.id === addOnId)
          ) {
            setRemovedDefaultAddOns((removed) => [...removed, addOnId]);
          }
          return prev.filter((id) => id !== addOnId);
        } else {
          // Selecting
          setRemovedDefaultAddOns((removed) =>
            removed.filter((id) => id !== addOnId),
          );
          return [...prev, addOnId];
        }
      });
    },
    [foodItem?.add_ons],
  );

  const toggleBase = useCallback(
    (baseId: number) => {
      setSelectedBases((prev) => {
        if (prev.includes(baseId)) {
          if (
            Array.isArray(foodItem?.bases) &&
            foodItem.bases.some((b: any) => b.id === baseId)
          ) {
            setRemovedDefaultBases((removed) => [...removed, baseId]);
          }
          return prev.filter((id) => id !== baseId);
        } else {
          setRemovedDefaultBases((removed) =>
            removed.filter((id) => id !== baseId),
          );
          return [...prev, baseId];
        }
      });
    },
    [foodItem?.bases],
  );

  const toggleCrust = useCallback(
    (crustId: number) => {
      setSelectedCrusts((prev) => {
        if (prev.includes(crustId)) {
          if (
            Array.isArray(foodItem?.crusts) &&
            foodItem.crusts.some((c: any) => c.id === crustId)
          ) {
            setRemovedDefaultCrusts((removed) => [...removed, crustId]);
          }
          return prev.filter((id) => id !== crustId);
        } else {
          setRemovedDefaultCrusts((removed) =>
            removed.filter((id) => id !== crustId),
          );
          return [...prev, crustId];
        }
      });
    },
    [foodItem?.crusts],
  );

  const toggleSalad = useCallback(
    (saladId: number) => {
      setSelectedSalads((prev) => {
        if (prev.includes(saladId)) {
          if (
            Array.isArray(foodItem?.salads) &&
            foodItem.salads.some((s: any) => s.id === saladId)
          ) {
            setRemovedDefaultSalads((removed) => [...removed, saladId]);
          }
          return prev.filter((id) => id !== saladId);
        } else {
          setRemovedDefaultSalads((removed) =>
            removed.filter((id) => id !== saladId),
          );
          return [...prev, saladId];
        }
      });
    },
    [foodItem?.salads],
  );

  const toggleSauce = useCallback(
    (sauceId: number) => {
      setSelectedSauces((prev) => {
        if (prev.includes(sauceId)) {
          if (
            Array.isArray(foodItem?.sauces) &&
            foodItem.sauces.some((s: any) => s.id === sauceId)
          ) {
            setRemovedDefaultSauces((removed) => [...removed, sauceId]);
          }
          return prev.filter((id) => id !== sauceId);
        } else {
          setRemovedDefaultSauces((removed) =>
            removed.filter((id) => id !== sauceId),
          );
          return [...prev, sauceId];
        }
      });
    },
    [foodItem?.sauces],
  );

  const toggleTopping = useCallback(
    (toppingId: number) => {
      setSelectedToppings((prev) => {
        if (prev.includes(toppingId)) {
          if (
            Array.isArray(foodItem?.toppings) &&
            foodItem.toppings.some((t: any) => t.id === toppingId)
          ) {
            setRemovedDefaultToppings((removed) => [...removed, toppingId]);
          }
          return prev.filter((id) => id !== toppingId);
        } else {
          setRemovedDefaultToppings((removed) =>
            removed.filter((id) => id !== toppingId),
          );
          return [...prev, toppingId];
        }
      });
    },
    [foodItem?.toppings],
  );

  const toggleModifier = useCallback(
    (modifier: any) => {
      if (!selectedModifierPrefix) return;

      setSelectedModifiers((prev) => {
        // Find if this modifier is selected with the current prefix
        const existingIndex = prev.findIndex(
          (m) => m.id === modifier.id && m.preFix === selectedModifierPrefix,
        );
        if (existingIndex !== -1) {
          // Remove if already selected with this prefix
          return prev.filter(
            (m) =>
              !(m.id === modifier.id && m.preFix === selectedModifierPrefix),
          );
        } else {
          // Add with current prefix (can have same modifier with different prefixes)
          return [...prev, { ...modifier, preFix: selectedModifierPrefix }];
        }
      });
    },
    [selectedModifierPrefix],
  );

  const handlePrefixChange = useCallback(
    (prefix: string) => {
      if (selectedModifierPrefix === prefix) {
        // If clicking the same prefix, hide modifiers
        setSelectedModifierPrefix(null);
      } else {
        // If clicking a different prefix, show modifiers (keep previous selections)
        setSelectedModifierPrefix(prefix);
      }
    },
    [selectedModifierPrefix],
  );

  // Quantity handler (max 10)
  const handleQuantityChange = useCallback((delta: number) => {
    setQuantity((prev) => {
      const newQty = prev + delta;
      return newQty > 0 && newQty <= 10 ? newQty : prev;
    });
  }, []);

  // Handle Add to Cart
  const handleAddToCart = useCallback(() => {
    // Helper to get full object by id from essentialMenu or foodItem
    const getAddonObj = (id: number) =>
      (essentialMenu?.add_ons || []).find((a: any) => a.id === id) ||
      (foodItem?.add_ons || []).find((a: any) => a.id === id) || { id };

    const getBaseObj = (id: number) =>
      (essentialMenu?.bases || []).find((b: any) => b.id === id) ||
      (foodItem?.bases || []).find((b: any) => b.id === id) || { id };

    const getCrustObj = (id: number) =>
      (essentialMenu?.crusts || []).find((c: any) => c.id === id) ||
      (foodItem?.crusts || []).find((c: any) => c.id === id) || { id };

    const getSaladObj = (id: number) =>
      (essentialMenu?.salads || []).find((s: any) => s.id === id) ||
      (foodItem?.salads || []).find((s: any) => s.id === id) || { id };

    const getSauceObj = (id: number) =>
      (essentialMenu?.sauces || []).find((s: any) => s.id === id) ||
      (foodItem?.sauces || []).find((s: any) => s.id === id) || { id };

    const getToppingObj = (id: number) =>
      (essentialMenu?.toppings || []).find((t: any) => t.id === id) ||
      (foodItem?.toppings || []).find((t: any) => t.id === id) || { id };

    const getModifierObj = (id: number) =>
      (essentialMenu?.modifiers || []).find((m: any) => m.id === id) ||
      (foodItem?.modifiers || []).find((m: any) => m.id === id) || { id };

    // Separate default and extra items
    const defaultAddOnIds = (foodItem?.add_ons || []).map((a: any) => a.id);
    const defaultBaseIds = (foodItem?.bases || []).map((b: any) => b.id);
    const defaultCrustIds = (foodItem?.crusts || []).map((c: any) => c.id);
    const defaultSaladIds = (foodItem?.salads || []).map((s: any) => s.id);
    const defaultSauceIds = (foodItem?.sauces || []).map((s: any) => s.id);
    const defaultToppingIds = (foodItem?.toppings || []).map((t: any) => t.id);

    // Build cart data
    const cartData: any = {
      uuid: uuidv4(),
      id: foodItem?.id,
      menu_item_id: foodItem?.menu_item_id,
      main_item: foodItem,
      name: foodItem.name,
      quantity,
      type : "reservation",
      selectedVariant: selectedVariant,
      price: parseFloat(perItemPrice.toFixed(2)),
    };

    // Add ingredients if exists
    if (foodItem?.ingredients && Array.isArray(foodItem.ingredients)) {
      cartData.ingredients = foodItem.ingredients.map(
        (ing: any) => ing.id || ing,
      );
    }

    // Add allergens if exists
    if (foodItem?.allergens && Array.isArray(foodItem.allergens)) {
      cartData.allergens = foodItem.allergens.map((all: any) => all.id || all);
    }

    // Add default add_ons (with default: true, canceled: true/false)
    const defaultAddOns = selectedAddOns
      .filter((id) => defaultAddOnIds.includes(id))
      .map((id) => ({
        ...getAddonObj(id),
        canceled: false,
        default: true,
      }));

    const canceledAddOns = removedDefaultAddOns.map((id) => ({
      ...getAddonObj(id),
      canceled: true,
      default: true,
    }));

    if (defaultAddOns.length > 0 || canceledAddOns.length > 0) {
      cartData.add_ons = [...defaultAddOns, ...canceledAddOns];
    }

    // Add extra add_ons (non-default selected items)
    const extraAddOns = selectedAddOns
      .filter((id) => !defaultAddOnIds.includes(id))
      .map((id) => getAddonObj(id));

    if (extraAddOns.length > 0) {
      cartData.extraAddon = extraAddOns;
    }

    // Same for bases
    const defaultBases = selectedBases
      .filter((id) => defaultBaseIds.includes(id))
      .map((id) => ({
        ...getBaseObj(id),
        canceled: false,
        default: true,
      }));

    const canceledBases = removedDefaultBases.map((id) => ({
      ...getBaseObj(id),
      canceled: true,
      default: true,
    }));

    if (defaultBases.length > 0 || canceledBases.length > 0) {
      cartData.bases = [...defaultBases, ...canceledBases];
    }

    const extraBases = selectedBases
      .filter((id) => !defaultBaseIds.includes(id))
      .map((id) => getBaseObj(id));

    if (extraBases.length > 0) {
      cartData.extraBases = extraBases;
    }

    // Same for crusts
    const defaultCrusts = selectedCrusts
      .filter((id) => defaultCrustIds.includes(id))
      .map((id) => ({
        ...getCrustObj(id),
        canceled: false,
        default: true,
      }));

    const canceledCrusts = removedDefaultCrusts.map((id) => ({
      ...getCrustObj(id),
      canceled: true,
      default: true,
    }));

    if (defaultCrusts.length > 0 || canceledCrusts.length > 0) {
      cartData.crusts = [...defaultCrusts, ...canceledCrusts];
    }

    const extraCrusts = selectedCrusts
      .filter((id) => !defaultCrustIds.includes(id))
      .map((id) => getCrustObj(id));

    if (extraCrusts.length > 0) {
      cartData.extraCrusts = extraCrusts;
    }

    // Same for salads
    const defaultSalads = selectedSalads
      .filter((id) => defaultSaladIds.includes(id))
      .map((id) => ({
        ...getSaladObj(id),
        canceled: false,
        default: true,
      }));

    const canceledSalads = removedDefaultSalads.map((id) => ({
      ...getSaladObj(id),
      canceled: true,
      default: true,
    }));

    if (defaultSalads.length > 0 || canceledSalads.length > 0) {
      cartData.salads = [...defaultSalads, ...canceledSalads];
    }

    const extraSalads = selectedSalads
      .filter((id) => !defaultSaladIds.includes(id))
      .map((id) => getSaladObj(id));

    if (extraSalads.length > 0) {
      cartData.extraSalads = extraSalads;
    }

    // Same for sauces
    const defaultSauces = selectedSauces
      .filter((id) => defaultSauceIds.includes(id))
      .map((id) => ({
        ...getSauceObj(id),
        canceled: false,
        default: true,
      }));

    const canceledSauces = removedDefaultSauces.map((id) => ({
      ...getSauceObj(id),
      canceled: true,
      default: true,
    }));

    if (defaultSauces.length > 0 || canceledSauces.length > 0) {
      cartData.sauces = [...defaultSauces, ...canceledSauces];
    }

    const extraSauces = selectedSauces
      .filter((id) => !defaultSauceIds.includes(id))
      .map((id) => getSauceObj(id));

    if (extraSauces.length > 0) {
      cartData.extraSauces = extraSauces;
    }

    // Same for toppings
    const defaultToppings = selectedToppings
      .filter((id) => defaultToppingIds.includes(id))
      .map((id) => ({
        ...getToppingObj(id),
        canceled: false,
        default: true,
      }));

    const canceledToppings = removedDefaultToppings.map((id) => ({
      ...getToppingObj(id),
      canceled: true,
      default: true,
    }));

    if (defaultToppings.length > 0 || canceledToppings.length > 0) {
      cartData.toppings = [...defaultToppings, ...canceledToppings];
    }

    const extraToppings = selectedToppings
      .filter((id) => !defaultToppingIds.includes(id))
      .map((id) => getToppingObj(id));

    if (extraToppings.length > 0) {
      cartData.extraToppings = extraToppings;
    }

    // Modifiers (full objects with prefix)
    if (selectedModifiers.length > 0) {
      cartData.modifiers = selectedModifiers;
    }

    dispatch(addItem(cartData));
    resetCustomizationState();
    setOpen(false);
  }, [
    foodItem,
    quantity,
    selectedVariant,
    selectedAddOns,
    selectedBases,
    selectedCrusts,
    selectedSalads,
    selectedSauces,
    selectedToppings,
    removedDefaultAddOns,
    removedDefaultBases,
    removedDefaultCrusts,
    removedDefaultSalads,
    removedDefaultSauces,
    removedDefaultToppings,
    selectedModifiers,
    totalPrice,
    essentialMenu?.add_ons,
    essentialMenu?.bases,
    essentialMenu?.crusts,
    essentialMenu?.salads,
    essentialMenu?.sauces,
    essentialMenu?.toppings,
    essentialMenu?.modifiers,
    dispatch,
    resetCustomizationState,
  ]);

  const dialogOpen = () => {
    setOpen(true);
  };

  return (
    <>
      <Button
        onClick={() => dialogOpen()}
        className="rounded-full w-full"
        variant={"outline"}
      >
        Customize
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-3xl w-full p-0 gap-0 bg-white dark:bg-zinc-950 border-none shadow-2xl sm:rounded-xl overflow-hidden flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="px-6 pt-6 pb-2 flex items-center justify-between shrink-0">
            <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {displayName || "Item"} Details
            </DialogTitle>
            {/* Close button is automatically provided by DialogContent, but we rely on default positioning */}
          </div>

          {/* Scrollable Body */}
          <div className="p-6 overflow-y-auto custom-scrollbar">
            {/* Top Section: Image & Description */}
            <div className="flex flex-col md:flex-row gap-6 mb-8">
              {/* Image */}
              <div className="relative w-full md:w-64 shrink-0">
                <div className="aspect-square rounded-lg overflow-hidden relative">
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

                  {foodItem?.alcohol_percentage == 0 && (
                    <div className="absolute top-3 left-3 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center backdrop-blur-sm">
                      <span className="text-[#C08C5D] font-bold text-xs">
                        H
                      </span>
                    </div>
                  )}

                  {Number(calorie) > 0 && (
                    <div className="absolute bottom-3 right-3 bg-black/70 px-3 py-1 rounded-md backdrop-blur-sm">
                      <span className="text-[#FBBF24] font-medium text-xs">
                        {calorie} Kcal
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="flex flex-col gap-3">
                <h3 className="text-xl font-medium text-[#C08C5D]">
                  {formatCurrency(
                    getChannelPrice(selectedVariantData, "reservation") ||
                      getChannelPrice(foodItem, "reservation") ||
                      0,
                  )}
                </h3>
                {foodItem?.allergens && foodItem?.allergens.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {foodItem.allergens.map((allergen: any) => (
                      <span
                        key={allergen?.id}
                        className="px-3 py-1 bg-[#757575] text-white text-[10px] font-bold rounded-full uppercase"
                      >
                        {allergen?.short_name}
                      </span>
                    ))}
                  </div>
                )}
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mt-2 text-justify">
                  {foodItem?.description || "No description available"}
                </p>
              </div>
            </div>

            {/* --- Size Variant --- */}
            {channelVariants.length > 0 && (
              <>
                <SectionHeader title="Size Variants" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {channelVariants.map((variant: any) => (
                    <OptionCard
                      key={variant?.id}
                      label={variant?.name}
                      detail={
                        Number(variant?.calorie_amount) > 0
                          ? `${variant?.calorie_amount} kcal`
                          : undefined
                      }
                      subLabel={formatCurrency(getChannelPrice(variant, "reservation") || 0)}
                      selected={selectedVariant === variant?.id}
                      onClick={() => setSelectedVariant(variant?.id)}
                      tooltip={false}
                    />
                  ))}
                </div>
              </>
            )}

            {loading ? (
              <div className="space-y-6">
                {[1, 2].map((i) => (
                  <div key={i} className="">
                    <div className="flex items-center gap-4 my-2.5">
                      <div className="h-6 w-24 bg-gray-100 dark:bg-zinc-800 rounded animate-pulse" />
                      <div className="h-px w-full bg-gray-100 dark:bg-zinc-800" />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[1, 2, 3, 4].map((j) => (
                        <div
                          key={j}
                          className="h-[68px] rounded-md bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 animate-pulse flex flex-col justify-center px-4"
                        >
                          <div className="h-3 w-2/3 bg-gray-100 dark:bg-zinc-800 rounded mb-2" />
                          <div className="h-2 w-1/3 bg-gray-100 dark:bg-zinc-800 rounded" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                {/* --- Add-ons --- */}
                {essentialMenu?.add_ons &&
                  essentialMenu?.add_ons.length > 0 && (
                    <>
                      <SectionHeader title="Add-ons" />
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                        {essentialMenu.add_ons.map((addon: any) => {
                          const isDefault =
                            Array.isArray(foodItem?.add_ons) &&
                            foodItem.add_ons.some(
                              (a: any) => a.id === addon.id,
                            );
                          const removed =
                            isDefault &&
                            removedDefaultAddOns.includes(addon.id);
                          // Show price only if not default, otherwise show 'Free'
                          const subLabel = isDefault
                            ? "Free"
                            : addon?.price > 0
                              ? `+${formatCurrency(addon?.price || 0)}`
                              : "Free";
                          return (
                            <OptionCard
                              key={addon?.id}
                              tooltip
                              label={addon?.name}
                              subLabel={subLabel}
                              selected={selectedAddOns.includes(addon?.id)}
                              onClick={() => toggleAddOn(addon?.id)}
                              isDefault={isDefault}
                              removed={removed}
                            />
                          );
                        })}
                      </div>
                    </>
                  )}
                {/* --- Bases --- */}
                {essentialMenu?.bases && essentialMenu?.bases.length > 0 && (
                  <>
                    <SectionHeader title="Bases" />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                      {essentialMenu.bases.map((base: any) => {
                        const isDefault =
                          Array.isArray(foodItem?.bases) &&
                          foodItem.bases.some((b: any) => b.id === base.id);
                        const removed =
                          isDefault && removedDefaultBases.includes(base.id);
                        const subLabel = isDefault
                          ? "Free"
                          : base?.price > 0
                            ? `+${formatCurrency(base?.price || 0)}`
                            : "Free";
                        return (
                          <OptionCard
                            key={base?.id}
                            tooltip
                            label={base?.name}
                            subLabel={subLabel}
                            selected={selectedBases.includes(base?.id)}
                            onClick={() => toggleBase(base?.id)}
                            isDefault={isDefault}
                            removed={removed}
                          />
                        );
                      })}
                    </div>
                  </>
                )}

                {/* --- Crusts --- */}
                {essentialMenu?.crusts && essentialMenu?.crusts.length > 0 && (
                  <>
                    <SectionHeader title="Crusts" />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                      {essentialMenu.crusts.map((crust: any) => {
                        const isDefault =
                          Array.isArray(foodItem?.crusts) &&
                          foodItem.crusts.some((c: any) => c.id === crust.id);
                        const removed =
                          isDefault && removedDefaultCrusts.includes(crust.id);
                        const subLabel = isDefault
                          ? "Free"
                          : crust?.price > 0
                            ? `+${formatCurrency(crust?.price || 0)}`
                            : "Free";
                        return (
                          <OptionCard
                            key={crust?.id}
                            tooltip
                            label={crust?.name}
                            subLabel={subLabel}
                            selected={selectedCrusts.includes(crust?.id)}
                            onClick={() => toggleCrust(crust?.id)}
                            isDefault={isDefault}
                            removed={removed}
                          />
                        );
                      })}
                    </div>
                  </>
                )}

                {/* --- Salads --- */}
                {essentialMenu?.salads && essentialMenu?.salads.length > 0 && (
                  <>
                    <SectionHeader title="Salads" />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                      {essentialMenu.salads.map((salad: any) => {
                        const isDefault =
                          Array.isArray(foodItem?.salads) &&
                          foodItem.salads.some((s: any) => s.id === salad.id);
                        const removed =
                          isDefault && removedDefaultSalads.includes(salad.id);
                        const subLabel = isDefault
                          ? "Free"
                          : salad?.price > 0
                            ? `+${formatCurrency(salad?.price || 0)}`
                            : "Free";
                        return (
                          <OptionCard
                            key={salad?.id}
                            tooltip
                            label={salad?.name}
                            subLabel={subLabel}
                            selected={selectedSalads.includes(salad?.id)}
                            onClick={() => toggleSalad(salad?.id)}
                            isDefault={isDefault}
                            removed={removed}
                          />
                        );
                      })}
                    </div>
                  </>
                )}

                {/* --- Sauces --- */}
                {essentialMenu?.sauces && essentialMenu?.sauces.length > 0 && (
                  <>
                    <SectionHeader title="Sauces" />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                      {essentialMenu.sauces.map((sauce: any) => {
                        const isDefault =
                          Array.isArray(foodItem?.sauces) &&
                          foodItem.sauces.some((s: any) => s.id === sauce.id);
                        const removed =
                          isDefault && removedDefaultSauces.includes(sauce.id);
                        const subLabel = isDefault
                          ? "Free"
                          : sauce?.price > 0
                            ? `+${formatCurrency(sauce?.price || 0)}`
                            : "Free";
                        return (
                          <OptionCard
                            key={sauce?.id}
                            tooltip
                            label={sauce?.name}
                            subLabel={subLabel}
                            selected={selectedSauces.includes(sauce?.id)}
                            onClick={() => toggleSauce(sauce?.id)}
                            isDefault={isDefault}
                            removed={removed}
                          />
                        );
                      })}
                    </div>
                  </>
                )}

                {/* --- Toppings --- */}
                {essentialMenu?.toppings &&
                  essentialMenu?.toppings.length > 0 && (
                    <>
                      <SectionHeader title="Toppings" />
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                        {essentialMenu.toppings.map((topping: any) => {
                          const isDefault =
                            Array.isArray(foodItem?.toppings) &&
                            foodItem.toppings.some(
                              (t: any) => t.id === topping.id,
                            );
                          const removed =
                            isDefault &&
                            removedDefaultToppings.includes(topping.id);
                          const subLabel = isDefault
                            ? "Free"
                            : topping?.price > 0
                              ? `+${formatCurrency(topping?.price || 0)}`
                              : "Free";
                          return (
                            <OptionCard
                              key={topping?.id}
                              tooltip
                              label={topping?.name}
                              subLabel={subLabel}
                              selected={selectedToppings.includes(topping?.id)}
                              onClick={() => toggleTopping(topping?.id)}
                              isDefault={isDefault}
                              removed={removed}
                            />
                          );
                        })}
                      </div>
                    </>
                  )}

                {/* --- Modifier --- */}
                {essentialMenu?.modifiers &&
                  essentialMenu?.modifiers?.length > 0 && (
                    <>
                      <div className="flex flex-wrap gap-3">
                        <div className="">
                          <SectionHeader title="Modifier" />
                          <div className="flex flex-wrap gap-3">
                            <PillOption
                              label="No"
                              selected={selectedModifierPrefix === "No"}
                              onClick={() => handlePrefixChange("No")}
                            />
                            <PillOption
                              label="Less"
                              selected={selectedModifierPrefix === "Less"}
                              onClick={() => handlePrefixChange("Less")}
                            />
                            <PillOption
                              label="More"
                              selected={selectedModifierPrefix === "More"}
                              onClick={() => handlePrefixChange("More")}
                            />
                            <PillOption
                              label="Extra"
                              selected={selectedModifierPrefix === "Extra"}
                              onClick={() => handlePrefixChange("Extra")}
                            />
                          </div>
                        </div>
                      </div>
                      {selectedModifierPrefix && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 mt-4 gap-4 mb-6">
                          {essentialMenu.modifiers?.map((mod: any) => {
                            const isSelectedInCurrentPrefix =
                              selectedModifiers.some(
                                (m: any) =>
                                  m.id === mod.id &&
                                  m.preFix === selectedModifierPrefix,
                              );
                            const otherPrefixes = selectedModifiers
                              .filter((m: any) => m.id === mod.id)
                              .map((m: any) => m.preFix)
                              .filter(
                                (p: string) => p !== selectedModifierPrefix,
                              );

                            const subLabel =
                              otherPrefixes.length > 0
                                ? `Selected in ${otherPrefixes.join(", ")}`
                                : undefined;

                            return (
                              <OptionCard
                                key={mod?.id}
                                label={mod?.name}
                                subLabel={subLabel}
                                selected={isSelectedInCurrentPrefix}
                                otherPrefixes={otherPrefixes}
                                disabled={
                                  otherPrefixes.length > 0 &&
                                  !isSelectedInCurrentPrefix
                                }
                                onClick={() => toggleModifier(mod)}
                                tooltip={false}
                              />
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 bg-white dark:bg-zinc-950 border-t border-gray-100 dark:border-zinc-800 shrink-0">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              {/* Quantity */}
              <div className="flex items-center gap-4 w-full md:w-auto">
                <span className="text-gray-700 dark:text-gray-300 font-medium">
                  Quantity
                </span>
                <div className="flex items-center bg-[#C08C5D] rounded-md text-white h-12">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="px-4 h-full hover:bg-black/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-2 font-semibold min-w-8 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= 10}
                    className="px-4 h-full hover:bg-black/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Total Price */}
              <div className="text-[#C08C5D] text-2xl font-medium">
                {formatCurrency(totalPrice)}
              </div>

              {/* Add to Cart */}
              <Button
                onClick={(e) => {
                  handleAddToCart();
                  triggerAddToCartAnimation(e, foodItem?.file_manager_url);
                }}
                className="w-full md:w-auto px-10 h-12 bg-[#C08C5D] hover:bg-[#a6764b] text-white text-lg rounded-md transition-colors"
              >
                Add to Cart
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
