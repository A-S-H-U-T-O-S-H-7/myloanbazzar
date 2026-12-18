// lib/services/callService.js
import api from "@/utils/axiosInstance";

export const callAPI = {
    // Get all call records with filters
    getCalls: async (params = {}) => {
        try {
            const response = await api.get("/crm/call/manage", { params });
            return response;
        } catch (error) {
            throw error;
        }
    }
};

// Format call data for UI
export const formatCallForUI = (call) => {
    return {
        id: call.id,
        crnNo: call.crnno || 'N/A',
        name: call.name || 'N/A',
        loanNo: call.loan_no || 'N/A',
        remark: call.remark || 'N/A',
        nextCall: call.nextcall || null,
        createdAt: call.created_at || null,
        phone: call.phone || call.phone_no || null,  
        phoneNo: call.phone || call.phone_no || null,
        adminName: call.admin_name || 'N/A',
        
        // Format date for display
        formattedDate: call.created_at ? new Date(call.created_at).toLocaleDateString('en-GB') : 'N/A',
        formattedNextCall: call.nextcall ? new Date(call.nextcall).toLocaleDateString('en-GB') : 'N/A',
        
        // Check if next call is overdue
        isOverdue: call.nextcall ? new Date(call.nextcall) < new Date() : false,
    };
};