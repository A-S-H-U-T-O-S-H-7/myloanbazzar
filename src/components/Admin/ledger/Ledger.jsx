"use client";
import React, { useState, useEffect } from "react";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import AdvancedSearchBar from "../AdvanceSearchBar";
import DateFilter from "../DateFilter";
import { exportToExcel } from "@/components/utils/exportutil";
import LedgerTable from "./LedgerTable";
import CustomerTransactionDetails from "../CustomerTransactionDetails";
import RenewalModal from "./RenewalModal";
import AdjustmentModal from "../application-modals/AdjustmentModal";
import OverdueAmountModal from "../application-modals/OverdueAmountModal";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { ledgerAPI, formatLedgerDataForUI, adjustmentService,pdfService,settleService,renewalService} from "@/lib/services/LedgerServices";
import Swal from 'sweetalert2';
import toast from "react-hot-toast";   

const LedgerPage = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  
  const [searchField, setSearchField] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [selectedTransactionData, setSelectedTransactionData] = useState(null);
  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false);
  const [selectedApplicantForAdjustment, setSelectedApplicantForAdjustment] = useState(null);
  const [showOverdueModal, setShowOverdueModal] = useState(false);
  const [selectedApplicantForOverdue, setSelectedApplicantForOverdue] = useState(null);

  //Renewal modal states
  const [showRenewalModal, setShowRenewalModal] = useState(false);
  const [selectedApplicantForRenewal, setSelectedApplicantForRenewal] = useState(null);
  
  const [ledgerData, setLedgerData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [settling, setSettling] = useState(false);
  const [renewing, setRenewing] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);

