// lib/services/overdueMessagesService.js
import api from "@/utils/axiosInstance";

export const overdueMessagesAPI = {
    // Get all overdue messages with pagination
    getOverdueMessages: async (params = {}) => {
        try {
            const response = await api.get("/crm/zapim/overdue", { 
                params: {
                    per_page: params.per_page || 20,
                    page: params.page || 1,
                    search: params.search || undefined
                }
            });
            return response;
        } catch (error) {
            throw error;
        }
    }
};

// Format overdue message data for UI
export const formatOverdueMessageForUI = (message) => {
    return {
        id: message.application_id,
        applicationId: message.application_id || 'N/A',
        transactionDate: message.transaction_date || null,
        dueDate: message.duedate || null,
        userName: message.user_name || 'N/A',
        userPhone: message.user_phone || 'N/A',
        approvedAmount: message.approved_amount || 0,
        
        // Format currency
        formattedApprovedAmount: message.approved_amount 
            ? `₹${parseFloat(message.approved_amount).toLocaleString('en-IN')}`
            : '₹0',
        
        // Format dates
        formattedTransactionDate: message.transaction_date 
            ? new Date(message.transaction_date).toLocaleDateString('en-GB')
            : 'N/A',
        formattedDueDate: message.duedate 
            ? new Date(message.duedate).toLocaleDateString('en-GB')
            : 'N/A',
        
        // Calculate overdue days
        overdueDays: message.duedate 
            ? Math.max(0, Math.floor((new Date() - new Date(message.duedate)) / (1000 * 60 * 60 * 24)))
            : 0,
        
        // Check if overdue
        isOverdue: message.duedate 
            ? new Date(message.duedate) < new Date()
            : false,
    };
};