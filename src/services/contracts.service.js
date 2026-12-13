import api from "./axios.service";

const contractsService = {
    getAll: async () => {
        const response = await api.get("/contracts");
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/contracts/${id}`);
        return response.data;
    },

    create: async (data) => {
        const response = await api.post("/contracts", data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.put(`/contracts/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        await api.delete(`/contracts/${id}`);
    },
};

export default contractsService;
