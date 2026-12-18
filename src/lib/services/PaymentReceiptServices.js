import api from "@/utils/axiosInstance";

const API_ENDPOINTS = {
  GET_ALL: "/crm/payment-receipt",
  CREATE_RECEIPT: "/crm/payment-receipt",
  UPDATE_RECEIPT: (id) => `/crm/payment-receipt/${id}`,
};

export const formatPaymentForUI = (apiData, index, currentPage = 1, itemsPerPage = 10) => {
  const roundAmount = (value) => {
    if (value === null || value === undefined) return '0.00';
    return parseFloat(value).toFixed(2);
  };

  return {
    id: apiData.id,
    srNo: (currentPage - 1) * itemsPerPage + index + 1,
    applicationId: apiData.application_id,
    date: apiData.create_date || apiData.date,
    loanNo: apiData.loan_no,
    name: apiData.name,
    email: apiData.email,
    phone: apiData.phone,
    outstandingAmount: roundAmount(apiData.outstanding_amount),
    payableAmount: roundAmount(apiData.paylable_amount),
    receivedAmount: roundAmount(apiData.received_amount),
    bankReference: apiData.bank_reference || '-',
    status: apiData.status || 'PENDING',
    paymentFrom: apiData.payment_from || 'N/A',
    collectionStatus: apiData.collection_status || 0,
    commission: roundAmount(parseFloat(apiData.received_amount || 0) * 0.01) 
  };
};

export const paymentReceiptAPI = {
  getPayments: async (params = {}) => {
    try {
      const response = await api.get(API_ENDPOINTS.GET_ALL, { params });
      return response;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  },

  createPaymentReceipt: async (data) => {
    try {
      const response = await api.post(API_ENDPOINTS.CREATE_RECEIPT, data);
      return response;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  },

  updatePaymentReceipt: async (id, data) => {
    try {
      const response = await api.put(API_ENDPOINTS.UPDATE_RECEIPT(id), data);
      return response;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  }
};