import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const createBill = createAsyncThunk(
  'bills/createBill',
  async (billData, { rejectWithValue }) => {
    try {
      const response = await api.post('/bills', billData);
      return response.data.bill;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create bill'
      );
    }
  }
);

export const fetchBills = createAsyncThunk(
  'bills/fetchBills',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/bills', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch bills'
      );
    }
  }
);

export const fetchBillById = createAsyncThunk(
  'bills/fetchBillById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/bills/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch bill'
      );
    }
  }
);

export const createReturn = createAsyncThunk(
  'bills/createReturn',
  async (returnData, { rejectWithValue }) => {
    try {
      const response = await api.post('/returns', returnData);
      return response.data.return;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create return'
      );
    }
  }
);

const billSlice = createSlice({
  name: 'bills',
  initialState: {
    bills: [],
    currentBill: null,
    returns: [],
    loading: false,
    error: null,
    totalPages: 0,
    currentPage: 1,
    total: 0,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentBill: (state) => {
      state.currentBill = null;
    },
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createBill.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBill.fulfilled, (state, action) => {
        state.loading = false;
        state.bills.unshift(action.payload);
        state.currentBill = action.payload;
        state.total += 1;
      })
      .addCase(createBill.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchBills.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBills.fulfilled, (state, action) => {
        state.loading = false;
        state.bills = action.payload.bills;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.currentPage;
        state.total = action.payload.total;
      })
      .addCase(fetchBills.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchBillById.fulfilled, (state, action) => {
        state.currentBill = action.payload;
      })
      .addCase(createReturn.fulfilled, (state, action) => {
        state.returns.unshift(action.payload);
      });
  },
});

export const { clearError, clearCurrentBill, setCurrentPage } = billSlice.actions;
export default billSlice.reducer;