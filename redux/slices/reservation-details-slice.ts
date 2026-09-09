import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ReservationData {
  id?: number | string;
  customer_name?: string;
  customer_phone?: string;
  reservation_date?: string;
  start_time?: string;
  end_time?: string;
  guest?: number;
  note?: string;
  [key: string]: any;
}

interface ReservationDetailsState {
  data: ReservationData | null;
  loading: boolean;
  error: string | null;
}

const initialState: ReservationDetailsState = {
  data: null,
  loading: false,
  error: null,
};

export const reservationDetailsSlice = createSlice({
  name: "reservationDetails",
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setReservationData: (state, action: PayloadAction<ReservationData>) => {
      state.data = action.payload;
      state.error = null;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
    },
    clearReservationDetails: (state) => {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setLoading,
  setReservationData,
  setError,
  clearReservationDetails,
} = reservationDetailsSlice.actions;
export default reservationDetailsSlice.reducer;
