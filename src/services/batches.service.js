import api from "./axios.service";

/**
 * @typedef {import("../interfaces/batches.interface").Batch} Batch
 * @typedef {import("../interfaces/batches.interface").CreateBatchRequest} CreateBatchRequest
 */

const batchService = {

    /**
     * Count all batches
     * @returns {Promise<number>}
     */
    countAll: async () => {
        const response = await api.get("/batches/count");
        return response.data;
    },

    /**
     * Count batches expiring within 60 days (including expired batches)
     * @returns {Promise<number>}
     */
    expiryCount: async () => {
        const response = await api.get("/batches/expiry-check");
        return response.data;
    },

    /**
     * Get batch details for batches expiring within 60 days
     */
    getExpiryDetails: async () => {
        const response = await api.get("/batches/expiry-details");
        return response.data;
    },

    /**
     * Get all batches
     * @returns {Promise<Batch[]>}
     */
    getAll: async () => {
        const response = await api.get("/batches");
        return response.data;
    },

    /**
     * Get batch by ID
     * @param {number} id
     * @returns {Promise<Batch>}
     */
    getById: async (id) => {
        const response = await api.get(`/batches/${id}`);
        return response.data;
    },

    /**
     * Create a batch
     * @param {CreateBatchRequest} data
     * @returns {Promise<Batch>}
     */
    create: async (data) => {
        const response = await api.post("/batches", data);
        return response.data;
    },

    /**
     * Update a batch
     * @param {number} id
     * @param {Partial<CreateBatchRequest>} data
     * @returns {Promise<Batch>}
     */
    update: async (id, data) => {
        const response = await api.put(`/batches/${id}`, data);
        return response.data;
    },

    /**
     * Delete a batch
     * @param {number} id
     * @returns {Promise<void>}
     */
    delete: async (id) => {
        await api.delete(`/batches/${id}`);
    }

};

export default batchService;