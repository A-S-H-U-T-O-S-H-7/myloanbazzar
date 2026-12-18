import api from "@/utils/axiosInstance";

export const manageEmailAPI = {
  getEmails: (params) => api.get("/crm/email/manage", { params }),
};
