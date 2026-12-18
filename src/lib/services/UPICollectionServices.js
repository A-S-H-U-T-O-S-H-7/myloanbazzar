"use client";
import api from "@/utils/axiosInstance";

export const upiCollectionAPI = {
  getUPICollectionData: async (params = {}) => {
    try {
      const response = await api.get("/crm/collection/upi", { params });
      return response;
    } catch (error) {
      throw error;
    }
  },

  exportUPICollectionData: async (params = {}) => {
    try {
      const response = await api.get("/crm/collection/upi/export", { params });
      return response;
    } catch (error) {
      throw error;
    }
  }
};

const formatDateTime = (dateString) => {
  if (!dateString) return "N/A";

  try {
    // Handle different date formats
    let normalizedDate = dateString;
    if (dateString.includes("T")) {
      normalizedDate = dateString;
    } else if (dateString.includes(" ")) {
      normalizedDate = dateString.replace(" ", "T");
    } else {
      return dateString;
    }

    const date = new Date(normalizedDate);

    if (Number.isNaN(date.getTime())) {
      return dateString;
    }

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
  } catch {
    return dateString;
  }
};

const formatTxnCompletionDate = (dateString) => {
  if (!dateString) return "N/A";
  
  try {
    // Format: 20260713184901 -> 13-07-2026 18:49:01
    if (dateString.length === 14) {
      const year = dateString.substring(0, 4);
      const month = dateString.substring(4, 6);
      const day = dateString.substring(6, 8);
      const hours = dateString.substring(8, 10);
      const minutes = dateString.substring(10, 12);
      const seconds = dateString.substring(12, 14);
      return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
    }
    return dateString;
  } catch {
    return dateString;
  }
};

const formatStatus = (status) => {
  if (!status) return "N/A";
  const upperStatus = status.toUpperCase();
  if (upperStatus === "SUCCESS") return "SUCCESS";
  if (upperStatus === "FAILED" || upperStatus === "FAILURE") return "FAILED";
  if (upperStatus === "PENDING") return "PENDING";
  return status;
};

export const formatUPICollectionForUI = (collection) => {
  if (!collection) return null;

  return {
    id: collection.BankRRN || collection.loan_no || `upi_${Date.now()}`,
    paymentDate: formatDateTime(collection.payment_date),
    crnNo: collection.crnno || "N/A",
    loanNo: collection.loan_no || "N/A",
    customerName: collection.customer_name || "N/A",
    bankRRN: collection.BankRRN || "N/A",
    payerName: collection.PayerName || "N/A",
    payerMobile: collection.PayerMobile || "N/A",
    payerVA: collection.PayerVA || "N/A",
    payerAmount: parseFloat(collection.PayerAmount) || 0,
    txnStatus: formatStatus(collection.TxnStatus),
    txnCompletionDate: formatTxnCompletionDate(collection.TxnCompletionDate),
    createdAt: formatDateTime(collection.created_at),
    rawData: collection,
  };
};

export const upiCollectionReportingService = {
  getUPICollectionData: async (params = {}) => {
    try {
      const response = await upiCollectionAPI.getUPICollectionData(params);
      const actualResponse = response?.success
        ? response
        : { success: true, data: response, pagination: {} };

      if (actualResponse?.success) {
        const collectionsData = actualResponse.data || [];
        const formattedCollections = collectionsData
          .map(formatUPICollectionForUI)
          .filter(Boolean);
        
        const hasServerPagination = Boolean(
          actualResponse.pagination &&
            typeof actualResponse.pagination === "object" &&
            Object.keys(actualResponse.pagination).length > 0
        );
        
        const fallbackPagination = {
          total: collectionsData.length,
          current_page: params.page || 1,
          per_page: params.per_page || 10,
          total_pages: Math.max(
            1,
            Math.ceil(collectionsData.length / (params.per_page || 10))
          )
        };

        return {
          data: formattedCollections,
          rawData: collectionsData,
          pagination: hasServerPagination
            ? {
                ...actualResponse.pagination,
                total_pages:
                  actualResponse.pagination.total_pages ||
                  actualResponse.pagination.last_page ||
                  fallbackPagination.total_pages,
                current_page: actualResponse.pagination.current_page || params.page || 1,
                per_page: actualResponse.pagination.per_page || params.per_page || 10,
                total: actualResponse.pagination.total || collectionsData.length,
              }
            : fallbackPagination,
          isServerPaginated: hasServerPagination
        };
      }

      throw new Error(actualResponse?.message || "Failed to fetch UPI collection data");
    } catch (error) {
      throw error;
    }
  },

  exportUPICollection: async (params = {}) => {
    try {
      return await upiCollectionAPI.exportUPICollectionData(params);
    } catch (error) {
      throw error;
    }
  }
};

export default upiCollectionReportingService;