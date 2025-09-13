import api from './api';

const returnService = {
  createReturn: async (returnData) => {
    try {
      const response = await api.post('/returns', returnData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getReturns: async (params = {}) => {
    try {
      const response = await api.get('/returns', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getReturnById: async (id) => {
    try {
      const response = await api.get(`/returns/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  deleteReturn: async (id) => {
    try {
      const response = await api.delete(`/returns/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default returnService;