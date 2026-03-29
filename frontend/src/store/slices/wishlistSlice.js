import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { wishlistAPI } from '../../api/axios';

const initialState = {
  items: [],
  totalItems: 0,
  loading: false,
  error: null,
};

// ================= FETCH WISHLIST =================
export const fetchWishlist = createAsyncThunk(
  'wishlist/fetchWishlist',
  async (_, { rejectWithValue }) => {
    try {
      const res = await wishlistAPI.getWishlist();
      return res.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch wishlist'
      );
    }
  }
);

// ================= ADD TO WISHLIST =================
export const addWishlist = createAsyncThunk(
  'wishlist/addWishlist',
  async (productId, { rejectWithValue }) => {
    try {
      const res = await wishlistAPI.addToWishlist({ productId });
      return res.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to add wishlist'
      );
    }
  }
);

// ================= REMOVE FROM WISHLIST =================
export const removeWishlist = createAsyncThunk(
  'wishlist/removeWishlist',
  async (productId, { rejectWithValue }) => {
    try {
      const res = await wishlistAPI.removeItem(productId);
      return res.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to remove wishlist'
      );
    }
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {},

  extraReducers: (builder) => {
    builder

      // FETCH
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
      })

      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.items || [];
        state.totalItems = action.payload?.totalItems || 0;
      })

      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ADD
      .addCase(addWishlist.fulfilled, (state, action) => {
        state.items = action.payload?.items || [];
        state.totalItems = action.payload?.totalItems || 0;
      })

      // REMOVE
      .addCase(removeWishlist.fulfilled, (state, action) => {
        state.items = action.payload?.items || [];
        state.totalItems = action.payload?.totalItems || 0;
      });
  },
});

export default wishlistSlice.reducer;