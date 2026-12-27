"use client";
import { Button } from "../ui/button";
import { useDispatch } from "react-redux";
import { addItem } from "@/redux/slices/cart-slice";
import { AppDispatch } from "@/redux";
import { v4 as uuidv4 } from "uuid";
import { useCartAnimation } from "@/providers/cart-animation-provider";
import { getComboMealPrice } from "@/lib/utils";

function AddToCartButton({ foodItem }: { foodItem: any }) {
  const dispatch = useDispatch<AppDispatch>();
  const { triggerAddToCartAnimation } = useCartAnimation();

  const discount_price = foodItem?.discount_price
    ? foodItem.discount_price
    : null;

  const handleAddToCart = () => {
    const price = foodItem?.combo_items
      ? getComboMealPrice(foodItem)
      : discount_price ||
        foodItem?.selectedVariant?.out_price ||
        foodItem?.price ||
        foodItem?.out_price ||
        0;
    const cartData: any = {
      uuid: uuidv4(),
      id: foodItem?.id,
      menu_item_id: foodItem?.menu_item_id,
      main_item: foodItem,
      name: foodItem.name,
      quantity: 1,
      type: "online-order",
      selectedVariant: foodItem?.selectedVariant?.id || null,
      price: parseFloat(price),
    };

    if (
      foodItem?.ingredients &&
      Array.isArray(foodItem.ingredients) &&
      foodItem.ingredients.length > 0
    ) {
      cartData.ingredients = foodItem.ingredients.map(
        (ing: any) => ing.id || ing,
      );
    }

    // Add allergens if exists (only IDs)
    if (
      foodItem?.allergens &&
      Array.isArray(foodItem.allergens) &&
      foodItem.allergens.length > 0
    ) {
      cartData.allergens = foodItem.allergens.map((all: any) => all.id || all);
    }

    // Add default add_ons with canceled: false, default: true
    if (
      foodItem?.add_ons &&
      Array.isArray(foodItem.add_ons) &&
      foodItem.add_ons.length > 0
    ) {
      cartData.add_ons = foodItem.add_ons.map((addon: any) => ({
        ...addon,
        canceled: false,
        default: true,
      }));
    }

    // Add default bases with canceled: false, default: true
    if (
      foodItem?.bases &&
      Array.isArray(foodItem.bases) &&
      foodItem.bases.length > 0
    ) {
      cartData.bases = foodItem.bases.map((base: any) => ({
        ...base,
        canceled: false,
        default: true,
      }));
    }

    // Add default crusts with canceled: false, default: true
    if (
      foodItem?.crusts &&
      Array.isArray(foodItem.crusts) &&
      foodItem.crusts.length > 0
    ) {
      cartData.crusts = foodItem.crusts.map((crust: any) => ({
        ...crust,
        canceled: false,
        default: true,
      }));
    }

    // Add default salads with canceled: false, default: true
    if (
      foodItem?.salads &&
      Array.isArray(foodItem.salads) &&
      foodItem.salads.length > 0
    ) {
      cartData.salads = foodItem.salads.map((salad: any) => ({
        ...salad,
        canceled: false,
        default: true,
      }));
    }

    // Add default sauces with canceled: false, default: true
    if (
      foodItem?.sauces &&
      Array.isArray(foodItem.sauces) &&
      foodItem.sauces.length > 0
    ) {
      cartData.sauces = foodItem.sauces.map((sauce: any) => ({
        ...sauce,
        canceled: false,
        default: true,
      }));
    }

    // Add default toppings with canceled: false, default: true
    if (
      foodItem?.toppings &&
      Array.isArray(foodItem.toppings) &&
      foodItem.toppings.length > 0
    ) {
      cartData.toppings = foodItem.toppings.map((topping: any) => ({
        ...topping,
        canceled: false,
        default: true,
      }));
    }

    if (
      foodItem?.combo_items &&
      Array.isArray(foodItem.combo_items) &&
      foodItem.combo_items.length > 0
    ) {
      cartData.combo_items = foodItem.combo_items;
    }

    // Add default modifiers (full objects)
    if (
      foodItem?.modifiers &&
      Array.isArray(foodItem.modifiers) &&
      foodItem.modifiers.length > 0
    ) {
      cartData.modifiers = foodItem.modifiers.map((modifier: any) => ({
        ...modifier,
      }));
    }

    // Extra items are empty arrays (only add keys if defaults exist)
    if (foodItem?.add_ons && foodItem.add_ons.length > 0) {
      cartData.extraAddon = [];
    }
    if (foodItem?.bases && foodItem.bases.length > 0) {
      cartData.extraBases = [];
    }
    if (foodItem?.crusts && foodItem.crusts.length > 0) {
      cartData.extraCrusts = [];
    }
    if (foodItem?.salads && foodItem.salads.length > 0) {
      cartData.extraSalads = [];
    }
    if (foodItem?.sauces && foodItem.sauces.length > 0) {
      cartData.extraSauces = [];
    }
    if (foodItem?.toppings && foodItem.toppings.length > 0) {
      cartData.extraToppings = [];
    }

    dispatch(addItem(cartData));
  };

  return (
    <Button
      onClick={(e) => {
        handleAddToCart();
        triggerAddToCartAnimation(e, foodItem?.file_manager_url);
      }}
      className="rounded-full w-full cursor-pointer"
    >
      Add to cart
    </Button>
  );
}

export default AddToCartButton;
