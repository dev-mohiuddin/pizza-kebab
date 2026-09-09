import { websiteConfig } from "@/lib/api/place-order";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// All Settings Slice

// Thunk: fetchWebsiteConfig
export const fetchWebsiteConfig = createAsyncThunk(
  "allSettings/fetchWebsiteConfig",
  async (_, { rejectWithValue }) => {
    try {
      const res: any = await websiteConfig();
      if (res && res.status === "success") return res.data;
      return rejectWithValue(
        (res && res.message) || "Failed to fetch website configuration",
      );
    } catch (err: any) {
      return rejectWithValue(
        err?.message || "Failed to fetch website configuration",
      );
    }
  },
);

// Initial state
const initialState = {
  config: null as any,
  restaurantSettings: null as any,
  getLoading: false,
  error: null as string | null,
};

export const allSettingsSlice = createSlice({
  name: "allSettings",
  initialState,
  reducers: {
    clearConfig: (state) => {
      state.config = null;
      state.restaurantSettings = null;
      state.error = null;
    },
    setConfig: (state, action) => {
      if (action.payload && action.payload.config !== undefined) {
        state.config = action.payload.config;
        state.restaurantSettings = action.payload.restaurantSettings;
      } else {
        state.config = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWebsiteConfig.pending, (state) => {
        state.getLoading = true;
        state.error = null;
      })
      .addCase(fetchWebsiteConfig.fulfilled, (state, action) => {
        state.getLoading = false;
        state.config = action.payload;
      })
      .addCase(fetchWebsiteConfig.rejected, (state, action) => {
        state.getLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearConfig, setConfig } = allSettingsSlice.actions;
export default allSettingsSlice.reducer;
