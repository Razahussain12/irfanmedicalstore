import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import medicineSlice from './slices/medicineSlice';
import billSlice from './slices/billSlice';
import notificationSlice from './slices/notificationSlice';
import offlineSlice from './slices/offlineSlice';
import stockAdjustmentSlice from './slices/stockAdjustmentSlice';
import returnSlice from './slices/returnSlice';

const store = configureStore({
  reducer: {
    auth: authSlice,
    medicines: medicineSlice,
    bills: billSlice,
    notifications: notificationSlice,
    offline: offlineSlice,
    stockAdjustments: stockAdjustmentSlice,
    returns: returnSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export default store;