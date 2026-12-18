// lib/services/overdueService.js
import api from "@/utils/axiosInstance";

export const overdueAPI = {
    // Get overdue applicants with filters
    getOverdueApplicants: async (params = {}) => {
        try {
            const response = await api.get("/crm/overdue/applicant/60", { 
                params: {
                    per_page: params.per_page || 10,
                    page: params.page || 1,
                    search_by: params.search_by || undefined,
                    search_value: params.search_value || undefined,
                    from_date: params.from_date || undefined,
                    to_date: params.to_date || undefined
                }
            });
            console.log('API Response:', response); // Debug log
            return response;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    // Export overdue applicants
    exportOverdueApplicants: async (params = {}) => {
        try {
            const response = await api.get("/crm/overdue/applicant/export/60", { params });
            return response;
        } catch (error) {
            throw error;
        }
    }
};

// Format overdue applicant data for UI
export const formatOverdueForUI = (applicant) => {
    return {
        id: applicant.application_id,
        loanNo: applicant.loan_no || 'N/A',
        transactionDate: applicant.transaction_date || 'N/A',
        dueDate: applicant.duedate || 'N/A',
        userId: applicant.user_id,
        fullName: applicant.fullname || 'N/A',
        phone: applicant.phone || 'N/A',
        email: applicant.email || 'N/A',
        disbursementId: applicant.disbursement_id,
        ledgerBalance: applicant.ledger_balance || 0,
        approvedAmount: applicant.approved_amount || 0,
        principalAmount: applicant.principal_amount || 0,
        roi: applicant.roi || 0,
        legalStatus: applicant.status || (applicant.ovedays > 0 ? 'Overdue' : 'Adjustment'),
        tenure: applicant.tenure || 0,
        dwCollection: applicant.dw_collection || 0,
        gracePeriod: applicant.grace_period || 0,
        processPercent: applicant.process_percent || 0,
        processFee: applicant.process_fee || 0,
        gst: applicant.gst || 0,
        totalCollection: applicant.total_collection || 0,
        lastCollectionDate: applicant.last_collection_date,
        overdueDays: applicant.ovedays || 0,
        noDueCollDays: applicant.no_due_coll_days || 0,
        overdueDetails: applicant.overdue_details || null,
        
        // Format currency
        formattedLedgerBalance: applicant.ledger_balance 
            ? `₹${parseFloat(applicant.ledger_balance).toLocaleString('en-IN')}`
            : '₹0',
        formattedApprovedAmount: applicant.approved_amount 
            ? `₹${parseFloat(applicant.approved_amount).toLocaleString('en-IN')}`
            : '₹0',
        formattedTotalDue: applicant.overdue_details?.overdue?.total_due
            ? `₹${parseFloat(applicant.overdue_details.overdue.total_due).toLocaleString('en-IN')}`
            : '₹0',
        
        // Format dates
        formattedDueDate: applicant.duedate 
            ? new Date(applicant.duedate).toLocaleDateString('en-GB')
            : 'N/A',
        formattedTransactionDate: applicant.transaction_date
            ? new Date(applicant.transaction_date).toLocaleDateString('en-GB')
            : 'N/A',
        
        // Overdue status
        isOverdue: applicant.ovedays > 0,
        overdueStatus: applicant.ovedays > 0 ? 'Overdue' : 'Upcoming',
        overdueBadgeColor: applicant.ovedays > 0 ? 'red' : 'yellow',
    };
};
