import api from "./axios.service";

const importSlipsService = {
    getAll: async () => {
        const response = await api.get("/import-slips");
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/import-slips/${id}`);
        return response.data;
    },

    create: async (data) => {
        const response = await api.post("/import-slips", data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.put(`/import-slips/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        await api.delete(`/import-slips/${id}`);
    },
};

export default importSlipsService;
