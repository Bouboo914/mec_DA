import api from "./axios.service";

const exportSlipsService = {
    getAll: async () => {
        const response = await api.get("/export-slips");
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/export-slips/${id}`);
        return response.data;
    },

    create: async (data) => {
        const response = await api.post("/export-slips", data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.put(`/export-slips/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        await api.delete(`/export-slips/${id}`);
    },
};

export default exportSlipsService;
