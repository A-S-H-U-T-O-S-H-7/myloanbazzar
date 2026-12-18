// lib/services/voiceCampaignCustomerService.js
import api from "@/utils/axiosInstance";

export const voiceCampaignCustomerAPI = {
    // Get all customers with pagination
    getCustomers: async (params = {}) => {
        try {
            const response = await api.get("/crm/zapim/voice/manage/customers", { 
                params: {
                    ...params,
                    per_page: params.per_page || 10,
                    page: params.page || 1
                }
            });
            return response;
        } catch (error) {
            throw error;
        }
    },

    // Get single customer by ID
    getCustomer: async (customerId) => {
        try {
            const response = await api.get(`/crm/zapim/voice/customer/${customerId}`);
            return response;
        } catch (error) {
            throw error;
        }
    },

    // Create new customer
    createCustomer: async (data) => {
        try {
            const response = await api.post("/crm/zapim/voice/add/customer", data);
            return response;
        } catch (error) {
            throw error;
        }
    },

    // Update customer
    updateCustomer: async (customerId, data) => {
        try {
            const response = await api.put(`/crm/zapim/voice/customer/${customerId}`, data);
            return response;
        } catch (error) {
            throw error;
        }
    }
};

// Format customer data for UI
export const formatCustomerForUI = (customer) => {
    return {
        id: customer.id,
        campaignId: customer.campaign_id,
        loanId: customer.loan_id || 'N/A',
        firstName: customer.first_name || 'N/A',
        lastName: customer.last_name || 'N/A',
        fullName: `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || 'N/A',
        language: customer.language || 'N/A',
        phoneNumber: customer.phone_number || 'N/A',
        loanAmount: customer.loan_amount || 0,
        emiAmount: customer.emi_amount || 0,
        loanPeriod: customer.loan_period || 0,
        currentEmi: customer.current_emi || 0,
        emiDueDate: customer.emi_due_date || null,
        paymentStatus: customer.payment_status || 'pending',
        loanIdLastFour: customer.loan_id_last_four || 'N/A',
        totalAmountOverdue: customer.total_amount_overdue || 0,
        createdAt: customer.created_at || null,
        updatedAt: customer.updated_at || null,
        campaign: customer.campaign || null,
        campaignName: customer.campaign?.name || 'N/A',
        campaignType: customer.campaign?.collection_type || 'N/A',
        
        // Format dates
        formattedCreatedAt: customer.created_at 
            ? new Date(customer.created_at).toLocaleDateString('en-GB') 
            : 'N/A',
        formattedEmiDueDate: customer.emi_due_date 
            ? new Date(customer.emi_due_date).toLocaleDateString('en-GB') 
            : 'N/A',
        formattedLoanAmount: customer.loan_amount 
            ? `₹${Number(customer.loan_amount).toLocaleString('en-IN')}` 
            : '₹0',
        formattedEmiAmount: customer.emi_amount 
            ? `₹${Number(customer.emi_amount).toLocaleString('en-IN')}` 
            : '₹0',
        formattedTotalOverdue: customer.total_amount_overdue 
            ? `₹${Number(customer.total_amount_overdue).toLocaleString('en-IN')}` 
            : '₹0',
    };
};
