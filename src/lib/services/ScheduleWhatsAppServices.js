// src/lib/services/ScheduleWhatsAppServices.js
import api from "@/utils/axiosInstance";

export const scheduleAPI = {
  getScheduleData: async (params = {}) => {
    try {
      const response = await api.get("/crm/zapim/schedule", { params });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // UPDATED: Send messages with senderId and applications
  sendMessages: async (data) => {
    try {
      const response = await api.post("/crm/zapim/wawa/jobs", data);
      return response;
    } catch (error) {
      throw error;
    }
  },

  exportScheduleData: async (params = {}) => {
    try {
      const response = await api.get("/crm/zapim/schedule/export", { params });
      return response;
    } catch (error) {
      throw error;
    }
  }
};

// Format date
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    
    return `${day}-${month}-${year}`;
  } catch {
    return dateString;
  }
};

// Format currency
const formatCurrency = (amount) => {
  if (!amount) return "₹0.00";
  return `₹${parseFloat(amount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
};

// Format schedule data for UI
export const formatScheduleForUI = (schedule) => {
  if (!schedule) return null;

  return {
    id: schedule.application_id || `sch-${Date.now()}`,
    applicationId: schedule.application_id || "N/A",
    transactionDate: formatDate(schedule.transaction_date),
    dueDate: formatDate(schedule.duedate),
    userName: schedule.user_name || "N/A",
    userPhone: schedule.user_phone || "N/A",
    approvedAmount: schedule.approved_amount || "0",
    approvedAmountFormatted: formatCurrency(schedule.approved_amount),
    raw: schedule
  };
};

export const scheduleService = {
  getScheduleData: async (params = {}) => {
    try {
      const response = await scheduleAPI.getScheduleData(params);
      
      let dataArray = [];
      let paginationData = {};
      
      if (response && response.status === "success") {
        dataArray = Array.isArray(response.data) ? response.data : [];
        paginationData = response.pagination || {};
      } else if (response && response.success) {
        dataArray = Array.isArray(response.data) ? response.data : [];
        paginationData = response.pagination || {};
      } else if (Array.isArray(response)) {
        dataArray = response;
      } else if (response && response.data && Array.isArray(response.data)) {
        dataArray = response.data;
      } else if (response && response.data && response.data.data && Array.isArray(response.data.data)) {
        dataArray = response.data.data;
        paginationData = response.data.pagination || {};
      } else {
        for (const key in response) {
          if (Array.isArray(response[key])) {
            dataArray = response[key];
            break;
          }
        }
      }

      const formattedData = dataArray
        .map(formatScheduleForUI)
        .filter(Boolean);
        
      const hasServerPagination = Boolean(
        paginationData &&
        typeof paginationData === "object" &&
        Object.keys(paginationData).length > 0
      );
      
      const fallbackPagination = {
        total: dataArray.length,
        current_page: params.page || 1,
        per_page: params.per_page || 220,
        total_pages: Math.max(
          1,
          Math.ceil(dataArray.length / (params.per_page || 220))
        )
      };

      return {
        data: formattedData,
        rawData: dataArray,
        pagination: hasServerPagination
          ? {
              ...paginationData,
              total_pages: paginationData.total_pages || 
                         paginationData.last_page || 
                         fallbackPagination.total_pages,
            }
          : fallbackPagination,
        isServerPaginated: hasServerPagination
      };
    } catch (error) {
      console.error("Schedule Service Error:", error);
      throw error;
    }
  },

  // UPDATED: Send messages with senderId and applications array
  sendMessages: async (senderId, applicationIds) => {
    try {
      const payload = {
        senderId: senderId,
        applications: applicationIds
      };
      
      const response = await scheduleAPI.sendMessages(payload);
      
      if (response && response.status === "success") {
        return {
          success: true,
          processed: response.processed || [],
          skipped: response.skipped || [],
          message: response.message || "Messages sent successfully"
        };
      } else if (response && response.success) {
        return {
          success: true,
          processed: response.processed || response.data || [],
          skipped: response.skipped || [],
          message: response.message || "Messages sent successfully"
        };
      } else {
        return {
          success: true,
          processed: response.processed || response.data || [],
          skipped: response.skipped || [],
          message: "Messages sent successfully"
        };
      }
    } catch (error) {
      console.error("Send Messages Error:", error);
      throw error;
    }
  },

  exportScheduleData: async (params = {}) => {
    try {
      const response = await scheduleAPI.exportScheduleData(params);
      
      if (response && response.status === "success") {
        return {
          success: true,
          data: Array.isArray(response.data) ? response.data : []
        };
      } else if (response && response.success) {
        return {
          success: true,
          data: Array.isArray(response.data) ? response.data : []
        };
      } else if (Array.isArray(response)) {
        return {
          success: true,
          data: response
        };
      } else if (response && response.data && Array.isArray(response.data)) {
        return {
          success: true,
          data: response.data
        };
      } else {
        return {
          success: true,
          data: []
        };
      }
    } catch (error) {
      console.error("Export Error:", error);
      throw error;
    }
  }
};

export default scheduleService;