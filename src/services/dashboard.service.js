import api from "./axios.service";

const dashboardService = {
    getData: async () => {
        const response = await api.get("/dashboard/data");
        return response.data;
    },
};

export default dashboardService;
