// lib/services/MISService.js
import api from "@/utils/axiosInstance";

export const MISService = {
  // Get the monthly MIS summary for a selected calendar year.
  getYearlyDisbursementData: async (year) => {
    try {
      const response = await api.get("/crm/mis/disbursement/year", {
        params: { year }
      });

      if (!response?.success) {
        return {
          success: false,
          message: response?.message || "Failed to fetch yearly MIS data",
          data: {}
        };
      }

      return {
        success: true,
        data: response?.data?.months || {}
      };
    } catch (error) {
      console.error("Error fetching yearly MIS data:", error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || "Failed to fetch yearly MIS data",
        data: {}
      };
    }
  },

  // Get disbursement data (all data without pagination)
  getDisbursementData: async (fromDate, toDate) => {
    try {
      const response = await api.get("/crm/mis/disbursement", {
        params: {
          from_date: fromDate,
          to_date: toDate
        }
      });

      if (response?.data?.success === false) {
        return {
          success: false,
          message: response.data.message || "Failed to fetch MIS data",
          data: [],
          summary: null
        };
      }

      const responseData = response?.data?.data || response?.data || {};
      const applications = responseData?.applications || [];
      
      const processedApplications = applications.map(app => ({
        ...app,
        roi_percentage: parseFloat(app.roi) * 100
      }));
      
      const summary = {
        disbursement: responseData?.disbursment || { total_applications: 0, total_amounts: 0 },
        collection: responseData?.collection || { total_applications: 0, total_amounts: 0 },
        partialCollection: responseData?.partial_collection || { 
          total_applications: 0, 
          total_amounts: 0,
          total_pending_amounts: 0,
          total_pending_normal_interest: 0,
          total_pending_penal_interest: 0,
          total_pending_penalty: 0
        },
        balance: responseData?.balance || { 
          total_applications: 0, 
          total_amounts: 0, 
          total_normal_interest: 0, 
          total_penal_interest: 0, 
          total_penalty: 0 
        },
        total_pending_os: responseData?.total_pending_os || {
          total_applications: 0,
          total_amounts: 0,
          normal_interest: 0,
          penal_interest: 0,
          penality: 0
        }
      };

      return {
        success: true,
        data: processedApplications,
        summary: summary
      };
    } catch (error) {
      console.error("Error fetching MIS data:", error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || "Failed to fetch MIS data",
        data: [],
        summary: null
      };
    }
  },

  // Get ALL disbursement data for export (same as above, but kept for clarity)
  getAllDisbursementData: async (fromDate, toDate) => {
    return MISService.getDisbursementData(fromDate, toDate);
  },

  getSummaryStats: async (fromDate, toDate) => {
    try {
      const response = await MISService.getDisbursementData(fromDate, toDate);
      
      if (response.success && response.summary) {
        const { disbursement, collection, partialCollection, balance, total_pending_os } = response.summary;
        
        return {
          success: true,
          summary: {
            totalDisbursedCount: disbursement.total_applications || 0,
            totalDisbursedAmount: parseFloat(disbursement.total_amounts || 0),
            totalCollectedCount: (collection.total_applications || 0) + (partialCollection.total_applications || 0),
            totalCollectedAmount: parseFloat(collection.total_amounts || 0) + parseFloat(partialCollection.total_amounts || 0),
            partialCollectionCount: partialCollection.total_applications || 0,
            partialCollectionAmount: parseFloat(partialCollection.total_amounts || 0),
            partialPendingAmount: parseFloat(partialCollection.total_pending_amounts || 0),
            balanceDueCount: balance.total_applications || 0,
            balanceDueAmount: parseFloat(balance.total_amounts || 0),
            totalNormalInterest: parseFloat(balance.total_normal_interest || 0),
            totalPenaltyInterest: parseFloat(balance.total_penal_interest || 0),
            totalPenalty: parseFloat(balance.total_penalty || 0),
            totalPendingOsCount: total_pending_os.total_applications || 0,
            totalPendingOsAmount: parseFloat(total_pending_os.total_amounts || 0),
            totalPendingOsNormalInterest: parseFloat(total_pending_os.normal_interest || 0),
            totalPendingOsPenalInterest: parseFloat(total_pending_os.penal_interest || 0),
            totalPendingOsPenalty: parseFloat(total_pending_os.penality || 0)
          }
        };
      }
      
      return {
        success: false,
        message: "No data available for summary",
        summary: null
      };
    } catch (error) {
      console.error("Error fetching summary stats:", error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || "Failed to fetch summary",
        summary: null
      };
    }
  }
};

