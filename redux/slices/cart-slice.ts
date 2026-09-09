// import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// interface CartItem {
//   price: number;
//   uuid?: string;
//   [key: string]: any;
// }

// interface CartState {
//   items: CartItem[];
// }

// const initialState: CartState = {
//   items: [],
// };

// export const cartSlice = createSlice({
//   name: "cart",
//   initialState,
//   reducers: {
//     addItem: (state, action: PayloadAction<CartItem>) => {
//       state.items.push(action.payload);
//     },
//     removeItem: (state, action: PayloadAction<string>) => {
//       state.items = state.items.filter(
//         (item) => item.uuid !== action.payload && item.id !== action.payload,
//       );
//     },
//     updateQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
//       const item = state.items.find(
//         (item) => item.uuid === action.payload.id || item.id === action.payload.id,
//       );
//       if (item) {
//         item.quantity = action.payload.quantity;
//       }
//     },
//     clearCart: (state) => {
//       state.items = [];
//     },
//   },
// });

// export const { addItem, removeItem, updateQuantity, clearCart } = cartSlice.actions;
// export default cartSlice.reducer;

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CartItem {
  price: number;
  uuid?: string;
  [key: string]: any;
}

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

const getTodayDayNumber = () => {
  const jsDay = new Date().getDay(); 
  return jsDay === 0 ? 7 : jsDay;
};

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<CartItem>) => {
      state.items.push(action.payload);
    },

    removeItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (item) => item.uuid !== action.payload && item.id !== action.payload,
      );
    },

    updateQuantity: (
      state,
      action: PayloadAction<{ id: string; quantity: number }>,
    ) => {
      const item = state.items.find(
        (item) =>
          item.uuid === action.payload.id || item.id === action.payload.id,
      );
      if (item) {
        item.quantity = action.payload.quantity;
      }
    },

    clearCart: (state) => {
      state.items = [];
    },

    cleanInvalidCombos: (state, action: PayloadAction<CartItem[]>) => {
      const incomingItems = action.payload;
      const today = getTodayDayNumber();

      const cleanedItems = incomingItems.filter((item) => {
        if (
          !item.main_item?.combo_days ||
          !Array.isArray(item.main_item.combo_days)
        ) {
          return true;
        }

        const comboDays = item.main_item.combo_days;
        const activeDays = comboDays.filter((d: any) => d.is_active === 1);
        const isMatched = activeDays.some(
          (d: any) => Number(d.day_number) === today,
        );
        return isMatched;
      });

      state.items = cleanedItems;
    },
  },
});

export const {
  addItem,
  removeItem,
  updateQuantity,
  clearCart,
  cleanInvalidCombos,
} = cartSlice.actions;

export default cartSlice.reducer;
