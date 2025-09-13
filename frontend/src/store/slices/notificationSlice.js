import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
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

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    snackbars: [],
    alerts: {
      lowStock: [],
      expired: [],
      nearExpiry: [],
      counts: { lowStock: 0, expired: 0, nearExpiry: 0 },
    },
    loading: false,
    error: null,
  },
  reducers: {
    showSnackbar: (state, action) => {
      state.snackbars.push({
        id: Date.now(),
        message: action.payload.message,
        variant: action.payload.variant || 'info',
        autoHideDuration: action.payload.autoHideDuration || 6000,
      });
    },
    hideSnackbar: (state, action) => {
      state.snackbars = state.snackbars.filter(
        (snackbar) => snackbar.id !== action.payload
      );
    },
    clearSnackbars: (state) => {
      state.snackbars = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.alerts = action.payload;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { showSnackbar, hideSnackbar, clearSnackbars } =
  notificationSlice.actions;
export default notificationSlice.reducer;