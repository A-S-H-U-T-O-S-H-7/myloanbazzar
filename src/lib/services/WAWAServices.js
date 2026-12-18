// lib/services/WAWAServices.js
import api from "@/utils/axiosInstance";

export const wawaAPI = {
  getWAWAMessages: async (params = {}) => {
    try {
      const response = await api.get("/crm/zapim/wawa", { params });
      return response;
    } catch (error) {
      throw error;
    }
  },

  exportWAWAMessages: async (params = {}) => {
    try {
      const response = await api.get("/crm/zapim/wawa/export", { params });
      return response;
    } catch (error) {
      throw error;
    }
  }
};

// Format date time
const formatDateTime = (dateString) => {
  if (!dateString) return "N/A";
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    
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

// Format status
const formatStatus = (status) => {
  if (!status) return "N/A";
  return status;
};

// Get status color
export const getStatusColor = (status, isDark) => {
  const statusLower = String(status || "").toLowerCase();
  
  switch (statusLower) {
    case 'delivered':
      return isDark
        ? "bg-green-900/50 text-green-300 border-green-700"
        : "bg-green-100 text-green-800 border-green-200";
    case 'read':
      return isDark
        ? "bg-blue-900/50 text-blue-300 border-blue-700"
        : "bg-blue-100 text-blue-800 border-blue-200";
    case 'failed':
      return isDark
        ? "bg-red-900/50 text-red-300 border-red-700"
        : "bg-red-100 text-red-800 border-red-200";
    case 'undeliverable':
      return isDark
        ? "bg-yellow-900/50 text-yellow-300 border-yellow-700"
        : "bg-yellow-100 text-yellow-800 border-yellow-200";
    default:
      return isDark
        ? "bg-gray-900/50 text-gray-300 border-gray-700"
        : "bg-gray-100 text-gray-800 border-gray-200";
  }
};

// Get status icon
export const getStatusIcon = (status) => {
  const statusLower = String(status || "").toLowerCase();
  
  switch (statusLower) {
    case 'delivered':
      return "✅";
    case 'read':
      return "👁️";
    case 'failed':
      return "❌";
    case 'undeliverable':
      return "⚠️";
    default:
      return "📨";
  }
};

// Format WAWA message for UI
export const formatWAWAMessageForUI = (message) => {
  if (!message) return null;

  return {
    id: message.id || `msg-${Date.now()}`,
    userName: message.user_name || "N/A",
    userPhone: message.user_phone || "N/A",
    channel: message.channel || "WAWA",
    messageType: message.message_type || "template",
    templateName: message.template_name || "N/A",
    variables: message.variables || {},
    status: formatStatus(message.status),
    sentAt: formatDateTime(message.sent_at),
    deliveredAt: formatDateTime(message.delivered_at),
    readAt: formatDateTime(message.read_at),
    messageCreatedAt: formatDateTime(message.message_created_at),
    // Raw data for export
    raw: message
  };
};

// Variable name mapping
export const getVariableName = (key) => {
  const mapping = {
    "1": "Customer Name",
    "2": "Outstanding Amount",
    "3": "Settlement Amount",
    "4": "Total Saving",
    "5": "Offer Valid Date"
  };
  return mapping[key] || `Var ${key}`;
};

// Format variables for display
export const formatVariablesForDisplay = (variables) => {
  if (!variables || typeof variables !== 'object') return [];
  
  return Object.entries(variables).map(([key, value]) => ({
    key: key,
    label: getVariableName(key),
    value: value || "N/A"
  }));
};

export const wawaService = {
  getWAWAMessages: async (params = {}) => {
    try {
      const response = await wawaAPI.getWAWAMessages(params);
      
      // Handle different response structures
      let dataArray = [];
      let paginationData = {};
      
      // Check if response is the API response directly
      if (response && response.status === "success") {
        // Direct API response with data array
        dataArray = Array.isArray(response.data) ? response.data : [];
        paginationData = response.pagination || {};
      } else if (response && response.success) {
        // Wrapped response
        dataArray = Array.isArray(response.data) ? response.data : [];
        paginationData = response.pagination || {};
      } else if (Array.isArray(response)) {
        // Direct array response
        dataArray = response;
      } else if (response && response.data && Array.isArray(response.data)) {
        // Nested data
        dataArray = response.data;
      } else if (response && response.data && response.data.data && Array.isArray(response.data.data)) {
        // Double nested
        dataArray = response.data.data;
        paginationData = response.data.pagination || {};
      } else {
        // Fallback - try to find any array in the response
        for (const key in response) {
          if (Array.isArray(response[key])) {
            dataArray = response[key];
            break;
          }
        }
      }

      const formattedMessages = dataArray
        .map(formatWAWAMessageForUI)
        .filter(Boolean);
        
      const hasServerPagination = Boolean(
        paginationData &&
        typeof paginationData === "object" &&
        Object.keys(paginationData).length > 0
      );
      
      const fallbackPagination = {
        total: dataArray.length,
        current_page: params.page || 1,
        per_page: params.per_page || 20,
        total_pages: Math.max(
          1,
          Math.ceil(dataArray.length / (params.per_page || 20))
        )
      };

      return {
        data: formattedMessages,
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
      console.error("WAWA Service Error:", error);
      throw error;
    }
  },

  exportWAWAMessages: async (params = {}) => {
    try {
      const response = await wawaAPI.exportWAWAMessages(params);
      
      // Handle different response structures for export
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

export default wawaService;