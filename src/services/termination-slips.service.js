import api from "./axios.service";

const terminationSlipsService = {
    getAll: async () => {
        const response = await api.get("/termination-slips");
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/termination-slips/${id}`);
        return response.data;
    },

    create: async (data) => {
        const response = await api.post("/termination-slips", data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.put(`/termination-slips/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        await api.delete(`/termination-slips/${id}`);
    },
};

export default terminationSlipsService;
