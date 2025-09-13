import api from './api';

const stockAdjustmentService = {
  createAdjustment: async (adjustmentData) => {
    try {
      const response = await api.post('/stock-adjustments', adjustmentData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getAdjustments: async (params = {}) => {
    try {
      const response = await api.get('/stock-adjustments', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getAdjustmentById: async (id) => {
    try {
      const response = await api.get(`/stock-adjustments/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getAdjustmentStats: async (params = {}) => {
    try {
      const response = await api.get('/stock-adjustments/stats/summary', {
        params,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  deleteAdjustment: async (id) => {
    try {
      const response = await api.delete(`/stock-adjustments/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default stockAdjustmentService;