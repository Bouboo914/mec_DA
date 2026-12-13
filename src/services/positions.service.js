import api from './axios.service';

const positionsService = {
  getAll: async () => {
    const response = await api.get('/positions');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/positions/${id}`);
    return response.data;
  },
};

export default positionsService;
