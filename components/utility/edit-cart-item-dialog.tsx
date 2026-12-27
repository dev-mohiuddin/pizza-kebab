"use client";
import Image from "next/image";
import { v4 as uuidv4 } from "uuid";
import { useEffect } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Minus, Plus } from "lucide-react";
import { cn, formatCurrency, filterVariantsForChannel, getChannelPrice } from "@/lib/utils";
import { useState, useMemo, useCallback } from "react";
import { updateQuantity, removeItem, addItem } from "@/redux/slices/cart-slice";
import { fetchEssentialMenu } from "@/redux/slices/essentail-menu-slice";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/redux";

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
      {/* Hide price for default (free) items */}
      {!isDefault && detail && (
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

interface EditCartItemDialogProps {
  cartItem: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function EditCartItemDialog({
  cartItem,
  open,
  onOpenChange,
}: EditCartItemDialogProps) {
  const dispatch = useDispatch<AppDispatch>();
  const foodItem = cartItem?.main_item;
  const priceChannel = cartItem?.type === "reservation" ? "reservation" : "online";

  // Initialize states from cart data (including both defaults and extras)
  const [selectedVariant, setSelectedVariant] = useState<number | null>(
    cartItem?.selectedVariant || null,
  );

  // Extract IDs from cart data for defaults AND extras
  const [selectedAddOns, setSelectedAddOns] = useState<number[]>(
    (
      cartItem?.add_ons
        ?.filter((a: any) => !a.canceled)
        .map((a: any) => a.id) || []
    ).concat(cartItem?.extraAddon?.map((a: any) => a.id) || []),
  );
  const [selectedBases, setSelectedBases] = useState<number[]>(
    (
      cartItem?.bases?.filter((b: any) => !b.canceled).map((b: any) => b.id) ||
      []
    ).concat(cartItem?.extraBases?.map((b: any) => b.id) || []),
  );
  const [selectedCrusts, setSelectedCrusts] = useState<number[]>(
    (
      cartItem?.crusts?.filter((c: any) => !c.canceled).map((c: any) => c.id) ||
      []
    ).concat(cartItem?.extraCrusts?.map((c: any) => c.id) || []),
  );
  const [selectedSalads, setSelectedSalads] = useState<number[]>(
    (
      cartItem?.salads?.filter((s: any) => !s.canceled).map((s: any) => s.id) ||
      []
    ).concat(cartItem?.extraSalads?.map((s: any) => s.id) || []),
  );
  const [selectedSauces, setSelectedSauces] = useState<number[]>(
    (
      cartItem?.sauces?.filter((s: any) => !s.canceled).map((s: any) => s.id) ||
      []
    ).concat(cartItem?.extraSauces?.map((s: any) => s.id) || []),
  );
  const [selectedToppings, setSelectedToppings] = useState<number[]>(
    (
      cartItem?.toppings
        ?.filter((t: any) => !t.canceled)
        .map((t: any) => t.id) || []
    ).concat(cartItem?.extraToppings?.map((t: any) => t.id) || []),
  );
  const [selectedModifiers, setSelectedModifiers] = useState<any[]>(
    cartItem?.modifiers || [],
  );
  const [selectedModifierPrefix, setSelectedModifierPrefix] = useState<
    string | null
  >(
    cartItem?.modifiers && cartItem.modifiers.length > 0
      ? cartItem.modifiers[0]?.preFix
      : null,
  );

  const [quantity, setQuantity] = useState(cartItem?.quantity || 1);

  // Track removed defaults
  const [removedDefaultAddOns, setRemovedDefaultAddOns] = useState<number[]>(
    cartItem?.add_ons?.filter((a: any) => a.canceled).map((a: any) => a.id) ||
      [],
  );
  const [removedDefaultBases, setRemovedDefaultBases] = useState<number[]>(
    cartItem?.bases?.filter((b: any) => b.canceled).map((b: any) => b.id) || [],
  );
  const [removedDefaultCrusts, setRemovedDefaultCrusts] = useState<number[]>(
    cartItem?.crusts?.filter((c: any) => c.canceled).map((c: any) => c.id) ||
      [],
  );
  const [removedDefaultSalads, setRemovedDefaultSalads] = useState<number[]>(
    cartItem?.salads?.filter((s: any) => s.canceled).map((s: any) => s.id) ||
      [],
  );
  const [removedDefaultSauces, setRemovedDefaultSauces] = useState<number[]>(
    cartItem?.sauces?.filter((s: any) => s.canceled).map((s: any) => s.id) ||
      [],
  );
  const [removedDefaultToppings, setRemovedDefaultToppings] = useState<
    number[]
  >(
    cartItem?.toppings?.filter((t: any) => t.canceled).map((t: any) => t.id) ||
      [],
  );

  const { essentialMenu, loading } = useSelector(
    (state: any) => state.essentialMenu,
  );

  // Get selected variant data
  const channelVariants = useMemo(
    () => filterVariantsForChannel(foodItem?.variants, priceChannel),
    [foodItem?.variants, priceChannel],
  );

  const selectedVariantData = useMemo(
    () =>
      channelVariants.find((v: any) => v.id === selectedVariant) ||
      foodItem?.selectedVariant,
    [selectedVariant, channelVariants, foodItem?.selectedVariant],
  );

  const displayName = selectedVariantData
    ? `${foodItem?.name} (${selectedVariantData?.name})`
    : foodItem?.name;

  // Calculate total price (per unit * quantity)
  const totalPrice = useMemo(() => {
    // Determine base price: use selected variant price if available, otherwise use original cart item's per-unit price
    let basePrice = 0;
    const channelPrice =
      getChannelPrice(selectedVariantData, priceChannel) ||
      getChannelPrice(foodItem, priceChannel);
    if (channelPrice) {
      basePrice = parseFloat(String(channelPrice)) || 0;
    } else {
      const totalCartPrice = cartItem?.price || 0;
      basePrice = cartItem?.quantity > 0 ? totalCartPrice : totalCartPrice;
    }

    // Calculate extra prices (non-default selected items)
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
    foodItem,
    priceChannel,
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

  // Reset all states when cartItem changes (when user opens different cart item)
  useEffect(() => {
    if (cartItem) {
      setSelectedVariant(cartItem?.selectedVariant || null);
      setSelectedAddOns(
        (
          cartItem?.add_ons
            ?.filter((a: any) => !a.canceled)
            .map((a: any) => a.id) || []
        ).concat(cartItem?.extraAddon?.map((a: any) => a.id) || []),
      );
      setSelectedBases(
        (
          cartItem?.bases
            ?.filter((b: any) => !b.canceled)
            .map((b: any) => b.id) || []
        ).concat(cartItem?.extraBases?.map((b: any) => b.id) || []),
      );
      setSelectedCrusts(
        (
          cartItem?.crusts
            ?.filter((c: any) => !c.canceled)
            .map((c: any) => c.id) || []
        ).concat(cartItem?.extraCrusts?.map((c: any) => c.id) || []),
      );
      setSelectedSalads(
        (
          cartItem?.salads
            ?.filter((s: any) => !s.canceled)
            .map((s: any) => s.id) || []
        ).concat(cartItem?.extraSalads?.map((s: any) => s.id) || []),
      );
      setSelectedSauces(
        (
          cartItem?.sauces
            ?.filter((s: any) => !s.canceled)
            .map((s: any) => s.id) || []
        ).concat(cartItem?.extraSauces?.map((s: any) => s.id) || []),
      );
      setSelectedToppings(
        (
          cartItem?.toppings
            ?.filter((t: any) => !t.canceled)
            .map((t: any) => t.id) || []
        ).concat(cartItem?.extraToppings?.map((t: any) => t.id) || []),
      );
      setSelectedModifiers(cartItem?.modifiers || []);
      setSelectedModifierPrefix(
        cartItem?.modifiers && cartItem.modifiers.length > 0
          ? cartItem.modifiers[0]?.preFix
          : null,
      );
      setQuantity(cartItem?.quantity || 1);
      setRemovedDefaultAddOns(
        cartItem?.add_ons
          ?.filter((a: any) => a.canceled)
          .map((a: any) => a.id) || [],
      );
      setRemovedDefaultBases(
        cartItem?.bases?.filter((b: any) => b.canceled).map((b: any) => b.id) ||
          [],
      );
      setRemovedDefaultCrusts(
        cartItem?.crusts
          ?.filter((c: any) => c.canceled)
          .map((c: any) => c.id) || [],
      );
      setRemovedDefaultSalads(
        cartItem?.salads
          ?.filter((s: any) => s.canceled)
          .map((s: any) => s.id) || [],
      );
      setRemovedDefaultSauces(
        cartItem?.sauces
          ?.filter((s: any) => s.canceled)
          .map((s: any) => s.id) || [],
      );
      setRemovedDefaultToppings(
        cartItem?.toppings
          ?.filter((t: any) => t.canceled)
          .map((t: any) => t.id) || [],
      );
    }
  }, [cartItem]);

  useEffect(() => {
    if (open) {
      dispatch(fetchEssentialMenu(foodItem?.menu_item_id));
    }
  }, [foodItem?.menu_item_id, open, dispatch]);

  // Toggle functions
  const toggleAddOn = useCallback(
    (addOnId: number) => {
      setSelectedAddOns((prev) => {
        if (prev.includes(addOnId)) {
          // If removing and it's a default item
          const isDefault =
            Array.isArray(foodItem?.add_ons) &&
            foodItem.add_ons.some((a: any) => a.id === addOnId);
          if (isDefault) {
            setRemovedDefaultAddOns((removed) => [...removed, addOnId]);
          }
          return prev.filter((id) => id !== addOnId);
        } else {
          // If adding back a removed default item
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
          const isDefault =
            Array.isArray(foodItem?.bases) &&
            foodItem.bases.some((b: any) => b.id === baseId);
          if (isDefault) {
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
          const isDefault =
            Array.isArray(foodItem?.crusts) &&
            foodItem.crusts.some((c: any) => c.id === crustId);
          if (isDefault) {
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
          const isDefault =
            Array.isArray(foodItem?.salads) &&
            foodItem.salads.some((s: any) => s.id === saladId);
          if (isDefault) {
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
          const isDefault =
            Array.isArray(foodItem?.sauces) &&
            foodItem.sauces.some((s: any) => s.id === sauceId);
          if (isDefault) {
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
          const isDefault =
            Array.isArray(foodItem?.toppings) &&
            foodItem.toppings.some((t: any) => t.id === toppingId);
          if (isDefault) {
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

  // Quantity handler
  const handleQuantityChange = useCallback((delta: number) => {
    setQuantity((prev: number) => {
      const newQty = prev + delta;
      return newQty > 0 && newQty <= 10 ? newQty : prev;
    });
  }, []);

  // Handle Update Cart
  const handleUpdateCart = useCallback(() => {
    // Helper functions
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

    // Get default IDs
    const defaultAddOnIds = (foodItem?.add_ons || []).map((a: any) => a.id);
    const defaultBaseIds = (foodItem?.bases || []).map((b: any) => b.id);
    const defaultCrustIds = (foodItem?.crusts || []).map((c: any) => c.id);
    const defaultSaladIds = (foodItem?.salads || []).map((s: any) => s.id);
    const defaultSauceIds = (foodItem?.sauces || []).map((s: any) => s.id);
    const defaultToppingIds = (foodItem?.toppings || []).map((t: any) => t.id);

    // Build updated cart data (keep same id)
    const updatedCartData: any = {
      id: cartItem.id,
      uuid: cartItem.uuid || uuidv4(),
      menu_item_id:
        foodItem?.menu_item_id || cartItem?.menu_item_id || foodItem?.id,
      main_item: {
        ...foodItem,
        selectedVariant: selectedVariantData,
      },
      name: foodItem.name,
      quantity,
      type: cartItem?.type || "online-order",
      selectedVariant: selectedVariant,
      price: parseFloat(perItemPrice.toFixed(2)),
    };

    // Add ingredients if exists
    if (foodItem?.ingredients && Array.isArray(foodItem.ingredients)) {
      updatedCartData.ingredients = foodItem.ingredients.map(
        (ing: any) => ing.id || ing,
      );
    }

    // Add allergens if exists
    if (foodItem?.allergens && Array.isArray(foodItem.allergens)) {
      updatedCartData.allergens = foodItem.allergens.map(
        (all: any) => all.id || all,
      );
    }

    // Add default add_ons (with canceled status)
    const allDefaultAddOns = defaultAddOnIds.map((id: number) => ({
      ...getAddonObj(id),
      canceled: removedDefaultAddOns.includes(id),
      default: true,
    }));

    if (allDefaultAddOns.length > 0) {
      updatedCartData.add_ons = allDefaultAddOns;
    }

    // Add extra add_ons
    const extraAddOns = selectedAddOns
      .filter((id: number) => !defaultAddOnIds.includes(id))
      .map((id: number) => getAddonObj(id));

    if (extraAddOns.length > 0) {
      updatedCartData.extraAddon = extraAddOns;
    } else if (defaultAddOnIds.length > 0) {
      updatedCartData.extraAddon = [];
    }

    // Add default bases (with canceled status)
    const allDefaultBases = defaultBaseIds.map((id: number) => ({
      ...getBaseObj(id),
      canceled: removedDefaultBases.includes(id),
      default: true,
    }));

    if (allDefaultBases.length > 0) {
      updatedCartData.bases = allDefaultBases;
    }

    const extraBases = selectedBases
      .filter((id: number) => !defaultBaseIds.includes(id))
      .map((id: number) => getBaseObj(id));

    if (extraBases.length > 0) {
      updatedCartData.extraBases = extraBases;
    } else if (defaultBaseIds.length > 0) {
      updatedCartData.extraBases = [];
    }

    // Add default crusts (with canceled status)
    const allDefaultCrusts = defaultCrustIds.map((id: number) => ({
      ...getCrustObj(id),
      canceled: removedDefaultCrusts.includes(id),
      default: true,
    }));

    if (allDefaultCrusts.length > 0) {
      updatedCartData.crusts = allDefaultCrusts;
    }

    const extraCrusts = selectedCrusts
      .filter((id: number) => !defaultCrustIds.includes(id))
      .map((id: number) => getCrustObj(id));

    if (extraCrusts.length > 0) {
      updatedCartData.extraCrusts = extraCrusts;
    } else if (defaultCrustIds.length > 0) {
      updatedCartData.extraCrusts = [];
    }

    // Add default salads (with canceled status)
    const allDefaultSalads = defaultSaladIds.map((id: number) => ({
      ...getSaladObj(id),
      canceled: removedDefaultSalads.includes(id),
      default: true,
    }));

    if (allDefaultSalads.length > 0) {
      updatedCartData.salads = allDefaultSalads;
    }

    const extraSalads = selectedSalads
      .filter((id: number) => !defaultSaladIds.includes(id))
      .map((id: number) => getSaladObj(id));

    if (extraSalads.length > 0) {
      updatedCartData.extraSalads = extraSalads;
    } else if (defaultSaladIds.length > 0) {
      updatedCartData.extraSalads = [];
    }

    // Add default sauces (with canceled status)
    const allDefaultSauces = defaultSauceIds.map((id: number) => ({
      ...getSauceObj(id),
      canceled: removedDefaultSauces.includes(id),
      default: true,
    }));

    if (allDefaultSauces.length > 0) {
      updatedCartData.sauces = allDefaultSauces;
    }

    const extraSauces = selectedSauces
      .filter((id: number) => !defaultSauceIds.includes(id))
      .map((id: number) => getSauceObj(id));

    if (extraSauces.length > 0) {
      updatedCartData.extraSauces = extraSauces;
    } else if (defaultSauceIds.length > 0) {
      updatedCartData.extraSauces = [];
    }

    // Add default toppings (with canceled status)
    const allDefaultToppings = defaultToppingIds.map((id: number) => ({
      ...getToppingObj(id),
      canceled: removedDefaultToppings.includes(id),
      default: true,
    }));

    if (allDefaultToppings.length > 0) {
      updatedCartData.toppings = allDefaultToppings;
    }

    const extraToppings = selectedToppings
      .filter((id: number) => !defaultToppingIds.includes(id))
      .map((id: number) => getToppingObj(id));

    if (extraToppings.length > 0) {
      updatedCartData.extraToppings = extraToppings;
    } else if (defaultToppingIds.length > 0) {
      updatedCartData.extraToppings = [];
    }

    // Modifiers (full objects with prefix)
    if (selectedModifiers.length > 0) {
      updatedCartData.modifiers = selectedModifiers;
    }

    // Remove old item and add updated one
    dispatch(removeItem(cartItem.uuid || cartItem.id));
    dispatch(addItem(updatedCartData));
    onOpenChange(false);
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
    essentialMenu,
    cartItem.id,
    dispatch,
    onOpenChange,
  ]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl w-full p-0 gap-0 bg-white dark:bg-zinc-950 border-none shadow-2xl sm:rounded-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 pt-6 pb-2 flex items-center justify-between shrink-0">
          <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Edit {displayName || "Item"}
          </DialogTitle>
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
                    className="w-full h-full object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                    priority={false}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-200 dark:bg-zinc-800">
                    <span className="text-gray-500">No image</span>
                  </div>
                )}
              </div>
              {foodItem?.alcohol_percentage == 0 && (
                <div className="absolute top-3 left-3 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <span className="text-[#C08C5D] font-bold text-xs">H</span>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 flex flex-col gap-3">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                {foodItem?.name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {foodItem?.description || "No description available."}
              </p>
            </div>
          </div>

          {/* Variants Section */}
          {channelVariants.length > 0 && (
            <>
              <SectionHeader title="Choose Size" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                {channelVariants.map((variant: any) => (
                  <OptionCard
                    key={variant.id}
                    label={variant.name}
                    subLabel={formatCurrency(getChannelPrice(variant, priceChannel) || 0)}
                    tooltip={variant.name.length > 15}
                    selected={selectedVariant === variant.id}
                    onClick={() => setSelectedVariant(variant.id)}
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
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {[1, 2, 3].map((j) => (
                      <div
                        key={j}
                        className="h-[68px] rounded-md bg-gray-50 dark:bg-zinc-900/50 border border-gray-100 dark:border-zinc-800 animate-pulse flex flex-col justify-center px-4"
                      >
                        <div className="h-3 w-2/3 bg-gray-200 dark:bg-zinc-800 rounded mb-2" />
                        <div className="h-2 w-1/3 bg-gray-200 dark:bg-zinc-800 rounded" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Add-ons Section */}
              {(essentialMenu?.add_ons?.length > 0 ||
                foodItem?.add_ons?.length > 0) && (
                <>
                  <SectionHeader title="Add-ons" />
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                    {/* Default add-ons */}
                    {foodItem?.add_ons?.map((addon: any) => (
                      <OptionCard
                        key={addon.id}
                        label={addon.name}
                        subLabel="Free"
                        tooltip={addon.name.length > 15}
                        selected={selectedAddOns.includes(addon.id)}
                        removed={removedDefaultAddOns.includes(addon.id)}
                        onClick={() => toggleAddOn(addon.id)}
                        isDefault
                      />
                    ))}
                    {/* Extra add-ons from essential menu */}
                    {essentialMenu?.add_ons
                      ?.filter(
                        (addon: any) =>
                          !foodItem?.add_ons?.some(
                            (a: any) => a.id === addon.id,
                          ),
                      )
                      .map((addon: any) => (
                        <OptionCard
                          key={addon.id}
                          label={addon.name}
                          subLabel={`+${formatCurrency(addon.price || 0)}`}
                          tooltip={addon.name.length > 15}
                          selected={selectedAddOns.includes(addon.id)}
                          onClick={() => toggleAddOn(addon.id)}
                        />
                      ))}
                  </div>
                </>
              )}

              {/* Bases Section */}
              {(essentialMenu?.bases?.length > 0 ||
                foodItem?.bases?.length > 0) && (
                <>
                  <SectionHeader title="Bases" />
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                    {foodItem?.bases?.map((base: any) => (
                      <OptionCard
                        key={base.id}
                        label={base.name}
                        subLabel="Free"
                        tooltip={base.name.length > 15}
                        selected={selectedBases.includes(base.id)}
                        removed={removedDefaultBases.includes(base.id)}
                        onClick={() => toggleBase(base.id)}
                        isDefault
                      />
                    ))}
                    {essentialMenu?.bases
                      ?.filter(
                        (base: any) =>
                          !foodItem?.bases?.some((b: any) => b.id === base.id),
                      )
                      .map((base: any) => (
                        <OptionCard
                          key={base.id}
                          label={base.name}
                          subLabel={`+${formatCurrency(base.price || 0)}`}
                          tooltip={base.name.length > 15}
                          selected={selectedBases.includes(base.id)}
                          onClick={() => toggleBase(base.id)}
                        />
                      ))}
                  </div>
                </>
              )}

              {/* Crusts Section */}
              {(essentialMenu?.crusts?.length > 0 ||
                foodItem?.crusts?.length > 0) && (
                <>
                  <SectionHeader title="Crusts" />
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                    {foodItem?.crusts?.map((crust: any) => (
                      <OptionCard
                        key={crust.id}
                        label={crust.name}
                        subLabel="Free"
                        tooltip={crust.name.length > 15}
                        selected={selectedCrusts.includes(crust.id)}
                        removed={removedDefaultCrusts.includes(crust.id)}
                        onClick={() => toggleCrust(crust.id)}
                        isDefault
                      />
                    ))}
                    {essentialMenu?.crusts
                      ?.filter(
                        (crust: any) =>
                          !foodItem?.crusts?.some(
                            (c: any) => c.id === crust.id,
                          ),
                      )
                      .map((crust: any) => (
                        <OptionCard
                          key={crust.id}
                          label={crust.name}
                          subLabel={`+${formatCurrency(crust.price || 0)}`}
                          tooltip={crust.name.length > 15}
                          selected={selectedCrusts.includes(crust.id)}
                          onClick={() => toggleCrust(crust.id)}
                        />
                      ))}
                  </div>
                </>
              )}

              {/* Salads Section */}
              {(essentialMenu?.salads?.length > 0 ||
                foodItem?.salads?.length > 0) && (
                <>
                  <SectionHeader title="Salads" />
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                    {foodItem?.salads?.map((salad: any) => (
                      <OptionCard
                        key={salad.id}
                        label={salad.name}
                        subLabel="Free"
                        tooltip={salad.name.length > 15}
                        selected={selectedSalads.includes(salad.id)}
                        removed={removedDefaultSalads.includes(salad.id)}
                        onClick={() => toggleSalad(salad.id)}
                        isDefault
                      />
                    ))}
                    {essentialMenu?.salads
                      ?.filter(
                        (salad: any) =>
                          !foodItem?.salads?.some(
                            (s: any) => s.id === salad.id,
                          ),
                      )
                      .map((salad: any) => (
                        <OptionCard
                          key={salad.id}
                          label={salad.name}
                          subLabel={`+${formatCurrency(salad.price || 0)}`}
                          tooltip={salad.name.length > 15}
                          selected={selectedSalads.includes(salad.id)}
                          onClick={() => toggleSalad(salad.id)}
                        />
                      ))}
                  </div>
                </>
              )}

              {/* Sauces Section */}
              {(essentialMenu?.sauces?.length > 0 ||
                foodItem?.sauces?.length > 0) && (
                <>
                  <SectionHeader title="Sauces" />
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                    {foodItem?.sauces?.map((sauce: any) => (
                      <OptionCard
                        key={sauce.id}
                        label={sauce.name}
                        subLabel="Free"
                        tooltip={sauce.name.length > 15}
                        selected={selectedSauces.includes(sauce.id)}
                        removed={removedDefaultSauces.includes(sauce.id)}
                        onClick={() => toggleSauce(sauce.id)}
                        isDefault
                      />
                    ))}
                    {essentialMenu?.sauces
                      ?.filter(
                        (sauce: any) =>
                          !foodItem?.sauces?.some(
                            (s: any) => s.id === sauce.id,
                          ),
                      )
                      .map((sauce: any) => (
                        <OptionCard
                          key={sauce.id}
                          label={sauce.name}
                          subLabel={`+${formatCurrency(sauce.price || 0)}`}
                          tooltip={sauce.name.length > 15}
                          selected={selectedSauces.includes(sauce.id)}
                          onClick={() => toggleSauce(sauce.id)}
                        />
                      ))}
                  </div>
                </>
              )}

              {/* Toppings Section */}
              {(essentialMenu?.toppings?.length > 0 ||
                foodItem?.toppings?.length > 0) && (
                <>
                  <SectionHeader title="Toppings" />
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                    {foodItem?.toppings?.map((topping: any) => (
                      <OptionCard
                        key={topping.id}
                        label={topping.name}
                        subLabel="Free"
                        tooltip={topping.name.length > 15}
                        selected={selectedToppings.includes(topping.id)}
                        removed={removedDefaultToppings.includes(topping.id)}
                        onClick={() => toggleTopping(topping.id)}
                        isDefault
                      />
                    ))}
                    {essentialMenu?.toppings
                      ?.filter(
                        (topping: any) =>
                          !foodItem?.toppings?.some(
                            (t: any) => t.id === topping.id,
                          ),
                      )
                      .map((topping: any) => (
                        <OptionCard
                          key={topping.id}
                          label={topping.name}
                          subLabel={`+${formatCurrency(topping.price || 0)}`}
                          tooltip={topping.name.length > 15}
                          selected={selectedToppings.includes(topping.id)}
                          onClick={() => toggleTopping(topping.id)}
                        />
                      ))}
                  </div>
                </>
              )}

              {/* Modifiers Section */}
              {essentialMenu?.modifiers?.length > 0 && (
                <>
                  <div className="flex flex-wrap gap-3">
                    <div className="">
                      <SectionHeader title="Modifiers" />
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
                    <div className="grid grid-cols-2 md:grid-cols-3 mt-4 gap-3 mb-6">
                      {essentialMenu.modifiers.map((modifier: any) => {
                        const isSelectedInCurrentPrefix =
                          selectedModifiers.some(
                            (m: any) =>
                              m.id === modifier.id &&
                              m.preFix === selectedModifierPrefix,
                          );
                        const otherPrefixes = selectedModifiers
                          .filter((m: any) => m.id === modifier.id)
                          .map((m: any) => m.preFix)
                          .filter((p: string) => p !== selectedModifierPrefix);

                        const subLabel =
                          otherPrefixes.length > 0
                            ? `Selected in ${otherPrefixes.join(", ")}`
                            : undefined;

                        return (
                          <OptionCard
                            key={modifier.id}
                            label={modifier.name}
                            subLabel={subLabel}
                            tooltip={modifier.name.length > 15}
                            selected={isSelectedInCurrentPrefix}
                            otherPrefixes={otherPrefixes}
                            disabled={
                              otherPrefixes.length > 0 &&
                              !isSelectedInCurrentPrefix
                            }
                            onClick={() => toggleModifier(modifier)}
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

        {/* Footer - Fixed */}
        <div className="shrink-0 px-6 py-4 border-t border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/50">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Quantity Control */}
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

            {/* Update Cart Button */}
            <Button
              onClick={handleUpdateCart}
              className="w-full md:w-auto px-10 h-12 bg-[#C08C5D] hover:bg-[#a6764b] text-white text-lg rounded-md transition-colors"
            >
              Update Cart
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
