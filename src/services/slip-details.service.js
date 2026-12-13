import api from "./axios.service";

const slipDetailsService = {
    getAll: async () => {
        const response = await api.get("/slip-details");
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/slip-details/${id}`);
        return response.data;
    },

    create: async (data) => {
        const response = await api.post("/slip-details", data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.put(`/slip-details/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        await api.delete(`/slip-details/${id}`);
    },
};

export default slipDetailsService;
