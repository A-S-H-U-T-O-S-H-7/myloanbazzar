"use client";
import toast from "react-hot-toast"; 
import React, { useState, useEffect } from "react";
import { ArrowLeft, Download, Mail, MessageSquare, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import AdvancedSearchBar from "../AdvanceSearchBar";
import DateFilter from "../DateFilter";
import { exportToExcel } from "@/components/utils/exportutil";
import PendingTable from "./PendingTable";
import AALinkModal from "../completed-appliaction/AALinkModal";
import { completedApplicationAPI } from "@/lib/services/CompletedApplicationServices";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { 
  pendingApplicationAPI,  
  formatApplicationForUI,
} from "@/lib/services/PendingApplicationServices";
import Swal from 'sweetalert2';
import fileService from "@/lib/services/fileService";

const PendingApplication = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [bulkMailing, setBulkMailing] = useState(false);
  const [bulkRcsSending, setBulkRcsSending] = useState(false);
  const [error, setError] = useState(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [loadingFileName, setLoadingFileName] = useState('');
  const [aaLinkLoadingId, setAALinkLoadingId] = useState(null);
  const [aaLinkDetails, setAALinkDetails] = useState(null);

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
  // Search Options
  const SearchOptions = [
    { value: 'crnno', label: 'CRN No' },
    { value: 'name', label: 'Name' },
    { value: 'phone', label: 'Phone Number' },
    { value: 'email', label: 'Email' },
    { value: 'city', label: 'City' },
    { value: 'state', label: 'State' },
  ];

  // Build API parameters
  const buildApiParams = () => {
    const params = {
      per_page: itemsPerPage,
      page: currentPage,
    };

    // Add search parameters
    if (searchField && searchTerm.trim()) {
      params.search_by = searchField;
      params.search_value = searchTerm.trim();
    }

    // Add date filters
    if (dateRange.start) {
      params.from_date = dateRange.start;
    }
    if (dateRange.end) {
      params.to_date = dateRange.end;
    }

    return params;
  };

  // Fetch applications
  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = buildApiParams();
      const response = await pendingApplicationAPI.getPendingApplications(params);
      
      
      const actualResponse = response?.success ? response : { success: true, data: response, pagination: {} };
      
      if (actualResponse && actualResponse.success) {
        const applicationsData = actualResponse.data || [];
        setApplications((prevApplications) => {
          const prevById = new Map(
            prevApplications.map((app) => [String(app.id), app])
          );

          return applicationsData.map((rawApp) => {
            const formattedApp = formatApplicationForUI(rawApp);
            const prevApp = prevById.get(String(formattedApp.id));

            return {
              ...formattedApp,
              // Keep optimistic mail values when the refreshed payload is temporarily stale.
              mailCounter: Math.max(
                formattedApp.mailCounter || 0,
                prevApp?.mailCounter || 0
              ),
              mailerDate: formattedApp.mailerDate || prevApp?.mailerDate || null,
            };
          });
        });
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
      console.error('Fetch error:', err);
      setApplications([]);
      setTotalCount(0);
      setError("Failed to fetch applications. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Load data when filters or page changes
  useEffect(() => {
    fetchApplications();
  }, [currentPage, itemsPerPage]);

  // Handle search and date filter changes
  useEffect(() => {
    if (currentPage === 1) {
      fetchApplications();
    } else {
      setCurrentPage(1);
    }
  }, [searchField, searchTerm, dateRange, itemsPerPage]);

  // Handle Advanced Search
  const handleAdvancedSearch = ({ field, term }) => {
    if (!field || !term.trim()) {
      setSearchField("");
      setSearchTerm("");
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
    setCurrentPage(1);
  };

  // Export to Excel
  const handleExportToExcel = async () => {
    const result = await Swal.fire({
      title: 'Export Applications?',
      text: 'This will export all pending applications with current filters.',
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
      
      const response = await pendingApplicationAPI.exportPendingApplications(exportParams);
      
      if (response.success) {
        const headers = [
          'Sr. No.', 'Account ID', 'CRN No.', 'Name', 'Phone', 'Email', 
          'Gender', 'DOB', 'City', 'State', 'Pincode', 
          'Applied Amount', 'Approved Amount', 'ROI (%)', 'Tenure (Days)', 
          'Loan Status', 'Approval Note', 'Enquiry Type', 'Remark'
        ];

        const dataRows = response.data.map((app, index) => [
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
          app.approved_amount,
          `${(parseFloat(app.roi) * 100).toFixed(2)}%`,
          app.tenure,
          "Pending",
          app.approval_note,
          app.enquiry_type || 'N/A',
          app.remark || 'N/A'
        ]);

        const exportData = [headers, ...dataRows];
        exportToExcel(exportData, `pending_applications_${new Date().toISOString().split('T')[0]}`);
        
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

  const handlePendingBulkMail = async () => {
    if (!dateRange.start && !dateRange.end) {
      await Swal.fire({
        title: 'Select Date Range',
        text: 'Please apply a date filter before sending pending bulk email.',
        icon: 'warning',
        confirmButtonColor: '#f59e0b',
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
      return;
    }

    const fromDate = dateRange.start || dateRange.end;
    const toDate = dateRange.end || dateRange.start;

    const result = await Swal.fire({
      title: 'Send Bulk Email?',
      text: `This will queue pending emails from ${new Date(fromDate).toLocaleDateString('en-GB')} to ${new Date(toDate).toLocaleDateString('en-GB')}.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#7c3aed',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Send',
      cancelButtonText: 'Cancel',
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });

    if (!result.isConfirmed) return;

    const toastId = toast.loading('Queueing pending bulk email...', {
      style: {
        background: isDark ? '#1f2937' : '#ffffff',
        color: isDark ? '#f9fafb' : '#111827',
      },
    });

    try {
      setBulkMailing(true);
      const response = await pendingApplicationAPI.sendPendingBulkEmail({
        from_date: fromDate,
        to_date: toDate,
      });

      if (response?.success) {
        toast.success(response.message || 'Bulk emails queued successfully.', { id: toastId });
      } else {
        throw new Error(response?.message || 'Failed to queue bulk emails');
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to send pending bulk email.',
        { id: toastId, duration: 5000 }
      );
    } finally {
      setBulkMailing(false);
    }
  };

  const handlePendingBulkRcs = async () => {
    if (!dateRange.start && !dateRange.end) {
      await Swal.fire({
        title: 'Select Date Range',
        text: 'Please apply a date filter before sending pending bulk RCS.',
        icon: 'warning',
        confirmButtonColor: '#f59e0b',
        background: isDark ? '#1f2937' : '#ffffff',
        color: isDark ? '#f9fafb' : '#111827',
      });
      return;
    }

    const fromDate = dateRange.start || dateRange.end;
    const toDate = dateRange.end || dateRange.start;
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `This will send pending RCS messages from ${new Date(fromDate).toLocaleDateString('en-GB')} to ${new Date(toDate).toLocaleDateString('en-GB')}.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Send',
      cancelButtonText: 'Cancel',
      background: isDark ? '#1f2937' : '#ffffff',
      color: isDark ? '#f9fafb' : '#111827',
    });
    if (!result.isConfirmed) return;

    setBulkRcsSending(true);
    const toastId = toast.loading('Sending pending bulk RCS...');
    try {
      const response = await pendingApplicationAPI.sendPendingBulkRcs({
        from_date: fromDate,
        to_date: toDate,
      });
      if (!response?.success) {
        throw new Error(response.message || 'Failed to send bulk RCS');
      }
      toast.success(response?.message || 'Bulk RCS request sent successfully.', { id: toastId });
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || 'Failed to send pending bulk RCS.',
        { id: toastId, duration: 5000 }
      );
    } finally {
      setBulkRcsSending(false);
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

  // Handle send email
const handleSendEmail = async (userId) => {
  try {
    const response = await pendingApplicationAPI.sendPendingEmail(userId);
    
    if (response && response.success) {
      const responseData = response?.data || {};
      const latestCountRaw =
        responseData.count ??
        responseData.mail_counter ??
        responseData.mailCounter;
      const latestDate =
        responseData.date ??
        responseData.mailer_date ??
        responseData.mailerDate ??
        null;
      const latestCount = Number(latestCountRaw);

      // Update the specific application in state
      setApplications((prev) =>
        prev.map((app) => {
          if (String(app.userId || app.user_id) !== String(userId)) return app;
          return {
            ...app,
            mailCounter:
              Number.isFinite(latestCount)
                ? latestCount
                : (app.mailCounter || 0) + 1,
            mailerDate: latestDate || app.mailerDate || null,
          };
        })
      );

      // Show success toast
      toast.success(response.message || "Reminder email sent successfully!");
      
      // Optional: Refresh data to ensure sync with backend
      fetchApplications();
    } else {
      // Show error toast
      toast.error(response?.message || 'Failed to send email');
    }
  } catch (error) {
    // Show error toast
    toast.error(error.message || 'Failed to send reminder email. Please try again.');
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

  
  const handleCreateAALink = async (application) => {
    if (!application?.id || aaLinkLoadingId !== null) return;
    setAALinkLoadingId(application.id);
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
      setAALinkLoadingId(null);
    }
  };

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
      Pending Applications ({totalCount})
    </h1>
  </div>
  
  <div className="flex flex-wrap gap-2 w-full sm:w-auto">
    <button
      onClick={handlePendingBulkMail}
      disabled={bulkMailing || bulkRcsSending}
      className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
        isDark
          ? "bg-purple-600 hover:bg-purple-700 text-white"
          : "bg-purple-500 hover:bg-purple-600 text-white"
      } ${bulkMailing || bulkRcsSending ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <Mail className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${bulkMailing ? 'animate-pulse' : ''}`} />
      <span className="text-xs sm:text-sm">
        {bulkMailing ? 'Sending...' : 'Bulk Mail'}
      </span>
    </button>

    <button
      onClick={handlePendingBulkRcs}
      disabled={bulkRcsSending || bulkMailing}
      className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial cursor-pointer ${
        isDark
          ? "bg-blue-600 hover:bg-blue-700 text-white"
          : "bg-blue-500 hover:bg-blue-600 text-white"
      } ${bulkRcsSending || bulkMailing ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <MessageSquare className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${bulkRcsSending ? 'animate-pulse' : ''}`} />
      <span className="text-xs sm:text-sm">{bulkRcsSending ? 'Sending...' : 'Bulk RCS'}</span>
    </button>

    <button
      onClick={() => fetchApplications()}
      disabled={loading}
      className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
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
      className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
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

          <div className="mb-6 grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
            <div className="min-w-0">
              <DateFilter
                isDark={isDark}
                onFilterChange={handleDateFilter}
                dateField="enquiry_date"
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
                placeholder="Search pending applications..."
                buttonText="Search"
              />
            </div>
          </div>

          {/* Filter Summary */}
          {(searchTerm || dateRange.start || dateRange.end) && (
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
        <PendingTable
          paginatedApplications={applications.map((app, index) => ({
            ...app,
            srNo: (currentPage - 1) * itemsPerPage + index + 1
          }))}
          filteredApplications={applications}
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage} 
          isDark={isDark}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange} 
          pageSizeOptions={pageSizeOptions}
          loading={loading}
          onFileView={handleFileView}
          fileLoading={fileLoading}
          loadingFileName={loadingFileName}
          onSendMail={handleSendEmail}
          onCreateAALink={handleCreateAALink}
          aaLinkLoadingId={aaLinkLoadingId}
        />
      </div>
      <AALinkModal details={aaLinkDetails} isDark={isDark} onClose={() => setAALinkDetails(null)} />
    </div>
  );
};

export default PendingApplication;
