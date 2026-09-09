"use client";

import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import storage from "redux-persist/lib/storage";
import { authSlice } from "./slices/auth-slice";
import { cartSlice } from "./slices/cart-slice";
import { essentialMenuSlice } from "./slices/essentail-menu-slice";
import { placeOrderSlice } from "./slices/place-order-slice";
import allSettingsSlice from "./slices/all-settings-slice";
import reservationDetailsSlice from "./slices/reservation-details-slice";
import type { EnhancedStore } from "@reduxjs/toolkit";
import type { PersistConfig } from "redux-persist";


// Combine slices
const rootReducer = combineReducers({
  auth: authSlice.reducer,
  cart: cartSlice.reducer,
  essentialMenu: essentialMenuSlice.reducer,
  placeOrder: placeOrderSlice.reducer,
  allSettings: allSettingsSlice,
  reservationDetails: reservationDetailsSlice,
});

export type RootReducer = typeof rootReducer;

const persistConfig: PersistConfig<ReturnType<typeof rootReducer>> = {
  key: "root",
  storage,
  whitelist: ["auth", "cart", ],
};

const persistedReducer = persistReducer<ReturnType<typeof rootReducer>>(
  persistConfig,
  rootReducer
);

export const store: EnhancedStore<
  ReturnType<typeof rootReducer>,
  any,
  any
> = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
