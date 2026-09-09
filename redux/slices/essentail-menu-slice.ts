import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getEssentialMenu } from "@/lib/api/essentail-menu";

// Essential Menu Slice

// Thunk: fetchEssentialMenu
export const fetchEssentialMenu = createAsyncThunk(
  "essentialMenu/fetchEssentialMenu",
  async (menuId: number, { rejectWithValue }) => {
    try {
      const res: any = await getEssentialMenu(menuId);
      if (res && res.status === "success") return res.data;
      return rejectWithValue(
        (res && res.message) || "Failed to fetch essential menu"
      );
    } catch (err: any) {
      return rejectWithValue(err?.message || "Failed to fetch essential menu");
    }
  }
);

// Initial state
const initialState = {
  essentialMenu: [] as any[],
  loading: false,
  error: null as string | null,
};

export const essentialMenuSlice = createSlice({
  name: "essentialMenu",
  initialState,
  reducers: {
    clearEssentialMenu: (state) => {
      state.essentialMenu = [];
      state.error = null;
    },
    setEssentialMenu: (state, action) => {
      state.essentialMenu = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEssentialMenu.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEssentialMenu.fulfilled, (state, action) => {
        state.loading = false;
        state.essentialMenu = action.payload;
      })
      .addCase(fetchEssentialMenu.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearEssentialMenu, setEssentialMenu } =
  essentialMenuSlice.actions;
export default essentialMenuSlice.reducer;
