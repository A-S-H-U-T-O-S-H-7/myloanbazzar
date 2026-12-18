// app/crm/completed-application/page.jsx
"use client";
import toast from "react-hot-toast";
import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft, Download, RefreshCw, Filter } from "lucide-react";
import { useRouter } from "next/navigation";
import AdvancedSearchBar from "../AdvanceSearchBar";
import DateFilter from "../DateFilter";
import { exportToExcel } from "@/components/utils/exportutil";
import CompletedTable from "./CompletedTable";
import AALinkModal from "./AALinkModal";
import StatusUpdateModal from "../application-modals/StatusUpdateModal";
import BulkAssignButton from "../action-buttons/BulkAssignButton";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { 
  completedApplicationAPI, 
  formatCompletedApplicationForUI,
  statusService, 
  fileService 
} from "@/lib/services/CompletedApplicationServices";
import { assignAgentAPI, getUnassignedApplications } from "@/lib/services/assignAgentService";
import { manageCibilAPI } from "@/lib/services/ManageCibilServices";
import Swal from 'sweetalert2';

const CompletedApplication = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [loadingFileName, setLoadingFileName] = useState('');
  const [aaLinkLoadingIds, setAALinkLoadingIds] = useState(() => new Set());
  const aaLinkLoadingIdsRef = useRef(new Set());
  const [cibilLoadingIds, setCibilLoadingIds] = useState(() => new Set());
  const cibilLoadingIdsRef = useRef(new Set());
  const [aaLinkDetails, setAALinkDetails] = useState(null);

  // Selected IDs for bulk assign
  const [selectedIds, setSelectedIds] = useState([]);

  // Agent filter
  const [agents, setAgents] = useState([]);
  const [filterAgentId, setFilterAgentId] = useState("");
  const [salarySortOrder, setSalarySortOrder] = useState("");
  const [enquiryType, setEnquiryType] = useState("all");
  const unassignedCache = useRef(null);
  const fetchSequence = useRef(0);

  // Status Modal States
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);

  // Search States
  const [searchField, setSearchField] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  
  // Data states
  const [applications, setApplications] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);

  const handlePageSizeChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1); 
  };

  // Status options for completed applications
  const statusOptions = [
    { value: "Processing", label: "Processing" },
    { value: "Follow Up", label: "Follow Up" },
    { value: "Rejected", label: "Rejected" }
  ];

  // Search Options
  const SearchOptions = [
    { value: 'crnno', label: 'CRN No' },
    { value: 'name', label: 'Name' },
    { value: 'phone', label: 'Phone Number' },
    { value: 'email', label: 'Email' },
    { value: 'city', label: 'City' },
    { value: 'state', label: 'State' },
  ];

  // Fetch agents for filter
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const response = await assignAgentAPI.getAgents();
        if (response?.success) {
          setAgents(response.data || []);
        }
      } catch (error) {
        console.error('Error fetching agents:', error);
      }
    };
    fetchAgents();
  }, []);

  // Build API parameters
  const buildApiParams = () => {
    const params = {
        per_page: itemsPerPage,
        page: currentPage,
        enquiry_type: enquiryType,
    };

    if (searchField && searchTerm.trim()) {
        params.search_by = searchField;
        params.search_value = searchTerm.trim();
    }

    if (dateRange.start) {
        params.from_date = dateRange.start;
    }
    if (dateRange.end) {
        params.to_date = dateRange.end;
    }

    if (filterAgentId && filterAgentId !== "unassigned") {
        params.agent_id = parseInt(filterAgentId, 10);
    }

    if (salarySortOrder) {
        params.sort_by = "net_monthly_salary";
        params.order = salarySortOrder;
    }

    return params;
};

  // Fetch applications
  const fetchApplications = async (forceRefresh = true) => {
    const sequence = ++fetchSequence.current;
    try {
      setLoading(true);
      setError(null);
      
      const params = buildApiParams();
      if (filterAgentId === "unassigned") {
        const { page, per_page, ...filters } = params;
        const cacheKey = JSON.stringify(filters);
        let unassigned = unassignedCache.current?.key === cacheKey && !forceRefresh
          ? unassignedCache.current.data
          : null;

        if (!unassigned) {
          unassigned = await getUnassignedApplications(
            completedApplicationAPI.getCompletedApplications,
            filters,
            () => sequence === fetchSequence.current
          );
          if (sequence !== fetchSequence.current) return;
          unassignedCache.current = { key: cacheKey, data: unassigned };
        }

        const start = (currentPage - 1) * itemsPerPage;
        setApplications(
          unassigned.slice(start, start + itemsPerPage).map(formatCompletedApplicationForUI)
        );
        setTotalCount(unassigned.length);
        setTotalPages(Math.ceil(unassigned.length / itemsPerPage));
        if (unassigned.length === 0) setError("No unassigned applications found");
        return;
      }

      const response = await completedApplicationAPI.getCompletedApplications(params);
      if (sequence !== fetchSequence.current) return;
      
      const actualResponse = response?.success ? response : { success: true, data: response, pagination: {} };
      
      if (actualResponse && actualResponse.success) {
        const applicationsData = actualResponse.data || [];
        const formattedApplications = applicationsData.map(formatCompletedApplicationForUI);
        setApplications(formattedApplications);
        setTotalCount(actualResponse.pagination?.total || applicationsData.length);
        setTotalPages(actualResponse.pagination?.total_pages || 1);
        
        if (applicationsData.length === 0) {
          setError("No applications found with current filters");
        }
      } else {
        setApplications([]);
        setTotalCount(0);
        setError("No applications found");
      }
    } catch (err) {
      if (sequence !== fetchSequence.current) return;
      console.error('Fetch error:', err);
      setApplications([]);
      setTotalCount(0);
      setError("Failed to fetch applications. Please try again.");
    } finally {
      if (sequence === fetchSequence.current) setLoading(false);
    }
  };

  // Load data when filters or page changes
  useEffect(() => {
    fetchApplications(false);
  }, [currentPage, itemsPerPage, filterAgentId, salarySortOrder, enquiryType, searchField, searchTerm, dateRange]);

  // Handle Status Update
  const handleStatusUpdate = async (applicationId, status, remark = "") => {
    try {
      await statusService.updateStatus(applicationId, status, remark);
      fetchApplications();
      return true;
    } catch (error) {
      throw error;
    }
  };

  // Open Status Modal
  const handleOpenStatusModal = (application) => {
    setSelectedApplication(application);
    setShowStatusModal(true);
  };

  // Close Status Modal
  const handleCloseStatusModal = () => {
    setShowStatusModal(false);
    setSelectedApplication(null);
  };

  // Handle Advanced Search
  const handleAdvancedSearch = ({ field, term }) => {
    if (!field || !term.trim()) {
      setSearchField("");
      setSearchTerm("");
      setCurrentPage(1);
      return;
    }
    setSearchField(field);
    setSearchTerm(term.trim());
    setCurrentPage(1);
  };

  // Handle Date Filter
  const handleDateFilter = (filters) => {
    setDateRange(filters.dateRange || { start: "", end: "" });
    setCurrentPage(1);
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSearchField("");
    setSearchTerm("");
    setDateRange({ start: "", end: "" });
    setFilterAgentId("");
    setSalarySortOrder("");
    setEnquiryType("all");
    setCurrentPage(1);
  };

  // Handle Select All
  const handleSelectAll = (checked) => {
    if (checked) {
      const allIds = applications.map(app => app.id);
      setSelectedIds(allIds);
    } else {
      setSelectedIds([]);
    }
  };

  // Handle Select One
  const handleSelectOne = (id, checked) => {
    if (checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
    }
  };

  // Get selected applications
  const getSelectedApplications = () => {
    return applications.filter(app => selectedIds.includes(app.id));
  };

  // Export to Excel
  const handleExportToExcel = async () => {
    const result = await Swal.fire({
      title: 'Export Applications?',
      text: 'This will export all completed applications with current filters.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Export!',
      cancelButtonText: 'Cancel',
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });

    if (!result.isConfirmed) return;

    try {
      setExporting(true);
      
      const exportParams = { ...buildApiParams() };
      delete exportParams.per_page;
      delete exportParams.page;
      
      const response = await completedApplicationAPI.exportCompletedApplications(exportParams);
      
      if (response.success) {
        const exportedApplications = filterAgentId === "unassigned"
          ? response.data.filter((app) => app.agent_name === null)
          : response.data;
        const headers = [
          'Sr. No.', 'Account ID', 'CRN No.', 'Name', 'Phone', 'Email', 
          'Gender', 'DOB', 'City', 'State', 'Pincode', 
          'Applied Amount', 'Net Salary', 'Approved Amount', 'ROI (%)', 'Tenure (Days)',
          'Loan Status', 'Approval Note', 'Enquiry Type', 'Account Activation',
          'Assigned Agent'
        ];

        const dataRows = exportedApplications.map((app, index) => [
          index + 1,
          app.accountId,
          app.crnno,
          app.name,
          app.phone,
          app.email || 'N/A',
          app.gender,
          app.dob,
          app.city,
          app.state,
          app.pincode,
          app.applied_amount,
          app.net_monthly_salary ?? 'N/A',
          app.approved_amount,
          `${(parseFloat(app.roi) * 100).toFixed(2)}%`,
          app.tenure,
          "Completed",
          app.approval_note,
          app.enquiry_type || 'N/A',
          app.accountActivation ? 'Active' : 'Inactive',
          app.agent_name || 'Unassigned'
        ]);

        const exportData = [headers, ...dataRows];
        exportToExcel(exportData, `completed_applications_${new Date().toISOString().split('T')[0]}`);
        
        toast.success('Applications exported successfully!');
      } else {
        throw new Error("Failed to export data");
      }
    } catch (err) {
      await Swal.fire({
        title: 'Export Failed!',
        text: 'Failed to export data. Please try again.',
        icon: 'error',
        confirmButtonColor: '#ef4444',
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } finally {
      setExporting(false);
    }
  };

  // Handle file view
  const handleFileView = async (fileName, documentCategory) => {
    if (!fileName) {
      alert('No file available');
      return;
    }
    
    setFileLoading(true);
    setLoadingFileName(fileName);
    
    try {
      const url = await fileService.viewFile(fileName, documentCategory);
      
      const newWindow = window.open(url, '_blank');
      if (!newWindow) {
        alert('Popup blocked! Please allow popups for this site.');
      }
    } catch (error) {
      alert(`Failed to load file: ${fileName}. Please check if file exists.`);
    } finally {
      setFileLoading(false);
      setLoadingFileName('');
    }
  };

  // Handle blacklist
  const handleBlacklist = async (userId) => {
    try {
      const result = await Swal.fire({
        title: 'Blacklist Application?',
        text: 'This action cannot be undone.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, Blacklist!',
        cancelButtonText: 'Cancel',
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });

      if (!result.isConfirmed) return;

      await statusService.blacklist(userId);
      
      await Swal.fire({
        title: 'Application Blacklisted!',
        text: 'Application has been blacklisted successfully.',
        icon: 'success',
        confirmButtonColor: '#ef4444',
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });

      fetchApplications();
    } catch (error) {
      console.error("Blacklist error:", error);
      await Swal.fire({
        title: 'Blacklist Failed!',
        text: error.response?.data?.message || 'Failed to blacklist application. Please try again.',
        icon: 'error',
        confirmButtonColor: '#ef4444',
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    }
  };

  // Handle account activation
  const handleActivateAccount = async (applicationId) => {
    try {
      const result = await Swal.fire({
        title: 'Send Activation Email?',
        text: 'This will send office activation email to the customer.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, Send Email!',
        cancelButtonText: 'Cancel',
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });

      if (!result.isConfirmed) return;

      const response = await statusService.sendActivationEmail(applicationId);
      
      if (response && response.success) {
        toast.success(response.message || 'Office activation email sent successfully!', {
          duration: 3000,
          position: 'top-right',
          style: {
            background: isDark ? '#1f2937' : '#ffffff',
            color: isDark ? '#f9fafb' : '#111827',
            border: isDark ? '1px solid #374151' : '1px solid #d1d5db',
          },
        });
      } else {
        throw new Error(response?.message || 'Failed to send email');
      }
    } catch (error) {
      console.error("Email sending error:", error);
      await Swal.fire({
        title: 'Failed to Send Email!',
        text: error.response?.data?.message || error.message || 'Failed to send activation email. Please try again.',
        icon: 'error',
        confirmButtonColor: '#ef4444',
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    }
  };

  const handleCreateAALink = async (application) => {
    if (!application?.id || aaLinkLoadingIdsRef.current.has(application.id)) return;
    aaLinkLoadingIdsRef.current.add(application.id);
    setAALinkLoadingIds(new Set(aaLinkLoadingIdsRef.current));
    try {
      const response = await completedApplicationAPI.createAALink(application.id);
      const url = response?.onboard_url || response?.onboarding_url;
      if (response?.success === false || !url) {
        throw new Error(response?.message || 'The API did not return an AA onboarding link.');
      }
      setAALinkDetails({ url, name: application.name, phone: application.phoneNo, applicationId: application.id });
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to create the AA link.');
    } finally {
      aaLinkLoadingIdsRef.current.delete(application.id);
      setAALinkLoadingIds(new Set(aaLinkLoadingIdsRef.current));
    }
  };

  const handleGenerateCibil = async (applicationId) => {
    if (!applicationId || cibilLoadingIdsRef.current.has(applicationId)) return;

    cibilLoadingIdsRef.current.add(applicationId);
    setCibilLoadingIds(new Set(cibilLoadingIdsRef.current));
    try {
      const response = await manageCibilAPI.generateReport(applicationId);
      if (response?.success !== true) {
        throw new Error(response?.message || 'Failed to generate the CIBIL report.');
      }
      toast.success(response.message || 'CIBIL report generated successfully.');
      await fetchApplications();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to generate the CIBIL report.');
    } finally {
      cibilLoadingIdsRef.current.delete(applicationId);
      setCibilLoadingIds(new Set(cibilLoadingIdsRef.current));
    }
  };

  if (loading && applications.length === 0) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDark ? "bg-gray-900" : "bg-emerald-50/30"
      }`}>
        <div className="text-center">
          <RefreshCw className={`w-8 h-8 animate-spin mx-auto mb-4 ${
            isDark ? "text-emerald-400" : "text-emerald-600"
          }`} />
          <p className={`text-lg font-medium ${
            isDark ? "text-gray-300" : "text-gray-700"
          }`}>
            Loading applications...
          </p>
        </div>
      </div>
    );
  }

  // Get selected applications for bulk assign
  const selectedApplications = applications.filter(app => selectedIds.includes(app.id));

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark ? "bg-gray-900" : "bg-neutral-300"
    }`}>
      <div className="pb-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2 sm:gap-3">
              <button 
                onClick={() => router.back()}
                aria-label="Go back"
                className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 flex-shrink-0 ${
                  isDark
                    ? "hover:bg-gray-800 bg-gray-800/50 border border-emerald-600/30"
                    : "hover:bg-emerald-50 bg-emerald-50/50 border border-emerald-200"
                }`}
              >
                <ArrowLeft className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                  isDark ? "text-emerald-400" : "text-emerald-600"
                }`} />
              </button>
              <h1 className={`text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r truncate ${
                isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
              } bg-clip-text text-transparent`}>
                Completed Applications ({totalCount})
              </h1>
            </div>
            
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              {/* Bulk Assign Button */}
              {selectedIds.length > 0 && (
                <BulkAssignButton
                  selectedApplications={selectedApplications}
                  isDark={isDark}
                  onAssignSuccess={() => {
                    setSelectedIds([]);
                    fetchApplications();
                  }}
                  variant="default"
                  size="medium"
                />
              )}

              <button
                onClick={() => fetchApplications()}
                disabled={loading}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                  isDark
                    ? "bg-gray-700 hover:bg-gray-600 text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <RefreshCw className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="text-xs sm:text-sm">Refresh</span>
              </button>
              
              <button
                onClick={handleExportToExcel}
                disabled={exporting || applications.length === 0}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                  isDark
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-green-500 hover:bg-green-600 text-white"
                } ${exporting || applications.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Download className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${exporting ? 'animate-spin' : ''}`} />
                <span className="text-xs sm:text-sm">
                  {exporting ? 'Exporting...' : 'Export'}
                </span>
              </button>
            </div>
          </div>

          {/* Application Filters */}
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter className={`w-4 h-4 ${isDark ? "text-gray-400" : "text-gray-500"}`} />
              <span className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                Filter by Agent:
              </span>
            </div>
            <select
              value={filterAgentId}
              onChange={(e) => {
                setFilterAgentId(e.target.value);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm ${
                isDark
                  ? "bg-gray-700 border-gray-600 text-white"
                  : "bg-white border-gray-300 text-gray-900"
              }`}
            >
              <option value="">All Agents</option>
              <option value="unassigned">Unassigned</option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
            
            {filterAgentId && (
              <button
                onClick={() => {
                  setFilterAgentId("");
                  setCurrentPage(1);
                }}
                className={`text-xs px-2 py-1 rounded transition-colors ${
                  isDark
                    ? "hover:bg-gray-700 text-gray-400"
                    : "hover:bg-gray-200 text-gray-600"
                }`}
              >
                Clear
              </button>
            )}
            <label htmlFor="completed-enquiry-type" className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
              Enquiry Type:
            </label>
            <select
              id="completed-enquiry-type"
              value={enquiryType}
              onChange={(e) => {
                setEnquiryType(e.target.value);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm ${
                isDark
                  ? "bg-gray-700 border-gray-600 text-white"
                  : "bg-white border-gray-300 text-gray-900"
              }`}
            >
              <option value="all">All</option>
              <option value="new">New</option>
              <option value="existing">Existing</option>
            </select>
            <label htmlFor="completed-salary-sort-order" className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
              Sort by Net Salary:
            </label>
            <select
              id="completed-salary-sort-order"
              value={salarySortOrder}
              onChange={(e) => {
                setSalarySortOrder(e.target.value);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm ${
                isDark ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-900"
              }`}
            >
              <option value="">Default order</option>
              <option value="desc">High to low</option>
              <option value="asc">Low to high</option>
            </select>
          </div>

          <div className="mb-6 grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
            <div className="min-w-0">
              <DateFilter
                isDark={isDark}
                onFilterChange={handleDateFilter}
                dateField="completed_date"
                showSourceFilter={false}
                noBottomMargin
                buttonLabels={{ apply: "Apply", clear: "Clear" }}
              />
            </div>
            <div className="min-w-0">
              <AdvancedSearchBar
                searchOptions={SearchOptions}
                onSearch={handleAdvancedSearch}
                isDark={isDark}
                compact
                placeholder="Search completed applications..."
                buttonText="Search"
              />
            </div>
          </div>

          {/* Filter Summary */}
          {(searchTerm || dateRange.start || dateRange.end || filterAgentId || enquiryType !== "all" || salarySortOrder) && (
            <div className={`mb-4 p-4 rounded-lg border ${
              isDark ? "bg-gray-800/50 border-emerald-600/30" : "bg-emerald-50/50 border-emerald-200"
            }`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  <span className={`text-sm font-medium ${
                    isDark ? "text-emerald-400" : "text-emerald-600"
                  }`}>
                    Active Filters:
                  </span>
                  {filterAgentId && filterAgentId !== "unassigned" && (
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"
                    }`}>
                      Agent: {agents.find(a => String(a.id) === String(filterAgentId))?.name || filterAgentId}
                    </span>
                  )}
                  {filterAgentId === "unassigned" && (
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"
                    }`}>
                      Agent: Unassigned
                    </span>
                  )}
                  {enquiryType !== "all" && (
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"
                    }`}>
                      Enquiry Type: {enquiryType === "new" ? "New" : "Existing"}
                    </span>
                  )}
                  {salarySortOrder && (
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"
                    }`}>
                      Net Salary: {salarySortOrder === "desc" ? "High to low" : "Low to high"}
                    </span>
                  )}
                  {searchTerm && (
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"
                    }`}>
                      {SearchOptions.find(opt => opt.value === searchField)?.label}: {searchTerm}
                    </span>
                  )}
                  {dateRange.start && (
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"
                    }`}>
                      From: {new Date(dateRange.start).toLocaleDateString('en-GB')}
                    </span>
                  )}
                  {dateRange.end && (
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"
                    }`}>
                      To: {new Date(dateRange.end).toLocaleDateString('en-GB')}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium ${
                    isDark ? "text-gray-400" : "text-gray-600"
                  }`}>
                    Showing {applications.length} of {totalCount}
                  </span>
                  <button
                    onClick={clearAllFilters}
                    className={`text-sm px-4 py-2 rounded-lg transition-colors duration-200 ${
                      isDark 
                        ? "bg-gray-700 hover:bg-gray-600 text-gray-300" 
                        : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                    }`}
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Table */}
        <CompletedTable
          paginatedApplications={applications.map((app, index) => ({
            ...app,
            srNo: (currentPage - 1) * itemsPerPage + index + 1
          }))}
          totalItems={totalCount}
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          onPageSizeChange={handlePageSizeChange} 
          pageSizeOptions={pageSizeOptions} 
          isDark={isDark}
          onPageChange={setCurrentPage}
          loading={loading}
          onFileView={handleFileView}
          fileLoading={fileLoading} 
          loadingFileName={loadingFileName}
          onStatusUpdate={handleStatusUpdate}
          onBlacklist={handleBlacklist}
          onActivateAccount={handleActivateAccount}
          onCreateAALink={handleCreateAALink}
          aaLinkLoadingIds={aaLinkLoadingIds}
          onGenerateCibil={handleGenerateCibil}
          cibilLoadingIds={cibilLoadingIds}
          onOpenStatusModal={handleOpenStatusModal}
          selectedIds={selectedIds}
          onSelectAll={handleSelectAll}
          onSelectOne={handleSelectOne}
        />
      </div>

      {/* Status Update Modal */}
      <StatusUpdateModal
        isOpen={showStatusModal}
        onClose={handleCloseStatusModal}
        application={selectedApplication}
        statusOptions={statusOptions}
        onStatusUpdate={handleStatusUpdate}
        isDark={isDark}
      />
      <AALinkModal details={aaLinkDetails} isDark={isDark} onClose={() => setAALinkDetails(null)} />
    </div>
  );
};

export default CompletedApplication;
