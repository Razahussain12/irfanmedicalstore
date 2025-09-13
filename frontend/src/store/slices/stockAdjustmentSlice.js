import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import stockAdjustmentService from '../../services/stockAdjustmentService';

export const createStockAdjustment = createAsyncThunk(
  'stockAdjustments/create',
  async (adjustmentData, { rejectWithValue }) => {
    try {
      const response = await stockAdjustmentService.createAdjustment(
        adjustmentData
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.message || 'Failed to create stock adjustment'
      );
    }
  }
);

export const fetchStockAdjustments = createAsyncThunk(
  'stockAdjustments/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await stockAdjustmentService.getAdjustments(params);
      return response;
    } catch (error) {
      return rejectWithValue(
        error.message || 'Failed to fetch stock adjustments'
      );
    }
  }
);

export const fetchStockAdjustmentById = createAsyncThunk(
  'stockAdjustments/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await stockAdjustmentService.getAdjustmentById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.message || 'Failed to fetch stock adjustment'
      );
    }
  }
);

export const fetchStockAdjustmentStats = createAsyncThunk(
  'stockAdjustments/fetchStats',
  async (params, { rejectWithValue }) => {
    try {
      const response = await stockAdjustmentService.getAdjustmentStats(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.message || 'Failed to fetch stock adjustment stats'
      );
    }
  }
);

export const deleteStockAdjustment = createAsyncThunk(
  'stockAdjustments/delete',
  async (id, { rejectWithValue }) => {
    try {
      await stockAdjustmentService.deleteAdjustment(id);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.message || 'Failed to delete stock adjustment'
      );
    }
  }
);

const initialState = {
  adjustments: [],
  currentAdjustment: null,
  stats: null,
  loading: false,
  error: null,
  total: 0,
  currentPage: 1,
  totalPages: 1,
};

const stockAdjustmentSlice = createSlice({
  name: 'stockAdjustments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentAdjustment: (state) => {
      state.currentAdjustment = null;
    },
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createStockAdjustment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createStockAdjustment.fulfilled, (state, action) => {
        state.loading = false;
        state.adjustments.unshift(action.payload);
        state.total += 1;
      })
      .addCase(createStockAdjustment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(fetchStockAdjustments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStockAdjustments.fulfilled, (state, action) => {
        state.loading = false;
        state.adjustments = action.payload.data || [];
        state.total = action.payload.pagination?.totalItems || 0;
        state.currentPage = action.payload.pagination?.currentPage || 1;
        state.totalPages = action.payload.pagination?.totalPages || 1;
      })
      .addCase(fetchStockAdjustments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(fetchStockAdjustmentById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStockAdjustmentById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentAdjustment = action.payload;
      })
      .addCase(fetchStockAdjustmentById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(fetchStockAdjustmentStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStockAdjustmentStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchStockAdjustmentStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(deleteStockAdjustment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteStockAdjustment.fulfilled, (state, action) => {
        state.loading = false;
        state.adjustments = state.adjustments.filter(
          (adjustment) => adjustment._id !== action.payload
        );
        state.total -= 1;
      })
      .addCase(deleteStockAdjustment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearCurrentAdjustment, setCurrentPage } =
  stockAdjustmentSlice.actions;
export default stockAdjustmentSlice.reducer;