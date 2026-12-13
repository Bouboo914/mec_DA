import api from "./axios.service";

/**
 * @typedef {import("../interfaces/employee.interface").Employee} Employee
 * @typedef {import("../interfaces/employee.interface").CreateEmployeeRequest} CreateEmployeeRequest
 */

const employeeService = {

    /**
     * Count all employees
     * @returns {Promise<number>}
     */
    countAll: async () => {
        const response = await api.get("/employees/count");
        return response.data;
    },

    /**
     * Get all employees
     * @returns {Promise<Employee[]>}
     */
    getAll: async () => {
        const response = await api.get("/employees");
        return response.data;
    },

    /**
     * Get employee by ID
     * @param {number} id
     * @returns {Promise<Employee>}
     */
    getById: async (id) => {
        const response = await api.get(`/employees/${id}`);
        return response.data;
    },

    /**
     * Create a employee
     * @param {CreateEmployeeRequest} data
     * @returns {Promise<Employee>}
     */
    create: async (data) => {
        const response = await api.post("/employees", data);
        return response.data;
    },

    /**
     * Update a employee
     * @param {number} id
     * @param {Partial<CreateEmployeeRequest>} data
     * @returns {Promise<Employee>}
     */
    update: async (id, data) => {
        const response = await api.put(`/employees/${id}`, data);
        return response.data;
    },

    /**
     * Delete a employee
     * @param {number} id
     * @returns {Promise<void>}
     */
    delete: async (id) => {
        await api.delete(`/employees/${id}`);
    }

};

export default employeeService;