export const formatCurrency = (amount) => {
  if (!amount || amount === "0" || amount === "0.00") return "₹0";
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(numAmount)) return "₹0";
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(numAmount);
};

export const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "N/A";
    return date.toLocaleDateString('en-GB');
  } catch (error) {
    return "N/A";
  }
};

export const getLoanStatusDisplay = (loanStatus, overdueDays) => {
  const isClosed = loanStatus === 13;
  const isOverdue = overdueDays > 0;
  
  if (isClosed) {
    return { 
      text: "Closed", 
      color: "orange", 
      bgColor: "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/50 dark:text-orange-300 dark:border-orange-700" 
    };
  }
  if (isOverdue) {
    return { 
      text: `Overdue (${overdueDays} days)`, 
      color: "red", 
      bgColor: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-700" 
    };
  }
  return { 
    text: "Open",  
    color: "green", 
    bgColor: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700"
  };
};

export const calculateSummaryStats = (data) => {
  if (!data || data.length === 0) {
    return {
      totalDisbursedCount: 0,
      totalDisbursedAmount: 0,
      totalCollectedCount: 0,
      totalCollectedAmount: 0,
      partialCollectionCount: 0,
      partialCollectionAmount: 0,
      partialPendingAmount: 0,
      balanceDueCount: 0,
      balanceDueAmount: 0,
      totalNormalInterest: 0,
      totalPenaltyInterest: 0,
      totalPenalty: 0,
      totalPendingOsCount: 0,
      totalPendingOsAmount: 0,
      totalPendingOsNormalInterest: 0,
      totalPendingOsPenalInterest: 0,
      totalPendingOsPenalty: 0
    };
  }

  let totalDisbursedCount = 0;
  let totalDisbursedAmount = 0;
  let totalCollectedCount = 0;
  let totalCollectedAmount = 0;
  let partialCollectionCount = 0;
  let partialCollectionAmount = 0;
  let partialPendingAmount = 0;
  let balanceDueCount = 0;
  let balanceDueAmount = 0;
  let totalNormalInterest = 0;
  let totalPenaltyInterest = 0;
  let totalPenalty = 0;

  data.forEach(record => {
    totalDisbursedCount++;
    const approvedAmount = parseFloat(record.approved_amount) || 0;
    totalDisbursedAmount += approvedAmount;

    const collectionAmount = parseFloat(record.total_collection) || 0;
    if (collectionAmount > 0) {
      totalCollectedCount++;
      totalCollectedAmount += collectionAmount;
    }
    
    if (collectionAmount > 0 && collectionAmount < approvedAmount) {
      partialCollectionCount++;
      partialCollectionAmount += collectionAmount;
      partialPendingAmount += (approvedAmount - collectionAmount);
    }

    const ledgerBalance = parseFloat(record.ledger_balance) || 0;
    const dueAmount = ledgerBalance - collectionAmount;
    if (dueAmount > 0) {
      balanceDueCount++;
      balanceDueAmount += dueAmount;
    }

    totalNormalInterest += parseFloat(record.normal_interest) || 0;
    totalPenaltyInterest += parseFloat(record.penal_interest) || 0;
    totalPenalty += parseFloat(record.penalty_amount) || 0;
  });

  return {
    totalDisbursedCount,
    totalDisbursedAmount,
    totalCollectedCount,
    totalCollectedAmount,
    partialCollectionCount,
    partialCollectionAmount,
    partialPendingAmount,
    balanceDueCount,
    balanceDueAmount,
    totalNormalInterest,
    totalPenaltyInterest,
    totalPenalty,
    totalPendingOsCount: balanceDueCount,
    totalPendingOsAmount: balanceDueAmount,
    totalPendingOsNormalInterest: totalNormalInterest,
    totalPendingOsPenalInterest: totalPenaltyInterest,
    totalPendingOsPenalty: totalPenalty
  };
};
