import api from "@/utils/axiosInstance";

const API_ENDPOINTS = {
  GET_DAY_REPORT: "/crm/dashboard/report/day",
  GET_MONTH_REPORT: "/crm/dashboard/report/month", 
  GET_DATE_RANGE_REPORT: "/crm/dashboard/report/date", 
};

export const dashboardAPI = {
  // Get day report (today + last 30 days)
  getDayReport: async () => {
    try {
      const response = await api.get(API_ENDPOINTS.GET_DAY_REPORT);
      return response; 
    } catch (error) {
      console.error("Day Report API Error:", error);
      throw error;
    }
  }, 

  // Get month report (current month + last 12 months)
  getMonthReport: async () => {
    try {
      const response = await api.get(API_ENDPOINTS.GET_MONTH_REPORT);
      return response;
    } catch (error) {
      console.error("Month Report API Error:", error);
      throw error;
    }
  },

  // Get date range report
  getDateRangeReport: async (fromDate, toDate) => {
    try {
      const response = await api.get(API_ENDPOINTS.GET_DATE_RANGE_REPORT, {
        params: { 
          from_date: fromDate, 
          to_date: toDate 
        }
      });
      return response;
    } catch (error) {
      console.error("Date Range Report API Error:", error);
      throw error;
    }
  }
};