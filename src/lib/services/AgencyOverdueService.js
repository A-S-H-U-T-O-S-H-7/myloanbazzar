"use client";
import api from "@/utils/axiosInstance";

export const agencyOverdueAPI = {
  getApplicants: async (params = {}) => {
    try {
      const response = await api.get("/crm/agencies/applicants", { params });
      return response;
    } catch (error) {
      throw error;
    }
  },
  exportOverdueApplicants: async (params = {}) => {
    try {
      const response = await api.get("/crm/agencies/export", { params });
      return response;
    } catch (error) {
      throw error;
    }
  },
};

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return dateString;
  }
};

export const formatAgencyApplicantForUI = (applicant) => {
  if (!applicant) return null;
  const noDaysPassed = applicant.overdue_details?.overdue?.no_days_passed || null;
  return {
    id: applicant.application_id,
    application_id: applicant.application_id,
    loanNo: applicant.loan_no || "N/A",
    dueDate: formatDate(applicant.duedate),
    name: applicant.fullname || "N/A",
    fullname: applicant.fullname || "N/A",
    phoneNo: applicant.phone || "N/A",
    email: applicant.email || "N/A",
    balance: parseFloat(applicant.ledger_balance || 0),
    overdueAmt: parseFloat(applicant.overdue_details?.overdue?.total_due || applicant.ledger_balance || 0),
    total_collection: parseFloat(applicant.total_collection || 0),
    ovedays: applicant.ovedays || 0,
    overdue_display: noDaysPassed || applicant.ovedays || 0,
    overdue_details: applicant.overdue_details || null,
    raw: applicant,
  };
};

export const agencyOverdueService = {
  getApplicants: async (params = {}) => {
    try {
      const response = await agencyOverdueAPI.getApplicants(params);
      const actualResponse = response?.success ? response : { success: true, data: response, pagination: {} };
      if (!actualResponse?.success) throw new Error("Failed to fetch agency overdue applicants");
      const applicants = Array.isArray(actualResponse.data) ? actualResponse.data : [];
      const formattedApplicants = applicants.map(formatAgencyApplicantForUI);
      return {
        data: formattedApplicants,
        pagination: actualResponse.pagination || {
          total: applicants.length,
          current_page: params.page || 1,
          per_page: params.per_page || 10,
          total_pages: Math.ceil(applicants.length / (params.per_page || 10)),
        },
      };
    } catch (error) {
      throw error;
    }
  },

  exportOverdueApplicants: async (params = {}) => {
  try {
    const exportParams = { ...params };
    delete exportParams.page;
    const response = await agencyOverdueAPI.exportOverdueApplicants(exportParams);
    return response;
  } catch (error) {
    throw error;
  }
},
};