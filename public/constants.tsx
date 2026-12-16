import {
  GlassWater,
  Utensils,
  Coffee,
  Pizza,
  Sandwich,
  Fish,
  Flame,
  Trophy,
  Soup,
  Gift,
  // BowlChopsticks,
  Beer,
} from "lucide-react";
import { ReactNode } from "react";

export const navMenu = [
  {
    name: "Home",
    path: "/",
  },
  {
    name: "Menu",
    path: "/menu",
  },
  {
    name: "About us",
    path: "/about",
  },
  {
    name: "Contact",
    path: "/contact",
  },
];


export const categoryIconMap: Record<string, ReactNode> = {
  drink: <GlassWater className="w-4 h-4" />,
  standard_food: <Utensils className="w-4 h-4" />,
  dessert: <Coffee className="w-4 h-4" />,
  tea_coffee: <Coffee className="w-4 h-4" />,
  pizza: <Pizza className="w-4 h-4" />,
  burger: <Sandwich className="w-4 h-4" />,
  kebab: <Utensils className="w-4 h-4" />,
  fish_chip: <Fish className="w-4 h-4" />,
  combo_meal: <Utensils className="w-4 h-4" />,
  meal_offer: <Gift className="w-4 h-4" />,
  drink_offer: <Beer className="w-4 h-4" />,
  course: <Soup className="w-4 h-4" />,
  "special-menu": <Flame className="w-4 h-4" />,
  dish_of_the_day: <Utensils className="w-4 h-4" />,
  sunday_roast: <Flame className="w-4 h-4" />,
  banquet_night: <Trophy className="w-4 h-4" />,
  buffet: <Utensils className="w-4 h-4" />,
  christmas_lunch_table: <Gift className="w-4 h-4" />,
  party_occasion_platter_sample: <Flame className="w-4 h-4" />,
};
