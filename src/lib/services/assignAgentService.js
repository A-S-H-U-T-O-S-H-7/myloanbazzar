// lib/services/assignAgentService.js
import api from "@/utils/axiosInstance";

export const assignAgentAPI = {
  // Get list of all agents
  getAgents: async () => {
    try {
      const response = await api.get("/crm/application/agents");
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Assign agent to application
  assignAgent: async (data) => {
    try {
      // Support both single and bulk assignment
      const payload = {
        agent_id: data.agent_id,
        application_id: Array.isArray(data.application_id) 
          ? data.application_id 
          : [data.application_id]
      };
      const response = await api.post("/crm/application/assign/agent", payload);
      return response;
    } catch (error) {
      throw error;
    }
  },


  // Get agent reports with application details
  getAgentReports: async (params = {}) => {
    try {
      const response = await api.get("/crm/application/agents/reports", { 
        params: {
          per_page: params.per_page || 10,
          page: params.page || 1,
          search: params.search || undefined,
          agent_id: params.agent_id || undefined,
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

// The application endpoints ignore a null agent_id. Collect the matching
// result pages so both application views can filter on the returned agent_name.
export async function getUnassignedApplications(fetchPage, filters, isCurrent = () => true) {
  const pageSize = 100;
  const unassigned = [];
  let page = 1;
  let previousPageIds = null;

  while (true) {
    if (!isCurrent()) return [];

    const response = await fetchPage({
      ...filters,
      page,
      per_page: pageSize,
    });
    const data = Array.isArray(response?.data) ? response.data : response;

    if (response?.success === false || !Array.isArray(data)) {
      throw new Error(response?.message || 'Failed to fetch applications.');
    }
    if (!isCurrent()) return [];
    if (data.length === 0) break;

    const pageIds = data.map((application) => application.application_id ?? application.id).join(',');
    if (page > 1 && pageIds === previousPageIds) {
      throw new Error('Application pagination did not advance.');
    }
    previousPageIds = pageIds;

    unassigned.push(...data.filter((application) => application.agent_name === null));

    const pagination = response?.pagination;
    const lastPage = Number(
      pagination?.total_pages ||
      pagination?.last_page ||
      (pagination?.total && Math.ceil(pagination.total / (pagination.per_page || pageSize)))
    );

    if (lastPage && page >= lastPage) break;
    page += 1;
  }

  return unassigned;
}

// Format agent report data for UI
export const formatAgentReportForUI = (report) => {
  const getStatusLabel = (status) => {
    const statusMap = {
      1: 'Pending',
      2: 'Processing',
      3: 'Follow Up',
      4: 'Completed',
      5: 'Rejected',
      6: 'Sanctioned',
      7: 'Verification',
      8: 'Disburse Approval'
    };
    return statusMap[status] || 'Unknown';
  };

  return {
    crnNo: report.crnno || 'N/A',
    name: report.name || 'N/A',
    gender: report.gender || 'N/A',
    phone: report.phone || 'N/A',
    email: report.email || 'N/A',
    appliedAmount: report.applied_amount || 0,
    roi: report.roi || 0,
    tenure: report.tenure || 0,
    loanStatus: report.loan_status || 0,
    statusLabel: getStatusLabel(report.loan_status),
    approvalNote: report.approval_note || 'N/A',
    statusDate: report.status_date || 'N/A',
    statusTime: report.status_time || 'N/A',
    agentId: report.agent_id || 'N/A',
    agentName: report.agent_name || 'N/A',
    assignedById: report.assigned_by_id || 'N/A',
    assignedByName: report.assigned_by_name || 'N/A',
    assignedDate: report.assigned_date || 'N/A',
    
    // Format currency
    formattedAmount: report.applied_amount 
      ? `₹${parseFloat(report.applied_amount).toLocaleString('en-IN')}`
      : '₹0',
    
    // Status badge color
    statusColor: {
      1: 'yellow',
      2: 'blue',
      3: 'orange',
      4: 'green',
      5: 'red',
      6: 'purple',
      7: 'indigo',
      8: 'pink'
    }[report.loan_status] || 'gray'
  };
};
