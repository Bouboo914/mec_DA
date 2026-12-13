import api from "./axios.service";

/**
 * @typedef {import("../interfaces/medicine.interface").Medicine} Medicine
 * @typedef {import("../interfaces/medicine.interface").CreateMedicineRequest} CreateMedicineRequest
 */

const medicineService = {

    /**
     * Count all medicines
     * @returns {Promise<number>}
     */
    countAll: async () => {
        const response = await api.get("/medicines/count");

        return response.data;
    },

    /**
     * Get all medicines
     * @returns {Promise<Medicine[]>}
     */
    getAll: async () => {
        const response = await api.get("/medicines");
        return response.data;
    },

    /**
     * Get medicine by ID
     * @param {number} id
     * @returns {Promise<Medicine>}
     */
    getById: async (id) => {
        const response = await api.get(`/medicines/${id}`);
        return response.data;
    },

    /**
     * Create a medicine
     * @param {CreateMedicineRequest} data
     * @returns {Promise<Medicine>}
     */
    create: async (data) => {
        const response = await api.post("/medicines", data);
        return response.data;
    },

    /**
     * Update a medicine
     * @param {number} id
     * @param {Partial<CreateMedicineRequest>} data
     * @returns {Promise<Medicine>}
     */
    update: async (id, data) => {
        const response = await api.put(`/medicines/${id}`, data);
        return response.data;
    },

    /**
     * Delete a medicine
     * @param {number} id
     * @returns {Promise<void>}
     */
    delete: async (id) => {
        await api.delete(`/medicines/${id}`);
    }

};

export default medicineService;