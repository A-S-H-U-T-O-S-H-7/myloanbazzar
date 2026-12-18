import api from "@/utils/axiosInstance";

const API_ENDPOINTS = {
  GET_ALL: "/crm/notification/manage",
  CREATE: "/crm/notification/add",
  DELETE: (userId, notificationId) => `/crm/notification/delete/${userId}/${notificationId}`,
  GET_EMAILS: "/crm/notification/emails"
};

export const notificationAPI = {
  /**
   * Get all notifications with pagination
   * @param {Object} params - { per_page, page }
   * @returns {Object} - { success, message, notifications, pagination }
   */
  getNotifications: async (params = {}) => {
    try {
      const response = await api.get(API_ENDPOINTS.GET_ALL, { params });
      return response;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  },

  /**
   * Get list of users with their emails for notification targeting
   * @returns {Object} - { success, data: [{ id, name, email, crnno }] }
   */
  getEmailList: async () => {
    try {
      const response = await api.get(API_ENDPOINTS.GET_EMAILS);
      return response;
    } catch (error) {
      console.error('Error fetching email list:', error);
      throw error;
    }
  },

  /**
   * Get all user IDs for sending notifications to all users
   * @returns {Array} - Array of user IDs
   */
  getAllUserIds: async () => {
    try {
      const response = await api.get(API_ENDPOINTS.GET_EMAILS);
      if (response?.success && response.data) {
        return response.data.map(user => user.id);
      }
      return [];
    } catch (error) {
      console.error('Error fetching user IDs:', error);
      return [];
    }
  },

  /**
   * Send notification(s) to users
   * @param {Object} data - { users: "All"|"Custom", user_ids?: [], subject, message }
   * @returns {Object} - { success, message, count }
   */
  sendNotification: async (data) => {
    try {
      const response = await api.post(API_ENDPOINTS.CREATE, data);
      return response;
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  },
  
  
  deleteNotification: async (userId, notificationId) => {
    try {
      const response = await api.get(API_ENDPOINTS.DELETE(userId, notificationId));
      return response;
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }
};

export default notificationAPI;