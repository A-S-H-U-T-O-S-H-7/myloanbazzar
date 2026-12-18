import api from "@/utils/axiosInstance";

export const manageLeadsAPI = {
  getLeads: (params) => api.get("/crm/manage/leads", { params }),
};
