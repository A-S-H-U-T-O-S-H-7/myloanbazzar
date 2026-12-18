"use client";
import api from "@/utils/axiosInstance";

export const eCollectionAPI = {
  getECollectionData: async (params = {}) => {
    try {
      const response = await api.get("/crm/collection/ecollection", { params });
      return response;
    } catch (error) {
      throw error;
    }
  },

  exportECollectionData: async (params = {}) => {
    try {
      const response = await api.get("/crm/collection/ecollection/export", { params });
      return response;
    } catch (error) {
      throw error;
    }
  }
};

const formatDateTime = (dateString) => {
  if (!dateString) return "N/A";

  try {
    const normalizedDate = dateString.includes("T")
      ? dateString
      : dateString.replace(" ", "T");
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

const formatStatus = (status) => {
  if (status === 1 || status === "1") return "Completed";
  if (status === 0 || status === "0") return "Failed";
  if (status === null || status === undefined || status === "") return "N/A";
  return String(status);
};

export const formatECollectionForUI = (collection) => {
  if (!collection) return null;

  return {
    id:
      collection.id ||
      collection.BankInternalTransactionNumber ||
      collection.tranUTR ||
      collection.loan_no,
    collectionDate: formatDateTime(collection.payment_date),
    crnNo: collection.crnno || "N/A",
    loanNo: collection.loan_no || "N/A",
    name: collection.customer_name || "N/A",
    transactionMode: collection.tranMode || "N/A",
    transactionUTR: collection.tranUTR || "N/A",
    transactionRemarks: collection.SenderRemark || "N/A",
    clientAcNo: collection.ClientAccountNo || "N/A",
    collectionAmount: parseFloat(collection.Amount) || 0,
    payerName: collection.PayerName || "N/A",
    payerAcNo: collection.PayerAccNumber || "N/A",
    payerBankIFSC: collection.PayerBankIFSC || "N/A",
    bankTransactionNo: collection.BankInternalTransactionNumber || "N/A",
    status: formatStatus(collection.status)
  };
};

export const eCollectionReportingService = {
  getECollectionData: async (params = {}) => {
    try {
      const response = await eCollectionAPI.getECollectionData(params);
      const actualResponse = response?.success
        ? response
        : { success: true, data: response, pagination: {} };

      if (actualResponse?.success) {
        const collectionsData = actualResponse.data || [];
        const formattedCollections = collectionsData
          .map(formatECollectionForUI)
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
              }
            : fallbackPagination,
          isServerPaginated: hasServerPagination
        };
      }

      throw new Error(actualResponse?.message || "Failed to fetch e-collection data");
    } catch (error) {
      throw error;
    }
  },

  exportECollection: async (params = {}) => {
    try {
      return await eCollectionAPI.exportECollectionData(params);
    } catch (error) {
      throw error;
    }
  }
};

export default eCollectionReportingService;
