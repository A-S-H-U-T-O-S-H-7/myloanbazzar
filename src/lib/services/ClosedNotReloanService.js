// lib/services/closedNotReloanService.js
import api from "@/utils/axiosInstance";
import { getStatusName } from "@/utils/applicationStatus";

export const closedNotReloanAPI = {
    // Get all closed applications with pagination
    getClosedApplications: async (params = {}) => {
        try {
            const response = await api.get("/crm/application/closed", { 
                params: {
                    per_page: params.per_page || 10,
                    page: params.page || 1,
                    search_by: params.search_by || undefined,
                    search_value: params.search_value || undefined
                }
            });
            return response;
        } catch (error) {
            throw error;
        }
    },

    exportClosedApplications: async (params = {}) => {
        try {
            return await api.get("/crm/application/closed/export", { params });
        } catch (error) {
            throw error;
        }
    },

    sendClosedApplicationEmail: async (userId) =>
        api.get(`/crm/application/closed/email/${encodeURIComponent(userId)}`),

    sendBulkClosedApplicationEmail: async (userIds) =>
        api.post("/crm/application/closed/email/bulk", { user_ids: userIds }),

    sendBulkClosedApplicationRCS: async (userIds) =>
        api.post("/crm/application/closed/rcs/bulk", { user_ids: userIds }),
};

// Format closed application data for UI
export const formatClosedNotReloanForUI = (application) => {
    return {
        id: application.application_id,
        applicationId: application.application_id || 'N/A',
        userId: application.user_id ?? application.userId ?? null,
        crnNo: application.crnno || 'N/A',
        totalLoansCount: application.total_loans_count ?? 'N/A',
        name: application.name || 'N/A',
        approvedDate: application.approved_date || null,
        closedDate: application.closed_date || null,
        currentAddress: application.current_address || 'N/A',
        currentState: application.current_state || 'N/A',
        currentCity: application.current_city || 'N/A',
        phone: application.phone || 'N/A',
        email: application.email || 'N/A',
        approvedAmount: application.approved_amount || 0,
        roi: application.roi || '0',
        tenure: application.tenure || 0,
        loanStatus: application.loan_status || 0,
        createdAt: application.created_at || null,
        
        // Format currency
        formattedApprovedAmount: application.approved_amount 
            ? `₹${parseFloat(application.approved_amount).toLocaleString('en-IN')}`
            : '₹0',
        
        // Format dates
        formattedApprovedDate: application.approved_date 
            ? new Date(application.approved_date).toLocaleDateString('en-GB')
            : 'N/A',
        formattedTransactionDate: application.approved_date
            ? new Date(application.approved_date).toLocaleDateString('en-GB')
            : 'N/A',
        formattedClosedDate: application.closed_date 
            ? new Date(application.closed_date).toLocaleDateString('en-GB')
            : 'N/A',
        formattedCreatedAt: application.created_at 
            ? new Date(application.created_at).toLocaleDateString('en-GB')
            : 'N/A',
        
        // Status
        isClosed: application.loan_status === 13,
        statusLabel: Number(application.loan_status) === 13
            ? 'Closed'
            : getStatusName(application.loan_status)
    };
};
