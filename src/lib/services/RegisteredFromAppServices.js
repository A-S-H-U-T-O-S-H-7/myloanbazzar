"use client";
import api from "@/utils/axiosInstance";

export const registeredFromAppAPI = {
  getRegisteredFromApp: (params = {}) => {
    return api.get("/crm/application/register-from-app", { params });
  },
};

const getLoanStatusText = (status) => {
  switch (Number(status)) {
    case 1:
      return "Active";
    case 2:
      return "Pending";
    case 6:
      return "Inactive";
    default:
      return "Unknown";
  }
};

export const formatRegisteredFromAppForUI = (item, index = 0) => {
  return {
    id: item.id || index,
    sn: index,
    name: item.name || "N/A",
    email: item.email || "N/A",
    phone: item.phone || "N/A",
    city: item.city || "N/A",
    state: item.state || "N/A",
    enquiryType: item.enquiry_type || "N/A",
    loanStatus: Number(item.loan_status ?? 0),
    activeInactive: getLoanStatusText(item.loan_status),
    downloadDate: item.application_date || "N/A",
    createdAt: item.created_at || "N/A",
  };
};