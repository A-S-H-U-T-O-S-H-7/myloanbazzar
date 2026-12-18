'use client';
import React, { useState, useEffect } from "react";
import { ArrowLeft, Download, RefreshCw, X } from "lucide-react";
import SearchBar from "../SearchBar";
import ComplaintTable from "./ComplaintTable";
import ComplaintDetailModal from "./ComplaintDetails";
import UploadModal from "./UploadModal";
import { exportToExcel } from "@/components/utils/exportutil";
import { useRouter } from "next/navigation";
import { useThemeStore } from "@/lib/store/useThemeStore";
import complaintService from "@/lib/services/ComplaintService";
import toast from "react-hot-toast"; 
import Swal from 'sweetalert2';


const ComplaintPage = () => { 
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);
  
  const [pagination, setPagination] = useState({
    total: 0,
    current_page: 1,
    per_page: 10,
    total_pages: 0
  });
  
  const router = useRouter();

  const handlePageSizeChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1); 
  };

 const formatDate = (dateString) => {
  if (!dateString || dateString === 'N/A' || dateString === 'null') return 'N/A';
  
  // Convert to string and trim
  const str = String(dateString).trim();
  
  // Format 1: YYYY-MM-DD (e.g., "2026-04-15") -> Convert to DD/MM/YYYY
  const yyyymmddMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (yyyymmddMatch) {
    return `${yyyymmddMatch[3]}/${yyyymmddMatch[2]}/${yyyymmddMatch[1]}`;
  }
  
  // Format 2: DD-MM-YYYY (e.g., "17-01-2026") -> Convert to DD/MM/YYYY
  const ddmmyyyyMatch = str.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (ddmmyyyyMatch) {
    return `${ddmmyyyyMatch[1]}/${ddmmyyyyMatch[2]}/${ddmmyyyyMatch[3]}`;
  }
  
  // Format 3: Already DD/MM/YYYY (e.g., "17/01/2026") -> Return as is
  const ddmmyyyySlashMatch = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (ddmmyyyySlashMatch) {
    return str;
  }
  
  // Handle datetime strings like "2026-04-15T00:00:00.000Z"
  const datetimeMatch = str.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (datetimeMatch) {
    return `${datetimeMatch[3]}/${datetimeMatch[2]}/${datetimeMatch[1]}`;
  }
  
  return 'N/A';
};


  const fetchComplaints = async (page = 1, search = '', status = '') => {
    setIsLoading(true);
    try {
      const response = await complaintService.getComplaints(page, search, status, itemsPerPage);
      setComplaints(response.data || []);
      setPagination(response.pagination || {
        total: 0,
        current_page: 1,
        per_page: itemsPerPage, 
        total_pages: 0
      });
    } catch (error) {
      console.error('Error fetching complaints:', error);
      setComplaints([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints(currentPage, searchTerm, statusFilter);
  }, [currentPage, searchTerm, statusFilter, itemsPerPage]);

  const handleClearAll = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setCurrentPage(1);
    toast.success("All filters cleared");
  };

  const handleUploadClick = (complaint) => {
    setSelectedComplaint(complaint);
    setIsUploadModalOpen(true);
  };

  const handleDetailClick = (complaint) => {
    setSelectedComplaint(complaint);
    setIsDetailModalOpen(true);
  };

  const handleFileView = (url) => {
    if (url) {
      window.open(url, '_blank');
    } else {
      toast.error('Document URL not found');
    }
  };

  const handleUpload = async (complaintId) => {
    fetchComplaints(currentPage, searchTerm, statusFilter);
  };

  const handleComplaintUpdate = async (complaintId, updateData) => {
    setComplaints(prevComplaints =>
      prevComplaints.map(complaint =>
        complaint.id === complaintId ? { ...complaint, ...updateData } : complaint
      )
    );
    
    if (selectedComplaint && selectedComplaint.id === complaintId) {
      setSelectedComplaint(prev => ({ ...prev, ...updateData }));
    }
    
    fetchComplaints(currentPage, searchTerm, statusFilter);
  };

const handleExport = async () => {
  if (pagination.total === 0) {
    Swal.fire({
      title: 'No Data to Export',
      text: 'There is no complaint data to export.',
      icon: 'warning',
      confirmButtonColor: '#10b981',
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });
    return;
  }

  const result = await Swal.fire({
    title: 'Export Complaints?',
    text: `This will export all ${pagination.total} records with current filters.`,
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
    
    Swal.fire({
      title: 'Exporting...',
      text: 'Please wait while we prepare your export.',
      allowOutsideClick: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });

    // Build params with current filters
    const params = {};
    if (searchTerm) {
      params.search = searchTerm;
    }
    if (statusFilter && statusFilter !== 'all') {
      params.status = statusFilter;
    }

    const response = await complaintService.exportComplaints(params);
    
    Swal.close();

    if (response?.success && response.data) {
      const exportData = response.data;
      
      const headers = [
        'ID', 'Loan No', 'Complaint Date', 'Name', 'Phone', 'Email',
        'Loan Belong To', 'Other', 'Status', 'Complaint Details', 'Complaint For',
        'Assigned To', 'Open Date', 'Resolution Remarks', 'Close Date',
        'Final Remarks', 'Added By', 'Created At'
      ];

      const rows = exportData.map((item) => [
        item.id || 'N/A',
        item.loan_no || 'N/A',
        formatDate(item.complaint_date),
        item.name || 'N/A',
        item.phone || 'N/A',
        item.email || 'N/A',
        item.loan_belong_to || 'N/A',
        item.other || 'N/A',  // ✅ Added 'other' column
        item.status || 'N/A',
        item.complaint_details || 'N/A',
        item.complaint_for || 'N/A',
        item.assigned_to || item.complaint_assign_to || 'N/A',  // ✅ Uses assigned_to
        formatDate(item.open_date),
        item.resolution_remarks || 'N/A',
        formatDate(item.close_date),
        item.final_remarks || 'N/A',
        item.added_by || 'N/A',
        formatDate(item.created_at)
      ]);

      const exportDataForExcel = [headers, ...rows];
      const today = new Date().toISOString().split('T')[0];
      const filename = `complaints_${today}.xls`;

      exportToExcel(exportDataForExcel, filename);
      toast.success(`${exportData.length} records exported successfully.`);
      
    } else {
      throw new Error('No data received from export API');
    }

  } catch (err) {
    console.error("Export error:", err);
    Swal.close();
    Swal.fire({
      title: 'Export Failed!',
      text: err.message || 'Failed to export data. Please try again.',
      icon: 'error',
      confirmButtonColor: '#ef4444',
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });
  } finally {
    setExporting(false);
  }
};

  const handleRefresh = () => {
    fetchComplaints(currentPage, searchTerm, statusFilter);
  };

  const transformedComplaints = complaints.map((complaint, index) => ({
    id: complaint.id,
    srNo: (currentPage - 1) * itemsPerPage + index + 1,
    complaintDate: formatDate(complaint.complaint_date),
    name: complaint.name,
    mobileNo: complaint.phone,
    email: complaint.email,
    loanNo: complaint.loan_no,
    loanBelongTo: complaint.loan_belong_to,
    status: complaint.status,
    complaintDetails: complaint.complaint_details,
    complaintFor: complaint.complaint_for,
    assignedTo: complaint.complaint_assign_to,
    complaintResolution: complaint.resolution_remarks,
    complaintCloseDate: formatDate(complaint.close_date),
    finalRemarks: complaint.final_remarks,
    complaintDocuments: complaint.documents?.filter(doc => doc.type === 'complaint') || [],
    resolutionDocuments: complaint.documents?.filter(doc => doc.type === 'resolution') || [],
    documents: complaint.documents || [],
    phone: complaint.phone,
    date: formatDate(complaint.complaint_date),
    loan_belong_to: complaint.loan_belong_to,
    complaint_date: formatDate(complaint.complaint_date),
    complaint_details: complaint.complaint_details,
    complaint_assign_to: complaint.complaint_assign_to,
    complaint_for: complaint.complaint_for,
    resolution_remarks: complaint.resolution_remarks,
    close_date: formatDate(complaint.close_date),
    final_remarks: complaint.final_remarks,
    open_date: formatDate(complaint.open_date),
    loan_no: complaint.loan_no,
    added_by: complaint.added_by,
  created_at: formatDate(complaint.created_at)
  }));

  const renderFilterSummary = () => {
    const hasActiveFilters = searchTerm !== "" || statusFilter !== "all";
    
    return (
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-600"}`}>
          Showing:
        </span>
        <span className={`px-3 py-1 rounded-full text-sm ${
          isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"
        }`}>
          {itemsPerPage} per page
        </span>
        {searchTerm && (
          <span className={`px-3 py-1 rounded-full text-sm ${
            isDark ? "bg-blue-900/30 text-blue-300" : "bg-blue-100 text-blue-700"
          }`}>
            Search: "{searchTerm}"
          </span>
        )}
        {statusFilter !== "all" && (
          <span className={`px-3 py-1 rounded-full text-sm ${
            isDark ? "bg-purple-900/30 text-purple-300" : "bg-purple-100 text-purple-700"
          }`}>
            Status: {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
          </span>
        )}
        {hasActiveFilters && (
          <button
            onClick={handleClearAll}
            className={`px-3 py-1 cursor-pointer rounded-lg text-sm flex items-center gap-1 transition-all duration-200 hover:scale-105 ${
              isDark
                ? "bg-red-900/50 text-red-300 hover:bg-red-800/70 border border-red-700"
                : "bg-red-300 text-gray-800 hover:bg-red-400 border border-red-500"
            }`}
          >
            <X className="w-3 h-3" />
            Clear All
          </button>
        )}
        {pagination.total > 0 && (
          <span className={`ml-auto text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
            Total Records: <span className="font-bold">{pagination.total}</span>
          </span>
        )}
      </div>
    );
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark ? "bg-gray-900" : "bg-neutral-300"
    }`}>
      <div className="p-0 md:p-4">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                onClick={() => router.back()}
                className={`p-2.5 sm:p-3 rounded-lg sm:rounded-xl transition-all duration-200 hover:scale-105 flex-shrink-0 ${
                  isDark
                    ? "hover:bg-gray-800 bg-gray-800/50 border border-emerald-600/30"
                    : "hover:bg-emerald-50 bg-emerald-50/50 border border-emerald-200"
                }`}
              >
                <ArrowLeft className={`w-4 h-4 sm:w-5 sm:h-5 ${
                  isDark ? "text-emerald-400" : "text-emerald-600"
                }`} />
              </button>
              <div className="flex items-center gap-2">
                <h1 className={`text-lg sm:text-xl md:text-3xl font-bold bg-gradient-to-r truncate ${
                  isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
                } bg-clip-text text-transparent`}>
                  List Of Complaints
                </h1>
                {isLoading && (
                  <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 animate-spin text-emerald-500" />
                )}
              </div>
            </div>
            
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={handleRefresh}
                disabled={isLoading}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark
                    ? "bg-gray-700 hover:bg-gray-600 text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <RefreshCw size={14} className={`sm:size-[16px] ${isLoading ? 'animate-spin' : ''}`} />
                <span className="text-xs sm:text-sm">Refresh</span>
              </button>
              <button
  onClick={handleExport}
  disabled={exporting || complaints.length === 0}
  className={`px-3 sm:px-4 py-2 rounded-lg cursor-pointer sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
    isDark
      ? "bg-green-600 hover:bg-green-700 text-white"
      : "bg-green-500 hover:bg-green-600 text-white"
  } ${(exporting || complaints.length === 0) ? 'opacity-50 cursor-not-allowed' : ''}`}
>
  <Download className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${exporting ? 'animate-spin' : ''}`} />
  <span className="text-xs sm:text-sm">{exporting ? 'Exporting...' : 'Export'}</span>
</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="md:col-span-2">
              <SearchBar
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                placeholder="Search complaints, names, loan numbers..."
                isDark={isDark}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`px-4 py-3 rounded-xl border-2 transition-all duration-200 font-medium ${
                isDark
                  ? "bg-gray-800 border-emerald-600/50 text-white hover:border-emerald-500 focus:border-emerald-400"
                  : "bg-white border-emerald-300 text-gray-900 hover:border-emerald-400 focus:border-emerald-500"
              } focus:ring-4 focus:ring-emerald-500/20 focus:outline-none`}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="open">Open</option>
              <option value="close">Close</option>
            </select>
          </div>

          {renderFilterSummary()}
        </div>

        <ComplaintTable
          paginatedComplaints={transformedComplaints}
          filteredComplaints={transformedComplaints}
          totalItems={pagination.total || transformedComplaints.length}
          currentPage={currentPage}
          totalPages={pagination.total_pages}
          itemsPerPage={itemsPerPage}
          isDark={isDark}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
          pageSizeOptions={pageSizeOptions}
          onUploadClick={handleUploadClick}
          onDetailClick={handleDetailClick}
          onFileView={handleFileView}
          isLoading={isLoading}
        />
      </div>

      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        complaint={selectedComplaint}
        onUpload={handleUpload}
        isDark={isDark}
      />

      <ComplaintDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        complaint={selectedComplaint}
        onUpdate={handleComplaintUpdate}
        isDark={isDark}
      />
    </div>
  );
};

export default ComplaintPage;