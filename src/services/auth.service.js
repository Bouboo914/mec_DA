import api from "./axios.service";

/**
 * @typedef {import("../interfaces/accounts.interface").Account} Account
 * @typedef {import("../interfaces/accounts.interface").LoginRequest} LoginRequest
 * @typedef {import("../interfaces/accounts.interface").LoginResponse} LoginResponse
 * @typedef {import("../interfaces/accounts.interface").RegisterRequest} RegisterRequest
 * @typedef {import("../interfaces/accounts.interface").RegisterResponse} RegisterResponse
*/

const authService = {
    /**
     * @param {RegisterRequest} data
     * @returns {Promise<RegisterResponse>}
     */
    register: async (data) => {
        const response = await api.post("/auth/register", data);
        return response.data;
    },

    /**
     * @param {LoginRequest} data
     * @returns {Promise<LoginResponse>}
     */
    login: async (data) => {
        const response = await api.post("/auth/login", data);
        return response.data;
    },

    changePassword: async (data) => {
        const response = await api.put("/auth/change-password", data);
        return response.data;
    }
}

export default authService;