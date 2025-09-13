import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import returnService from '../../services/returnService';

export const createReturn = createAsyncThunk(
  'returns/create',
  async (returnData, { rejectWithValue }) => {
    try {
      const response = await returnService.createReturn(returnData);
      return response;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to create return');
    }
  }
);

export const fetchReturns = createAsyncThunk(
  'returns/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await returnService.getReturns(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch returns');
    }
  }
);

export const fetchReturnById = createAsyncThunk(
  'returns/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await returnService.getReturnById(id);
      return response;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch return');
    }
  }
);

export const deleteReturn = createAsyncThunk(
  'returns/delete',
  async (id, { rejectWithValue }) => {
    try {
      await returnService.deleteReturn(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to delete return');
    }
  }
);

const initialState = {
  returns: [],
  currentReturn: null,
  loading: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    total: 0,
  },
};

const returnSlice = createSlice({
  name: 'returns',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentReturn: (state) => {
      state.currentReturn = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createReturn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createReturn.fulfilled, (state, action) => {
        state.loading = false;
        state.returns.unshift(action.payload.return);
      })
      .addCase(createReturn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(fetchReturns.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReturns.fulfilled, (state, action) => {
        state.loading = false;
        state.returns = action.payload.returns || [];
        state.pagination = {
          currentPage: action.payload.currentPage || 1,
          totalPages: action.payload.totalPages || 1,
          total: action.payload.total || 0,
        };
      })
      .addCase(fetchReturns.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(fetchReturnById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReturnById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentReturn = action.payload;
      })
      .addCase(fetchReturnById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(deleteReturn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteReturn.fulfilled, (state, action) => {
        state.loading = false;
        state.returns = state.returns.filter((ret) => ret._id !== action.payload);
      })
      .addCase(deleteReturn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearCurrentReturn } = returnSlice.actions;
export default returnSlice.reducer;