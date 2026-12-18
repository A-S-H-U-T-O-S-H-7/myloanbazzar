import api from "@/utils/axiosInstance";

export const disbursementAPI = {
  getDisbursementReporting: async (params = {}) => {
    try {
      const response = await api.get("/crm/disbursement/reporting", { 
        params: {
          per_page: params.per_page || 10,
          page: params.page || 1,
          search_by: params.search_by || '',
          search_value: params.search_value || '',
          from_date: params.from_date || '',
          to_date: params.to_date || '',
          bank: params.bank || '',
          status: params.status || '',
          ...params
        }
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  exportDisbursementData: async (params = {}) => {
    try {
      const response = await api.get("/crm/disbursement/export", {
        params: {
          search_by: params.search_by || '',
          search_value: params.search_value || '',
          from_date: params.from_date || '',
          to_date: params.to_date || '',
          bank: params.bank || '',
          status: params.status || '',
          ...params
        }
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  exportNonTransactionDisbursement: async (params = {}) => {
    try {
      const response = await api.get("/crm/disbursement/export/no-transaction", { 
        params: {
          search_by: params.search_by || '',
          search_value: params.search_value || '',
          from_date: params.from_date || '',
          to_date: params.to_date || '',
          bank: params.bank || '',
          ...params
        }
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  updateManualTransaction: async (disburseId, transactionData) => {
    try {
      const response = await api.put(`/crm/disbursement/transaction/manual/${disburseId}`, transactionData);
      return response;
    } catch (error) {
      throw error;
    }
  },

  getPreviousManualTransaction: async (renewByLoanNo) => {
    try {
      const response = await api.get(`/crm/disbursement/transaction/manual/${renewByLoanNo}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  getBankList: async () => {
    try {
      const response = await api.get("/crm/disbursement/bank");
      return response;
    } catch (error) {
      throw error;
    }
  },

  getBankBranch: async (bankId) => {
    try {
      const response = await api.get(`/crm/disbursement/bank/${bankId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  checkTransactionStatus: async (disburseId) => {
    try {
      const response = await api.get(`/crm/disbursement/transaction/icic/check/${disburseId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  processTransfer: async (disburseId, transferData) => {
  try {
    const response = await api.put(`/crm/disbursement/transaction/icic/${disburseId}`, transferData);
    return response;
  } catch (error) {
    console.error('ICICI Transfer API Error:', error);
    throw error;
  }
},

getICICITransactionDetails: async (disburseId) => {
  try {
    const response = await api.get(`/crm/disbursement/transaction/icic/${disburseId}`);
    return response;
  } catch (error) {
    console.error('Error fetching ICICI transaction details:', error);
    throw error;
  }
},

};

export const formatDisbursementDataForUI = (apiData) => {
  if (!apiData || !Array.isArray(apiData)) return [];
  
  return apiData.map((item, index) => ({
    id: item.disburse_id || index + 1,
    sn: index + 1,
    loanNo: item.loan_no || 'N/A',
    disburseDate: item.disburse_date || 'N/A',
    crnNo: item.crnno || 'N/A',
    tranRefNo: item.transaction_ref_no || 'N/A',
    tranDate: item.transaction_date || 'N/A',
    sanctionedAmount: item.sanction_amount || '0.00',
    disbursedAmount: item.disburse_amount || '0.00',
    tenure: item.tenure || 0,
    senderAcNo: item.sender_acno || 'N/A',
    senderName: item.sender_name || 'ATD FINANCIAL SERVICES PVT LTD',
    transaction: item.transaction_ref_no ? 'Completed' : 'Pending',
    dueDate: item.due_date || 'N/A',
    atdBankId: item.atd_bank_id || null,
    atdBankName: item.atd_bank_name || null,
    atdBranchName: item.atd_branch_name || null,
    beneficiaryBankIFSC: item.customer_ifsc || 'N/A',
    beneficiaryAcType: item.customer_ac_type || 'Saving',
    beneficiaryAcNo: item.customer_ac || 'N/A',
    beneficiaryAcName: item.customer_name || 'N/A',
    beneficiaryPhone: item.customer_phone || 'N/A',
    sendToRec: item.transaction_narration || `Loan/${item.loan_no || 'N/A'}`,
    newLoan: "Active",
    action: item.transaction_ref_no ? "Completed" : "Pending",
    isTransaction: !!item.transaction_ref_no,
    user_id: item.user_id,
    application_id: item.application_id,
    renewStatus: item.renewStatus ?? 0,
    renewByLoanNo: item.renewbyloanno || '',
    disburse_id: item.disburse_id
  }));
};

export const formatDisbursementExportData = (apiData) => {
  if (!apiData || !Array.isArray(apiData)) return [];
  
  return apiData.map(item => ({
    'User ID': item.user_id || 'N/A',
    'CRN No': item.crnno || 'N/A',
    'Name': item.name || 'N/A',
    'Application ID': item.application_id || 'N/A',
    'Loan No': item.loan_no || 'N/A',
    'Approved Amount': item.approved_amount || '0.00',
    'Disburse ID': item.disburse_id || 'N/A',
    'Transaction ID': item.disburse_transaction_id || 'N/A',
    'Transaction Date': item.disbursement_transaction_date || 'N/A',
    'Disburse Amount': item.disburse_amount || '0.00',
    'Tenure': item.tenure || 0,
    'Disburse Date': item.disburse_date || 'N/A',
    'Bank Name': item.bank_name || 'N/A',
    'Sender Name': item.sender_name || 'N/A',
    'ATD Branch': item.atd_branch || 'N/A',
    'Customer Bank': item.customer_bank || 'N/A',
    'Customer Branch': item.customer_branch || 'N/A',
    'Customer Account': item.customer_ac || 'N/A',
    'Customer IFSC': item.customer_ifsc || 'N/A'
  }));
};

export const formatManualTransactionData = (formData, disbursementData) => {
  return {
    transaction_amount: parseFloat(formData.disbursementAmount) || 0,
    transaction_id: formData.transactionId,
    transaction_date: formData.transactionDate,
    due_date: formData.dueDate,
    atd_bank: formData.bankName,
    atd_branch: formData.branchName
  };
};

export const formatTransferData = (formData, disbursementData, atdBankId) => {
  // Validate required data
  if (!atdBankId) {
    throw new Error('ATD Bank ID is required for transfer');
  }

  if (!formData.disbursementAmount || parseFloat(formData.disbursementAmount) <= 0) {
    throw new Error('Valid transaction amount is required');
  }

  if (!formData.transactionDate) {
    throw new Error('Transaction date is required');
  }

  if (!formData.dueDate) {
    throw new Error('Due date is required');
  }

  // Format dates to YYYY-MM-DD
  const formatDate = (dateString) => {
    if (!dateString) return '';
    if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) return dateString;
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return date.toISOString().split('T')[0];
  };

  return {
    transaction_amount: parseFloat(formData.disbursementAmount) || 0,
    transaction_date: formatDate(formData.transactionDate),
    due_date: formatDate(formData.dueDate),
    atd_bank: parseInt(atdBankId), 
    atd_branch: formData.atdBranchName || ''
  };
};

export const disbursementService = {
  getDisbursementData: async (filters = {}) => {
    try {
      const response = await disbursementAPI.getDisbursementReporting(filters);
      
      if (response.success && response.data) {
        return {
          data: formatDisbursementDataForUI(response.data),
          pagination: response.pagination || {
            total: response.data.length,
            current_page: filters.page || 1,
            per_page: filters.per_page || 10,
            total_pages: Math.ceil(response.data.length / (filters.per_page || 10))
          },
          totals: response.totals || {  
          total_sanctioned_amount: 0,
          total_disbursed_amount: 0
        }
        };
      }
      throw new Error(response.message || 'Failed to fetch disbursement data');
    } catch (error) {
      throw error;
    }
  },

  exportDisbursement: async (filters = {}) => {
    try {
      const response = await disbursementAPI.exportDisbursementData(filters);
      
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to export disbursement data');
    } catch (error) {
      throw error;
    }
  },

  exportNonTransactionDisbursement: async (filters = {}) => {
    try {
      const response = await disbursementAPI.exportNonTransactionDisbursement(filters);
      
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to export non-transaction data');
    } catch (error) {
      throw error;
    }
  },

  updateTransaction: async (disburseId, formData, disbursementData) => {
    try {
      const transactionData = formatManualTransactionData(formData, disbursementData);
      const response = await disbursementAPI.updateManualTransaction(disburseId, transactionData);
      
      if (response.success) {
        return response;
      }
      throw new Error(response.message || 'Failed to update transaction');
    } catch (error) {
      throw error;
    }
  },

  getPreviousManualTransaction: async (renewByLoanNo) => {
    try {
      if (!renewByLoanNo) {
        throw new Error('Renewal loan number is required');
      }

      const response = await disbursementAPI.getPreviousManualTransaction(renewByLoanNo);

      if (response.success && response.data) {
        return response.data;
      }

      throw new Error(response.message || 'Failed to fetch previous transaction details');
    } catch (error) {
      throw error;
    }
  },

  getBanks: async () => {
    try {
      const response = await disbursementAPI.getBankList();
      
      if (response.success && response.bank) {
        return response.bank.map(bank => ({
          id: bank.id,
          name: bank.bank_name
        }));
      }
      throw new Error(response.message || 'Failed to fetch bank list');
    } catch (error) {
      throw error;
    }
  },

  getBankDetails: async (bankId) => {
    try {
      const response = await disbursementAPI.getBankBranch(bankId);
      
      if (response.success && response.bank) {
        return response.bank;
      }
      throw new Error(response.message || 'Failed to fetch bank details');
    } catch (error) {
      throw error;
    }
  },

  checkTransactionStatus: async (disburseId) => {
    try {
      if (!disburseId) {
        throw new Error("Disbursement ID is required");
      }

      const response = await disbursementAPI.checkTransactionStatus(disburseId);
      
      if (response.success) {
        return response;
      }
      throw new Error(response.message || 'Failed to check transaction status');
    } catch (error) {
      throw error;
    }
  },

  //  processTransfer :
processTransfer: async (formData, disbursementData) => {
  try {
    if (!disbursementData?.disburse_id) {
      throw new Error('Disbursement ID is missing - cannot process transfer');
    }
    
    if (!formData.atdBankId) {
      throw new Error('ATD Bank selection is required');
    }

    const transferData = formatTransferData(formData, disbursementData, formData.atdBankId);
    
    

    const response = await disbursementAPI.processTransfer(
      disbursementData.disburse_id, 
      transferData  
    );
    
    if (response.success) {
      return {
        success: true,
        message: 'ICICI transfer processed successfully',
        data: response.data,
        transactionId: response.data?.transaction_id || response.data?.id
      };
    }

    const primaryError = response.error || response.message || 'ICICI transfer failed';
    const serviceError = new Error(primaryError);
    serviceError.response = { data: response };
    throw serviceError;
  } catch (error) {
    console.error('ICICI Transfer Service Error:', error);
    throw error;
  }
},

// Add to disbursementService
getICICITransactionDetails: async (disburseId) => {
  try {
    if (!disburseId) {
      throw new Error('Disbursement ID is required');
    }
    
    const response = await disbursementAPI.getICICITransactionDetails(disburseId);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.message || 'Failed to fetch transaction details');
  } catch (error) {
    console.error('Error in getICICITransactionDetails:', error);
    throw error;
  }
},

};

export default disbursementService; 
