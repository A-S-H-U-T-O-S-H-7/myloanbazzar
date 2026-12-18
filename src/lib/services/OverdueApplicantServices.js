// lib/services/OverdueApplicantServices.js
"use client";
import api from "@/utils/axiosInstance";

export const overdueApplicantAPI = {
  getOverdueApplicants: async (params = {}) => {
    try {
      const response = await api.get("/crm/overdue/applicant", { params });
      return response;
    } catch (error) {
      throw error;
    }
  },

  getEmandateDetails: async (id) => {
    try {
      const response = await api.get(`/crm/overdue/enach/${id}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Loan summary with e-NACH charge history, notices and legal actions.
  getOverdueStatus: async (applicationId) => {
    return api.get(`/crm/overdue/status/${applicationId}`);
  },

  assignToAgency: async (applicationId) => {
    try {
      const response = await api.get(`/crm/overdue/assign/ajency/${applicationId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  sendDemandNotice: async (applicationId) => {
    try {
      const response = await api.get(`/crm/overdue/send/demand/${applicationId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  getDemandNotices: async (applicationId, signal) => {
    return api.get(`/crm/overdue/demand/notice/${applicationId}`, { signal });
  },

  getChargeAmount: async (data) => {
    try {
      const response = await api.post("/crm/overdue/enach", data);
      return response;
    } catch (error) {
      throw error;
    }
  },

  scheduleCharge: async (data) => {
    try {
      const response = await api.post("/crm/overdue/enach/schedule", data);
      return response;
    } catch (error) {
      throw error;
    }
  },

  getOverdueOffers: async (params = {}) => {
    try {
      // Axios interceptor returns response.data directly
      const response = await api.get("/crm/overdue/overdue/offers", { params });
      return response;
    } catch (error) {
      console.error("API Error fetching overdue offers:", error);
      throw error;
    }
  },

  // Ask the bank (via AA) for the customer's latest balance; read it with retrieveBalance.
  initiateBalanceFetch: async (applicationId) => {
    return api.post("/crm/application/aggregator/data/fetch/balance/initiate", { id: applicationId });
  },

  retrieveBalance: async (applicationId) => {
    return api.post("/crm/application/aggregator/data/fetch/balance/retrieve", { id: applicationId });
  }
};

// Helper function to extract number from "9 + 5 = 14 days" string
const extractDaysOverdue = (noDaysPassedString) => {
  if (!noDaysPassedString) return 0;
  const match = noDaysPassedString.match(/=\s*(\d+)\s*days/);
  if (match && match[1]) {
    return parseInt(match[1], 10);
  }
  return 0;
};

export const formatOverdueApplicantForUI = (applicant) => {
  if (!applicant) return null;
  
  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    } catch {
      return dateString;
    }
  };
  
  const noDaysPassed = applicant.overdue_details?.overdue?.no_days_passed || null;
  const extractedDaysOverdue = extractDaysOverdue(noDaysPassed);

  return {
    id: applicant.application_id,
    application_id: applicant.application_id,
    userId: applicant.user_id,
    user_id: applicant.user_id,
    loanNo: applicant.loan_no || "N/A",
    total_applications: applicant.total_applications ?? 0,
    transactionDate: formatDate(applicant.transaction_date || null),
    dueDate: formatDate(applicant.duedate),
    name: applicant.fullname || "N/A",
    fullname: applicant.fullname || "N/A",
    phoneNo: applicant.phone || "N/A",
    email: applicant.email || "N/A",
    balance: parseFloat(applicant.ledger_balance || 0),
    overdueAmt: parseFloat(applicant.overdue_details?.overdue?.total_due || applicant.ledger_balance || 0),
    upiPayments: parseFloat(applicant.total_collection || 0),
    total_collection: parseFloat(applicant.total_collection || 0), 
    approved_amount: parseFloat(applicant.approved_amount || 0),
    roi: (applicant.roi || 0),
    tenure: applicant.tenure || "N/A",
    overduedays: applicant.ovedays || 0,
    overdue_display: noDaysPassed || applicant.ovedays || 0,
    overdue_display_days: extractedDaysOverdue, 
    last_collection_date: applicant.last_collection_date,
    overdue_details: applicant.overdue_details,
    status: applicant.status || (applicant.ovedays > 0 ? "Overdue" : "Adjustment"),
    assign_status: applicant.assign_status ?? 0,   
    assign_date: applicant.assign_date || null,
  };
};

const formatChargeHistoryForUI = (item) => ({
  ...item,
  processedBy: item?.processed_by || item?.processedBy || '',
});

export const overdueApplicantService = {
  getOverdueApplicants: async (params = {}) => {
    try {
      const response = await overdueApplicantAPI.getOverdueApplicants(params);
      
      const actualResponse = response?.success ? response : { 
        success: true, 
        data: response, 
        pagination: {} 
      };
      
      if (actualResponse && actualResponse.success) {
        const applicantsData = actualResponse.data || [];
        const formattedApplicants = applicantsData.map(formatOverdueApplicantForUI);
        
        return {
          data: formattedApplicants,
          pagination: actualResponse.pagination || {
            total: applicantsData.length,
            current_page: params.page || 1,
            per_page: params.per_page || 10,
            total_pages: Math.ceil(applicantsData.length / (params.per_page || 10))
          }
        };
      }
      throw new Error('Failed to fetch overdue applicants');
    } catch (error) {
      throw error;
    }
  },

  assignToAgency: async (applicationId) => {
    try {
      const response = await overdueApplicantAPI.assignToAgency(applicationId);
      return response;
    } catch (error) {
      throw error;
    }
  },

  sendDemandNotice: async (applicationId) => {
    try {
      const response = await overdueApplicantAPI.sendDemandNotice(applicationId);
      return response;
    } catch (error) {
      throw error;
    }
  },

  getDemandNotices: async (applicationId, signal) => {
    const response = await overdueApplicantAPI.getDemandNotices(applicationId, signal);
    if (!response?.success || !Array.isArray(response.data)) {
      throw new Error(response?.message || "Failed to load demand notices");
    }
    return response.data;
  },

  getEmandateDetails: async (id) => {
    try {
      const response = await overdueApplicantAPI.getEmandateDetails(id);
      if (response?.data && Array.isArray(response.data)) {
        return {
          ...response,
          data: response.data.map(formatChargeHistoryForUI),
        };
      }
      return response;
    } catch (error) {
      throw error;
    }
  },

  getChargeAmount: async (data) => {
    try {
      const response = await overdueApplicantAPI.getChargeAmount(data);
      return response;
    } catch (error) {
      throw error;
    }
  },

  scheduleCharge: async (data) => {
    try {
      const response = await overdueApplicantAPI.scheduleCharge(data);
      return response;
    } catch (error) {
      throw error;
    }
  },

  getOverdueOffers: async (params = {}) => {
    try {
      const response = await overdueApplicantAPI.getOverdueOffers(params);
      
      // Handle multiple response formats
      if (Array.isArray(response)) {
        return response;
      }
      if (response?.data && Array.isArray(response.data)) {
        return response.data;
      }
      if (response && typeof response === 'object') {
        for (const key in response) {
          if (Array.isArray(response[key])) {
            return response[key];
          }
        }
      }
      return [];
    } catch (error) {
      console.error("Error fetching overdue offers:", error);
      throw error;
    }
  }
};
