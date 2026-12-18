// lib/services/demandNoticeService.js
import api from "@/utils/axiosInstance";

export const demandNoticeAPI = {
    // Get all demand notices with pagination
    getDemandNotices: async (params = {}) => {
        try {
            const response = await api.get("/crm/overdue/demand/notices", { 
                params: {
                    per_page: params.per_page || 20,
                    page: params.page || 1,
                    search_by: params.search_by || undefined,
                    search_value: params.search_value || undefined,
                    from_date: params.from_date || undefined,
                    to_date: params.to_date || undefined
                }
            });
            return response;
        } catch (error) {
            throw error;
        }
    }
};

// Format demand notice data for UI
export const formatDemandNoticeForUI = (notice) => {
    return {
        id: notice.id,
        applicationId: notice.application_id || 'N/A',
        status: notice.status || 'N/A',
        medium: notice.medium || 'N/A',
        demandDate: notice.demand_date || null,
        userName: notice.user_name || 'N/A',
        userEmail: notice.user_email || 'N/A',
        userPhone: notice.user_phone || 'N/A',
        loanNo: notice.loan_no || 'N/A',
        approvedAmount: notice.approved_amount || 0,
        demandAmount: notice.demand_amount || 0,
        roi: notice.roi || '0',              // RAW ROI value from API
        tenure: notice.tenure || 0,
        
        // Format currency
        formattedApprovedAmount: notice.approved_amount 
            ? `₹${parseFloat(notice.approved_amount).toLocaleString('en-IN')}`
            : '₹0',
        formattedDemandAmount: notice.demand_amount 
            ? `₹${parseFloat(notice.demand_amount).toLocaleString('en-IN')}`
            : '₹0',
        
        // Format date and time
        formattedDemandDate: notice.demand_date 
            ? new Date(notice.demand_date).toLocaleDateString('en-GB')
            : 'N/A',
        formattedDemandTime: notice.demand_date 
            ? new Date(notice.demand_date).toLocaleTimeString('en-GB', {
                hour: '2-digit',
                minute: '2-digit'
            })
            : 'N/A',
        
        // Status helpers
        isSuccess: notice.status === 'SUCCESS',
        isFailed: notice.status === 'FAILED',
        isPending: notice.status === 'PENDING',
        
        // Medium helpers
        isAuto: notice.medium === 'AUTO',
        isManual: notice.medium === 'MANUAL',
    };
};