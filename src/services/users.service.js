import api from "./axios.service";

const usersService = {
    getUsernamePreview: async (employeeId) => {
        const response = await api.get(
            `/users/username-preview?employeeId=${employeeId}`,
        );
        return response.data;
    },

    create: async (data) => {
        const response = await api.post("/users", data);
        return response.data;
    },

    getAll: async () => {
        const response = await api.get("/users");
        return response.data;
    },

    getSlipOptions: async () => {
        const response = await api.get("/users/slip-options");
        return response.data;
    },

    getManagerSlipOptions: async () => {
        const response = await api.get("/users/manager-slip-options");
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/users/${id}`);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.put(`/users/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/users/${id}`);
        return response.data;
    },
};

usersService.slipOptions = {
    getAll: usersService.getSlipOptions,
};

usersService.managerSlipOptions = {
    getAll: usersService.getManagerSlipOptions,
};

export default usersService;