const handlePageSizeChange = (newSize) => {
  setItemsPerPage(newSize);
  setCurrentPage(1); 
};

  const searchOptions = [
    { value: 'name', label: 'Name' },
    { value: 'loan_no', label: 'Loan No' },
    { value: 'phone', label: 'Phone' },
    { value: 'crnno', label: 'CRN No' },
  ];

  const buildApiParams = () => {
    const params = {
      per_page: itemsPerPage,
      page: currentPage,
    };

    if (searchField && searchTerm.trim()) {
      params.search_by = searchField;
      params.search_value = searchTerm.trim();
    }

    if (dateRange.start) params.from_date = dateRange.start;
    if (dateRange.end) params.to_date = dateRange.end;

    return params;
  };

  const fetchLedgerData = async () => {
    try {
      setLoading(true);
      
      const params = buildApiParams();
      const response = await ledgerAPI.getLedgerData(params);
      
      const actualResponse = response?.success ? response : { success: true, data: response, pagination: {} };
      
      if (actualResponse && actualResponse.success) {
        const ledgersData = actualResponse.ledgers || actualResponse.data || [];
        const formattedLedgers = ledgersData.map(formatLedgerDataForUI);
        setLedgerData(formattedLedgers.map((item, index) => ({
          ...item,
          sn: (currentPage - 1) * itemsPerPage + index + 1
        })));
        
        setTotalCount(actualResponse.pagination?.total || ledgersData.length);
        setTotalPages(actualResponse.pagination?.total_pages || 1);
      } else {
        setLedgerData([]);
        setTotalCount(0);
      }
    } catch (err) {
      console.error("Error fetching ledger data:", err);
      setLedgerData([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedgerData();
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    if (currentPage === 1) {
      fetchLedgerData();
    } else {
      setCurrentPage(1);
    }
  }, [searchField, searchTerm, dateRange, itemsPerPage]);

  const handleExport = async () => {
    if (ledgerData.length === 0) {
      Swal.fire({
        title: 'No Data to Export',
        text: 'There is no ledger data to export.',
        icon: 'warning',
        confirmButtonColor: '#10b981',
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
      return;
    }

    const result = await Swal.fire({
      title: 'Export Ledger Data?',
      text: 'This will export all ledger data with current filters.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Export Excel',
      cancelButtonText: 'Cancel',
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });

    if (!result.isConfirmed) return;

    try {
      setExporting(true);
      
      // Get ALL data from server using export API (not just current page)
      const exportParams = buildApiParams();
      delete exportParams.per_page;
      delete exportParams.page;
      
      const response = await ledgerAPI.getLedgerExport(exportParams);
      
      if (response && response.success && response.ledgers) {
        const headers = [
          'SN', 'Loan No', 'CRN No', 'Name', 'State', 'Sanction Amount',
          'ROI (%)', 'Tenure (Days)', 'Process Fee', 'GST', 'Transaction Date', 'Disbursed Account No',
          'Due Date', 'Collection Date', 'Collection Amount', 
          'Outstanding Balance', 'Overdue Balance', 'Status', 'Closed Date'
        ];

        // Status text helper
         const getStatusText = (loanStatus) => {
         if (loanStatus === 13) return 'Closed';
         return 'Open';
          };

        
        const getRawDate = (dateString) => {
          if (!dateString || dateString === 'null') return '';
          return String(dateString).trim();
        };

        // Format currency — trim to prevent leading/trailing spaces
        const formatCurrency = (amount) => {
          if (!amount && amount !== 0) return '0.00';
          const num = parseFloat(amount);
          if (isNaN(num)) return '0.00';
          return num.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });
        };

        // Prepare data rows
        const dataRows = response.ledgers.map((item, index) => [
          index + 1,
          item.loan_no || 'N/A',
          item.crnno || 'N/A',
          item.name || 'N/A',
          item.state || 'N/A',
          formatCurrency(item.sanction_amount),
          item.roi != null && item.roi !== '' ? `${item.roi}%` : '',
          item.tenure ?? '',
          formatCurrency(item.process_fee),
          formatCurrency(item.gst),
          getRawDate(item.transaction_date),       
          item.disburse_ac_no || 'N/A',
          getRawDate(item.duedate),                
          getRawDate(item.last_collection_date),   
          formatCurrency(item.total_collection_amount),
          formatCurrency(item.outstanding_balance),
          formatCurrency(item.ourdue_balance),
          getStatusText(item.loan_status),
          getRawDate(item.closed_date),           
        ]);

        const exportData = [headers, ...dataRows];

        exportToExcel(
          exportData,
          `ledger-report-${new Date().toISOString().split('T')[0]}.xls`,
          {
            headerBgColor: '#FF0000',
            headerTextColor: '#FFFFFF',
            boldHeaders: true,
          }
        );

        toast.success('Ledger Report exported successfully!');
      } else {
        throw new Error(response?.message || 'Failed to fetch export data');
      }
    } catch (err) {
      console.error("Export error:", err);

      // Fallback to client-side export using already-formatted UI data
      if (ledgerData.length > 0) {
        Swal.fire({
          title: 'Server Export Failed',
          text: 'Exporting current page data instead...',
          icon: 'warning',
          confirmButtonColor: '#f59e0b',
          background: isDark ? "#1f2937" : "#ffffff",
          color: isDark ? "#f9fafb" : "#111827",
        }).then(() => {
          const fallbackHeaders = [
            'SN', 'Loan No', 'Due Date', 'Name', 'CRN No',
            'Balance', 'Overdue Amount', 'Settled', 'Phone', 'Email', 'Address',
          ];

          
          const fallbackRows = ledgerData.map((item, index) => [
            index + 1,
            item.loanNo,
            item.dueDate,
            item.name,
            item.crnno,
            item.balance,
            item.over_due,
            item.settled ? 'Yes' : 'No',
            item.phone,
            item.email,
            item.address,
          ]);

          exportToExcel(
            [fallbackHeaders, ...fallbackRows],
            `ledger-export-fallback-${new Date().toISOString().split('T')[0]}.xls`,
            {
              headerBgColor: '#FF0000',
              headerTextColor: '#FFFFFF',
              boldHeaders: true,
            }
          );
        });
      } else {
        Swal.fire({
          title: 'Export Failed!',
          text: err.message || 'Failed to export data. Please try again.',
          icon: 'error',
          confirmButtonColor: '#ef4444',
          background: isDark ? "#1f2937" : "#ffffff",
          color: isDark ? "#f9fafb" : "#111827",
        });
      }
    } finally {
      setExporting(false);
    }
  };

  const handleViewTransaction = async (item) => { 
    try {
      setLoading(true);
      const response = await ledgerAPI.getLedgerDetails(item.application_id);
      
      if (response && response.status) {
        setSelectedTransactionData({
          ...item,
          ledgerDetails: response
        });
        setShowTransactionModal(true);
      } else {
        throw new Error("Failed to fetch transaction details");
      }
    } catch (err) {
      console.error("Error fetching transaction details:", err);
      Swal.fire({
        title: 'Error!',
        text: 'Failed to load transaction details.',
        icon: 'error',
        confirmButtonColor: '#ef4444',
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustmentClick = (applicant) => {
    setSelectedApplicantForAdjustment(applicant);
    setShowAdjustmentModal(true);
  };

  const handleOverdueAmountClick = (applicant) => {
    setSelectedApplicantForOverdue(applicant);
    setShowOverdueModal(true);
  };

  const handleAdjustmentSubmit = async (adjustmentData) => {
    try {
      const result = await adjustmentService.submitAdjustment(
        adjustmentData.applicant.application_id, 
        adjustmentData
      );
      
      if (result.success) {
        await Swal.fire({
          title: 'Adjustment Successful!',
          text: result.message || 'Adjustment has been submitted successfully.',
          icon: 'success',
          confirmButtonColor: '#10b981',
          background: isDark ? "#1f2937" : "#ffffff",
          color: isDark ? "#f9fafb" : "#111827",
        });
        
        fetchLedgerData();
      } else {
        throw new Error(result.message || 'Adjustment failed');
      }
    } catch (error) {
      console.error("Adjustment error:", error);
      await Swal.fire({
        title: 'Adjustment Failed!',
        text: error.message || 'Failed to submit adjustment. Please try again.',
        icon: 'error',
        confirmButtonColor: '#ef4444',
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } finally {
      setShowAdjustmentModal(false);
      setSelectedApplicantForAdjustment(null);
    }
  };

  //Handle Renewal Click
  const handleRenewalClick = (applicant) => {
    setSelectedApplicantForRenewal(applicant);
    setShowRenewalModal(true);
  };

  //Handle Renewal Submit
  const handleRenewalSubmit = async (renewalData) => {
    try {
      setRenewing(true);
      const result = await renewalService.submitRenewal(
        renewalData.applicant.application_id, 
        renewalData
      );
      
      if (result.success) {
        await Swal.fire({
          title: 'Renewal Successful!',
          text: result.message || 'Loan has been renewed successfully.',
          icon: 'success',
          confirmButtonColor: '#10b981',
          background: isDark ? "#1f2937" : "#ffffff",
          color: isDark ? "#f9fafb" : "#111827",
        });
        
        fetchLedgerData();
      } else {
        throw new Error(result.message || 'Renewal failed');
      }
    } catch (error) {
      console.error("Renewal error:", error);
      await Swal.fire({
        title: 'Renewal Failed!',
        text: error.message || 'Failed to submit renewal. Please try again.',
        icon: 'error',
        confirmButtonColor: '#ef4444',
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } finally {
      setRenewing(false);
      setShowRenewalModal(false);
      setSelectedApplicantForRenewal(null);
    }
  };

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

  const handleSettleClick = async (applicant) => {
    try {
      setSettling(true);
      
      const result = await settleService.submitSettle(applicant.application_id);
      
      if (result && result.status) {
        await Swal.fire({
          title: 'Settlement Successful!',
          text: result.message || 'Loan account has been settled successfully.',
          icon: 'success',
          confirmButtonColor: '#10b981',
          background: isDark ? "#1f2937" : "#ffffff",
          color: isDark ? "#f9fafb" : "#111827",
        });
        
        fetchLedgerData();
      } else {
        throw new Error(result?.message || 'Settlement failed');
      }
    } catch (error) {
      console.error("Settlement error:", error);
      await Swal.fire({
        title: 'Settlement Failed!',
        text: error.message || 'Failed to settle loan account. Please try again.',
        icon: 'error',
        confirmButtonColor: '#ef4444',
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } finally {
      setSettling(false);
    }
  };

  const handleDateFilter = (filters) => {
    setDateRange(filters.dateRange || { start: "", end: "" });
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchField("");
    setSearchTerm("");
    setDateRange({ start: "", end: "" });
    setCurrentPage(1);
  };

 const handleDownloadPDF = async (applicationId, action, applicantData) => {
  try {
    setLoading(true);
    
    if (action === 'download') {
      await pdfService.downloadPDF(applicationId, applicantData); 
      toast.success('Ledger statement downloaded successfully', {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    } else if (action === 'print') {
      await pdfService.printPDF(applicationId, applicantData); 
      toast.info('Ledger statement opened for printing', {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
  } catch (error) {
    console.error("PDF error:", error);
    toast.error(error.message || 'Failed to process PDF. Please try again.', {
      position: "top-right",
      autoClose: 4000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  } finally {
    setLoading(false);
  }
};

  if (loading && ledgerData.length === 0) {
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
            Loading ledger data...
          </p>
        </div>
      </div>
    );
  }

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
    <h1 className={`text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r truncate ${
      isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
    } bg-clip-text text-transparent`}>
      Ledger ({totalCount})
    </h1>
  </div>
  
  <div className="flex gap-2 w-full sm:w-auto">
    <button
      onClick={() => fetchLedgerData()}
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
  onClick={handleExport}
  disabled={exporting}
  className={`px-3 sm:px-4 py-2 rounded-md  font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
    isDark
      ? "bg-green-600 hover:bg-green-700 text-white"
      : "bg-green-500 hover:bg-green-600 text-white"
  } ${exporting ? 'opacity-50 cursor-not-allowed' : ''}`}
>
  <Download className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${exporting ? 'animate-spin' : ''}`} />
  <span className="text-xs sm:text-sm">{exporting ? 'Exporting...' : 'Export'}</span>
</button>
  </div>
</div>

          <DateFilter 
            isDark={isDark} 
            onFilterChange={handleDateFilter}
            dateField="due_date"
            showSourceFilter={false}
            allowFutureDates={true}
            buttonLabels={{
              apply: "Apply",
              clear: "Clear"
            }}
          />

          <div className="mb-6 md:grid md:grid-cols-2">
            <AdvancedSearchBar 
              searchOptions={searchOptions}
              onSearch={handleAdvancedSearch}
              isDark={isDark}
              placeholder="Search ledger..."
              buttonText="Search"
            />
          </div>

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
                      {searchOptions.find(opt => opt.value === searchField)?.label}: {searchTerm}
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
                    Showing {ledgerData.length} of {totalCount}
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

        <LedgerTable
          paginatedLedgerData={ledgerData}
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          isDark={isDark}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange} 
          pageSizeOptions={pageSizeOptions}    
          onViewTransaction={handleViewTransaction}
          onAdjustment={handleAdjustmentClick}
          onOverdueAmountClick={handleOverdueAmountClick}
          onDownloadPDF={handleDownloadPDF}
          onSettle={handleSettleClick}
          loading={loading || settling || renewing} 
          totalItems={totalCount}
          onRenewal={handleRenewalClick}
        />
      </div>

      <AdjustmentModal
        isOpen={showAdjustmentModal}
        onClose={() => {
          setShowAdjustmentModal(false);
          setSelectedApplicantForAdjustment(null);
        }}
        applicant={selectedApplicantForAdjustment}
        isDark={isDark}
        onSubmit={handleAdjustmentSubmit}
      />

      <OverdueAmountModal
        isOpen={showOverdueModal}
        onClose={() => {
          setShowOverdueModal(false);
          setSelectedApplicantForOverdue(null);
        }}
        applicant={selectedApplicantForOverdue}
        isDark={isDark}
      />

      {/*  Renewal Modal */}
      <RenewalModal
        isOpen={showRenewalModal}
        onClose={() => {
          setShowRenewalModal(false);
          setSelectedApplicantForRenewal(null);
        }}
        applicant={selectedApplicantForRenewal}
        isDark={isDark}
        onSubmit={handleRenewalSubmit}
      />

      <CustomerTransactionDetails
        isOpen={showTransactionModal}
        onClose={() => setShowTransactionModal(false)}
        data={selectedTransactionData}
        isDark={isDark}
      />
    </div>
  );
};

export default LedgerPage;
