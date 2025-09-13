import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchMedicines = createAsyncThunk(
  'medicines/fetchMedicines',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/medicines', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch medicines'
      );
    }
  }
);

export const addMedicine = createAsyncThunk(
  'medicines/addMedicine',
  async (medicineData, { rejectWithValue }) => {
    try {
      const response = await api.post('/medicines', medicineData);
      return response.data.medicine;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to add medicine'
      );
    }
  }
);

export const updateMedicine = createAsyncThunk(
  'medicines/updateMedicine',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/medicines/${id}`, data);
      return response.data.medicine;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update medicine'
      );
    }
  }
);

export const updateStock = createAsyncThunk(
  'medicines/updateStock',
  async ({ id, stock }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/medicines/${id}/stock`, stock);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update stock'
      );
    }
  }
);

export const fetchNotifications = createAsyncThunk(
  'medicines/fetchNotifications',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/medicines/notifications/alerts');
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch notifications'
      );
    }
  }
);

const medicineSlice = createSlice({
  name: 'medicines',
  initialState: {
    medicines: [],
    notifications: {
      lowStock: [],
      expired: [],
      nearExpiry: [],
      counts: { lowStock: 0, expired: 0, nearExpiry: 0 },
    },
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
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMedicines.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMedicines.fulfilled, (state, action) => {
        state.loading = false;
        state.medicines = action.payload.medicines;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.currentPage;
        state.total = action.payload.total;
      })
      .addCase(fetchMedicines.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addMedicine.fulfilled, (state, action) => {
        state.medicines.unshift(action.payload);
        state.total += 1;
      })
      .addCase(updateMedicine.fulfilled, (state, action) => {
        const index = state.medicines.findIndex(
          (med) => med._id === action.payload._id
        );
        if (index !== -1) {
          state.medicines[index] = action.payload;
        }
      })
      .addCase(updateStock.fulfilled, (state, action) => {
        const index = state.medicines.findIndex(
          (med) => med._id === action.payload._id
        );
        if (index !== -1) {
          state.medicines[index] = action.payload;
        }
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.notifications = action.payload;
      });
  },
});

export const { clearError, setCurrentPage } = medicineSlice.actions;
export default medicineSlice.reducer;