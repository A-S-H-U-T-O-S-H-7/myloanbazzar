"use client";
import React, { useCallback, useEffect, useState } from "react";
import { ArrowLeft, RefreshCw, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import AdvancedSearchBar from "../AdvanceSearchBar";
import AgencyOverdueTable from "./AgencyOverdueTable";
import OverdueAmountModal from "../application-modals/OverdueAmountModal";
import CustomerTransactionDetails from "../CustomerTransactionDetails";
import Pagination from "../overdue-applicants-list/OverduePagiantion";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { agencyOverdueService } from "@/lib/services/AgencyOverdueService";
import { ledgerAPI } from "@/lib/services/LedgerServices";
import Swal from "sweetalert2";
import toast from "react-hot-toast";

// Import the export utility
import { exportToExcel } from "@/components/utils/exportutil";

const AgencyOverduePage = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [searchField, setSearchField] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [applicants, setApplicants] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [showOverdueModal, setShowOverdueModal] = useState(false);
  const [selectedApplicantForOverdue, setSelectedApplicantForOverdue] = useState(null);
  const [showLedgerModal, setShowLedgerModal] = useState(false);
  const [selectedApplicantForLedger, setSelectedApplicantForLedger] = useState(null);

  const searchOptions = [
    { value: "loan_no", label: "Loan No." },
    { value: "name", label: "Name" },
    { value: "phone", label: "Phone Number" },
    { value: "email", label: "Email" },
  ];

  const fetchApplicants = useCallback(async (page, perPage, field, term) => {
    try {
      setLoading(true);

      const params = { page, per_page: perPage };
      if (field && term?.trim()) {
        params.search_by = field;
        params.search_value = term.trim();
      }

      const response = await agencyOverdueService.getApplicants(params);

      setApplicants(
        (response.data || []).map((item, index) => ({
          ...item,
          call: true,
          srNo: (page - 1) * perPage + index + 1,
        }))
      );
      setTotalCount(response.pagination?.total ?? 0);
      setTotalPages(response.pagination?.total_pages ?? 0);
    } catch (error) {
      console.error("Error fetching agency overdue applicants:", error);
      setApplicants([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplicants(currentPage, itemsPerPage, searchField, searchTerm);
  }, [currentPage, itemsPerPage, searchField, searchTerm, fetchApplicants]);

  const handleAdvancedSearch = ({ field, term }) => {
    setSearchField(field && term?.trim() ? field : "");
    setSearchTerm(field && term?.trim() ? term.trim() : "");
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchField("");
    setSearchTerm("");
    setCurrentPage(1);
  };

  const handleOverdueAmountClick = (applicant) => {
    setSelectedApplicantForOverdue(applicant);
    setShowOverdueModal(true);
  };

  const handleView = async (applicant) => {
    try {
      setLoading(true);
      const response = await ledgerAPI.getLedgerDetails(applicant.application_id);

      if (response && response.status) {
        setSelectedApplicantForLedger({
          ...applicant,
          ledgerDetails: response,
        });
        setShowLedgerModal(true);
        return;
      }

      throw new Error("Failed to fetch transaction details");
    } catch (error) {
      console.error("Error fetching agency applicant transaction details:", error);
      Swal.fire({
        title: "Error!",
        text: "Failed to load transaction details.",
        icon: "error",
        confirmButtonColor: "#ef4444",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } finally {
      setLoading(false);
    }
  };

  // Export function
  const handleExport = async () => {
    if (totalCount === 0) {
      toast.error("No data to export");
      return;
    }

    const result = await Swal.fire({
      title: 'Export Overdue Applicants?',
      text: `This will export all ${totalCount} overdue applicants.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Export!',
      cancelButtonText: 'Cancel',
      background: isDark ? '#1f2937' : '#ffffff',
      color: isDark ? '#f9fafb' : '#111827',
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
        background: isDark ? '#1f2937' : '#ffffff',
        color: isDark ? '#f9fafb' : '#111827',
      });

      const response = await agencyOverdueService.exportOverdueApplicants({
        search_by: searchField,
        search_value: searchTerm
      });

      Swal.close();

      if (response?.success && response.data) {
        const exportData = response.data;
        
        // Headers for Excel
        const headers = [
          'Loan No', 'CRN No', 'Name', 'Phone', 'Email', 'State',
          'Tenure', 'Sanction Amount', 'Process Fee', 'GST',
          'Transaction Date', 'Disburse Ac No', 'Due Date', 'Passed Days',
          'Last Collection Date', 'Total Collection', 'Ledger Balance',
          'Loan Status', 'Behalf Of', 'Ref Name', 'Ref Address', 'Ref Mobile', 'Ref Email',
          'Office Name', 'Office Address', 'Office Phone', 'Official Email',
          'HR Name', 'HR Phone', 'HR Email', 'Net Salary', 'Salary Date'
        ];

        const rows = exportData.map((item) => [
          item.loan_no || 'N/A',
          item.crnno || 'N/A',
          item.name || 'N/A',
          item.phone || 'N/A',
          item.email || 'N/A',
          item.state || 'N/A',
          item.tenure || 'N/A',
          item.sanction_amount || '0',
          item.process_fee || '0',
          item.gst || '0',
          item.transaction_date || 'N/A',
          item.disburse_ac_no || 'N/A',
          item.duedate || 'N/A',
          item.passed_days || '0',
          item.last_collection_date || 'N/A',
          item.total_collection || '0',
          item.ledger_balance || '0',
          item.loan_status || 'N/A',
          item.behlf_off || 'N/A',
          item.ref_name || 'N/A',
          item.ref_address || 'N/A',
          item.ref_mobile || 'N/A',
          item.ref_email || 'N/A',
          item.office_name || 'N/A',
          item.office_address || 'N/A',
          item.office_phone || 'N/A',
          item.official_email || 'N/A',
          item.hr_name || 'N/A',
          item.hr_phone || 'N/A',
          item.hr_email || 'N/A',
          item.net_salary || '0',
          item.salary_date || 'N/A'
        ]);

        // Calculate totals
        const totalSanctionAmount = exportData.reduce((sum, item) => sum + (parseFloat(item.sanction_amount) || 0), 0);
        const totalProcessFee = exportData.reduce((sum, item) => sum + (parseFloat(item.process_fee) || 0), 0);
        const totalGST = exportData.reduce((sum, item) => sum + (parseFloat(item.gst) || 0), 0);
        const totalCollection = exportData.reduce((sum, item) => sum + (parseFloat(item.total_collection) || 0), 0);
        const totalLedgerBalance = exportData.reduce((sum, item) => sum + (parseFloat(item.ledger_balance) || 0), 0);

        // Add total row
        const totalRow = [
          'TOTAL', '', '', '', '', '', '',
          totalSanctionAmount.toFixed(2),
          totalProcessFee.toFixed(2),
          totalGST.toFixed(2),
          '', '', '', '', '', '',
          totalCollection.toFixed(2),
          totalLedgerBalance.toFixed(2),
          '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''
        ];

        const exportDataForExcel = [headers, ...rows, totalRow];
        const today = new Date().toISOString().split('T')[0];
        const filename = `overdue_applicants_${today}.xls`;

        exportToExcel(exportDataForExcel, filename);
        toast.success(`Exported ${exportData.length} records successfully!`);
        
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
        background: isDark ? '#1f2937' : '#ffffff',
        color: isDark ? '#f9fafb' : '#111827',
      });
    } finally {
      setExporting(false);
    }
  };

  if (loading && applicants.length === 0) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? "bg-gray-900" : "bg-emerald-50/30"}`}>
        <div className="text-center">
          <RefreshCw className={`w-8 h-8 animate-spin mx-auto mb-4 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
          <p className={`text-lg font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
            Loading agency overdue applicants...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-gray-900" : "bg-emerald-50/30"}`}>
      <div className="p-0 md:p-4">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                onClick={() => router.back()}
                className={`p-2.5 sm:p-3 rounded-lg sm:rounded-xl transition-all duration-200 hover:scale-105 flex-shrink-0 ${
                  isDark ? "hover:bg-gray-800 bg-gray-800/50 border border-emerald-600/30" : "hover:bg-emerald-50 bg-emerald-50/50 border border-emerald-200"
                }`}
              >
                <ArrowLeft className={`w-4 h-4 sm:w-5 sm:h-5 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
              </button>
              <h1
                className={`text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r truncate ${
                  isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
                } bg-clip-text text-transparent`}
              >
                Overdue Applicants ({totalCount})
              </h1>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => fetchApplicants(currentPage, itemsPerPage, searchField, searchTerm)}
                disabled={loading}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                  isDark ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <RefreshCw className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${loading ? "animate-spin" : ""}`} />
                <span className="text-xs sm:text-sm">Refresh</span>
              </button>

              {/* Export Button */}
              <button
                onClick={handleExport}
                disabled={exporting || totalCount === 0}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                  isDark
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-green-500 hover:bg-green-600 text-white"
                } ${(exporting || totalCount === 0) ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <Download className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${exporting ? "animate-spin" : ""}`} />
                <span className="text-xs sm:text-sm">{exporting ? "Exporting..." : "Export"}</span>
              </button>
            </div>
          </div>

          <div className="mb-6 md:grid md:grid-cols-2">
            <AdvancedSearchBar
              searchOptions={searchOptions}
              onSearch={handleAdvancedSearch}
              isDark={isDark}
              placeholder="Search agency overdue applicants..."
              buttonText="Search"
            />
          </div>

          {searchTerm && (
            <div className={`mb-4 p-4 rounded-lg border ${isDark ? "bg-gray-800/50 border-emerald-600/30" : "bg-emerald-50/50 border-emerald-200"}`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  <span className={`text-sm font-medium ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                    Active Filters:
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm ${isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"}`}>
                    {searchOptions.find((o) => o.value === searchField)?.label}: {searchTerm}
                  </span>
                </div>
                <button
                  onClick={clearAllFilters}
                  className={`text-sm px-4 py-2 rounded-lg transition-colors duration-200 ${
                    isDark ? "bg-gray-700 hover:bg-gray-600 text-gray-300" : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                  }`}
                >
                  Clear All
                </button>
              </div>
            </div>
          )}
        </div>

        {totalPages > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalCount}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(value) => {
              setItemsPerPage(value);
              setCurrentPage(1);
            }}
            itemsPerPageOptions={[10, 20, 50, 100, 200]}
          />
        )}

        <AgencyOverdueTable
          applicants={applicants}
          isDark={isDark}
          loading={loading}
          onOverdueAmountClick={handleOverdueAmountClick}
          onView={handleView}
        />
      </div>

      <OverdueAmountModal
        isOpen={showOverdueModal}
        onClose={() => {
          setShowOverdueModal(false);
          setSelectedApplicantForOverdue(null);
        }}
        applicant={selectedApplicantForOverdue}
        isDark={isDark}
      />

      <CustomerTransactionDetails
        isOpen={showLedgerModal}
        onClose={() => {
          setShowLedgerModal(false);
          setSelectedApplicantForLedger(null);
        }}
        data={selectedApplicantForLedger}
        isDark={isDark}
        onUpdateBalance={() => {
          setShowLedgerModal(false);
          setSelectedApplicantForLedger(null);
        }}
      />
    </div>
  );
};

export default AgencyOverduePage;