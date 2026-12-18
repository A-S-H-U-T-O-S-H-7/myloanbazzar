import api from "@/utils/axiosInstance";

export const agencyClientService = {
  getClientHistories: async (params = {}) => {
    try {
      const response = await api.get("/crm/agencies/histories", { params });
      return response;
    } catch (error) {
      console.error("Error fetching agency client histories:", error);
      throw error;
    }
  },

  getClientDetails: async (clientId) => {
    try {
      const response = await api.get(`/crm/agencies/detail/${clientId}`);
      return response;
    } catch (error) {
      console.error("Error fetching agency client details:", error);
      throw error;
    }
  },

  getLoanDetails: async (applicationId) => {
    try {
      const response = await api.get(`/crm/ledger/detail/${applicationId}`);
      return response;
    } catch (error) {
      console.error("Error fetching agency loan details:", error);
      throw error;
    }
  },
};
