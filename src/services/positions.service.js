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

  getPermissionMatrix: async () => {
    const response = await api.get('/positions/permissions');
    return response.data;
  },

  getRolePermissions: async (roleId) => {
    const response = await api.get(`/positions/${roleId}/permissions`);
    return response.data;
  },

  updateRolePermissions: async (roleId, permissions) => {
    const response = await api.put(
      `/positions/${roleId}/permissions`,
      { permissions },
    );
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/positions', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/positions/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/positions/${id}`);
    return response.data;
  },
};

export default positionsService;
