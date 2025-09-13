import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// --- Thunks for sync/download ---
export const syncOfflineData = createAsyncThunk(
  'offline/syncData',
  async (_, { getState, rejectWithValue }) => {
    try {
      const offlineData = getState().offline;
      if (
        offlineData.pendingBills.length === 0 &&
        offlineData.pendingReturns.length === 0 &&
        offlineData.pendingMedicineUpdates.length === 0 &&
        offlineData.pendingStockAdjustments.length === 0
      ) {
        return { message: 'No data to sync' };
      }
      const response = await api.post('/sync/upload', {
        bills: offlineData.pendingBills,
        returns: offlineData.pendingReturns,
        medicineUpdates: offlineData.pendingMedicineUpdates,
        stockAdjustments: offlineData.pendingStockAdjustments,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Sync failed');
    }
  }
);

export const downloadSyncData = createAsyncThunk(
  'offline/downloadData',
  async (lastSync, { rejectWithValue }) => {
    try {
      const response = await api.get('/sync/download', {
        params: { lastSync },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Download failed');
    }
  }
);

// --- Initial State ---
const offlineSlice = createSlice({
  name: 'offline',
  initialState: {
    isOnline: navigator.onLine,
    lastSyncTime: localStorage.getItem('lastSyncTime') || null,
    pendingBills: JSON.parse(localStorage.getItem('pendingBills') || '[]'),
    pendingReturns: JSON.parse(localStorage.getItem('pendingReturns') || '[]'),
    pendingMedicineUpdates: JSON.parse(localStorage.getItem('pendingMedicineUpdates') || '[]'),
    pendingStockAdjustments: JSON.parse(localStorage.getItem('pendingStockAdjustments') || '[]'),
    syncInProgress: false,
    syncError: null,
    lastSyncResults: null,
  },
  reducers: {
    setOnlineStatus: (state, action) => {
      state.isOnline = action.payload;
    },
    addPendingBill: (state, action) => {
      state.pendingBills.push(action.payload);
      localStorage.setItem('pendingBills', JSON.stringify(state.pendingBills));
    },
    addPendingReturn: (state, action) => {
      state.pendingReturns.push(action.payload);
      localStorage.setItem('pendingReturns', JSON.stringify(state.pendingReturns));
    },
    addPendingMedicineUpdate: (state, action) => {
      state.pendingMedicineUpdates.push(action.payload);
      localStorage.setItem('pendingMedicineUpdates', JSON.stringify(state.pendingMedicineUpdates));
    },
    addPendingStockAdjustment: (state, action) => {
      state.pendingStockAdjustments.push(action.payload);
      localStorage.setItem('pendingStockAdjustments', JSON.stringify(state.pendingStockAdjustments));
    },
    clearPendingData: (state) => {
      state.pendingBills = [];
      state.pendingReturns = [];
      state.pendingMedicineUpdates = [];
      state.pendingStockAdjustments = [];
      localStorage.removeItem('pendingBills');
      localStorage.removeItem('pendingReturns');
      localStorage.removeItem('pendingMedicineUpdates');
      localStorage.removeItem('pendingStockAdjustments');
    },
    updateLastSyncTime: (state, action) => {
      state.lastSyncTime = action.payload;
      localStorage.setItem('lastSyncTime', action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(syncOfflineData.pending, (state) => {
        state.syncInProgress = true;
        state.syncError = null;
      })
      .addCase(syncOfflineData.fulfilled, (state, action) => {
        state.syncInProgress = false;
        if (action.payload.results) {
          state.pendingBills = [];
          state.pendingReturns = [];
          state.pendingMedicineUpdates = [];
          state.pendingStockAdjustments = [];
          localStorage.removeItem('pendingBills');
          localStorage.removeItem('pendingReturns');
          localStorage.removeItem('pendingMedicineUpdates');
          localStorage.removeItem('pendingStockAdjustments');
          state.lastSyncTime = new Date().toISOString();
          localStorage.setItem('lastSyncTime', state.lastSyncTime);
          state.lastSyncResults = action.payload.results;
        }
      })
      .addCase(syncOfflineData.rejected, (state, action) => {
        state.syncInProgress = false;
        state.syncError = action.payload;
      })
      .addCase(downloadSyncData.fulfilled, (state, action) => {
        state.lastSyncTime = action.payload.syncTimestamp;
        localStorage.setItem('lastSyncTime', state.lastSyncTime);
      });
  },
});

export const {
  setOnlineStatus,
  addPendingBill,
  addPendingReturn,
  addPendingMedicineUpdate,
  addPendingStockAdjustment,
  clearPendingData,
  updateLastSyncTime,
} = offlineSlice.actions;

export default offlineSlice.reducer;