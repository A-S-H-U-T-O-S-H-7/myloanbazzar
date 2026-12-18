"use client";
import api from "@/utils/axiosInstance";

export const emandateAPI = {
  getEmandateData: async (params = {}) => {
    try {
      const response = await api.get("/crm/overdue/enach/manage", { params });
      return response; // Axios interceptor already returns response.data
    } catch (error) {
      throw error;
    }
  },

  getEmandateExport: async (params = {}) => {
    try {
      const response = await api.get("/crm/overdue/enach/manage/export", { params });
      return response; // Axios interceptor already returns response.data
    } catch (error) {
      throw error;
    }
  },
};

export const formatEmandateDataForUI = (data) => {
  if (!data) return null;
  
  const formatDateOnly = (dateString) => {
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

  

  return {
    id: data.id,
    application_id: data.id,
    user_id: data.user_id,
    name: data.name || 'N/A',
    phone: data.phone || 'N/A',
    email: data.email || 'N/A',
    loanNo: data.loan_no || 'N/A',
    approvedAmount: data.approved_amount || 0,
    disburseAmount: data.disburse_amount || 0,
    roi: data.roi ? `${(data.roi)}%` : 'N/A',
    roiRaw: data.roi, 
    tenure: data.tenure || 'N/A',
    loanStatus: data.loan_status,
    transactionDate: formatDateOnly(data.transaction_date),
    dueDate: formatDateOnly(data.duedate),
    updatedAt: data.updated_at || data.created_at || new Date().toISOString(),
    enachList: (data.customer_enach_list || []).map(enach => ({
      id: enach.id,
      application_id: enach.application_id,
      transactionid: enach.transactionid,
      amounts: enach.amounts,
      chargedate: enach.chargedate,
      admin_id: enach.admin_id,
      created_at: enach.created_at,
      updated_at: enach.updated_at,
      admin: enach.admin || { id: null, name: 'N/A' }
    })),
  };
};