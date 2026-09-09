import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { createOrder } from "@/lib/api/place-order";

// Place Order Slice

// Thunk: placeOrder
export const placeOrder = createAsyncThunk(
  "placeOrder/placeOrder",
  async (
    payload: {
      orderData: any;
      reservationId?: string | null;
      reservationKey?: string | null;
    },
    { rejectWithValue },
  ) => {
    try {
      const { orderData, reservationId, reservationKey } = payload;
      const res: any = await createOrder(
        orderData,
        reservationId,
        reservationKey,
      );
      if (res && res.status === "success") return res.data;
      return rejectWithValue((res && res.message) || "Failed to place order");
    } catch (err: any) {
      return rejectWithValue(err?.message || "Failed to place order");
    }
  },
);

// Initial state
const initialState = {
  order: null as any,
  loading: false,
  error: null as string | null,
};

export const placeOrderSlice = createSlice({
  name: "placeOrder",
  initialState,
  reducers: {
    clearOrder: (state) => {
      state.order = null;
      state.error = null;
    },
    setOrder: (state, action) => {
      state.order = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.order = action.payload;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearOrder, setOrder } = placeOrderSlice.actions;
export default placeOrderSlice.reducer;
