"use client";
import React, { useState, useEffect } from "react";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import AdvancedSearchBar from "../AdvanceSearchBar";
import BankDateFilter from "../BankDateFilter";
import { exportToExcel } from "@/components/utils/exportutil";
import DisbursementTable from "./DisbursementTable";
import TransactionDetailsModal from "./TransationDetailsModal";
import DisburseStatusModal from "./DisburseStatus";
import TransferModal from "./TransferModal";
import toast from "react-hot-toast";
import { useThemeStore } from "@/lib/store/useThemeStore";
import disbursementService from "@/lib/services/disbursementService";
import Swal from "sweetalert2";

const DisbursementPage = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter(); 

  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);

  const [searchField, setSearchField] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [selectedBank, setSelectedBank] = useState("all");
  const [filterBy, setFilterBy] = useState("all");

  const [disbursementData, setDisbursementData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalSanctionedAmount, setTotalSanctionedAmount] = useState(0);  // NEW
  const [totalDisbursedAmount, setTotalDisbursedAmount] = useState(0);    // NEW
  const [banks, setBanks] = useState([]);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);

  const [transactionModal, setTransactionModal] = useState({
    isOpen: false,
    disbursementData: null,
  });
  const [transactionStatusModal, setTransactionStatusModal] = useState({
    isOpen: false,
    disbursementData: null,
  });
  const [transferModal, setTransferModal] = useState({
    isOpen: false,
    disbursementData: null,
  });

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handlePageSizeChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1); 
  };

  const searchOptions = [
    { value: "crnno", label: "CRN No" },
    { value: "loan_no", label: "Loan No" },
    { value: "name", label: "Name" },
    { value: "phone", label: "Phone" },
    { value: "email", label: "Email" },
    { value: "disburse_transaction_id", label: "Transaction ID" },
  ];

  useEffect(() => {
    const loadBanks = async () => {
      try {
        const bankList = await disbursementService.getBanks();
        setBanks([{ id: "all", name: "All Banks" }, ...bankList]);
      } catch (error) {
        setBanks([
          { id: "all", name: "All Banks" },
          { id: "IBKL", name: "IDBI Bank" },
          { id: "SBIN", name: "State Bank of India" },
          { id: "HDFC", name: "HDFC Bank" },
          { id: "ICIC", name: "ICICI Bank" },
          { id: "AXIS", name: "Axis Bank" },
        ]);
      }
    };
    loadBanks();
  }, []);

  const buildApiParams = () => {
    const params = {
      per_page: itemsPerPage,
      page: currentPage,
    };

    if (filterBy === "transaction") {
      params.status = "true";
    } else if (filterBy === "not_transaction") {
      params.status = "false";
    }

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

    if (selectedBank && selectedBank !== "all") {
      params.bank = selectedBank;
    }

    return params;
  };

  const fetchDisbursementData = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = buildApiParams();
      const result = await disbursementService.getDisbursementData(params);

      if (result && result.data) {
        setDisbursementData(result.data);
        setTotalCount(result.pagination?.total || result.data.length);
        setTotalPages(result.pagination?.total_pages || 1);
        
        // ✅ NEW: Set totals from API response
        if (result.totals) {
          setTotalSanctionedAmount(parseFloat(result.totals.total_sanctioned_amount) || 0);
          setTotalDisbursedAmount(parseFloat(result.totals.total_disbursed_amount) || 0);
        }

        if (result.data.length === 0) {
          setError("No disbursements found with current filters");
        }
      } else {
        setDisbursementData([]);
        setTotalCount(0);
        setTotalSanctionedAmount(0);
        setTotalDisbursedAmount(0);
        setError("No disbursements found");
      }
    } catch (err) {
      setDisbursementData([]);
      setTotalCount(0);
      setTotalSanctionedAmount(0);
      setTotalDisbursedAmount(0);
      setError("Failed to fetch disbursements");
      toast.error("Failed to load disbursement data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDisbursementData();
  }, [currentPage]);

  useEffect(() => {
    if (currentPage === 1) {
      fetchDisbursementData();
    } else {
      setCurrentPage(1);
    }
  }, [searchField, searchTerm, dateRange, selectedBank, filterBy, itemsPerPage]);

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

  const handleBankDateFilter = (filters) => {
    setDateRange(filters.dateRange || { start: "", end: "" });
    setSelectedBank(filters.selectedBank || "all");
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchField("");
    setSearchTerm("");
    setDateRange({ start: "", end: "" });
    setSelectedBank("all");
    setFilterBy("all");
    setCurrentPage(1);
  };

  const handleExportToExcel = async () => {
    const result = await Swal.fire({
      title: "Export Disbursements?",
      text: "This will export all disbursements with current filters.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#10b981",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Export!",
      cancelButtonText: "Cancel",
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });

    if (!result.isConfirmed) return;

    try {
      setExporting(true);
      const exportParams = { ...buildApiParams() };
      delete exportParams.per_page;
      delete exportParams.page;

      const response = await disbursementService.exportDisbursement(exportParams);

      if (!response || response.length === 0) {
        throw new Error("No data available for export");
      }

      const headers = [
        'User ID', 'CRN No', 'Name', 'Application ID', 'Loan No', 
        'Approved Amount', 'Disburse ID', 'Transaction ID', 
        'Transaction Date', 'Disburse Amount', 'Tenure', 
        'Disburse Date', 'Bank Name', 'Sender Name', 'ATD Branch',
        'Customer Bank', 'Customer Branch', 'Customer Account', 'Customer IFSC'
      ];

      const dataRows = response.map((item) => [
        item.user_id || 'N/A',
        item.crnno || 'N/A',
        item.name || 'N/A',
        item.application_id || 'N/A',
        item.loan_no || 'N/A',
        item.approved_amount || '0.00',
        item.disburse_id || 'N/A',
        item.disburse_transaction_id || 'N/A',
        item.disbursement_transaction_date || 'N/A',
        item.disburse_amount || '0.00',
        item.tenure || 0,
        item.disburse_date || 'N/A',
        item.bank_name || 'N/A',
        item.sender_name || 'N/A',
        item.atd_branch || 'N/A',
        item.customer_bank || 'N/A',
        item.customer_branch || 'N/A',
        item.customer_ac || 'N/A',
        item.customer_ifsc || 'N/A'
      ]);

      const exportData = [headers, ...dataRows];
      exportToExcel(exportData, `disbursements_${new Date().toISOString().split("T")[0]}`);

      toast.success('Disbursement datas exported successfully!');
    } catch (err) {
      await Swal.fire({
        title: "Export Failed!",
        text: err.message || "Failed to export data.",
        icon: "error",
        confirmButtonColor: "#ef4444",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } finally {
      setExporting(false);
    }
  };

  const handleGSTExport = async () => {
    try {
      setExporting(true);
      const exportParams = { ...buildApiParams() };
      delete exportParams.per_page;
      delete exportParams.page;
      delete exportParams.status;

      const response = await disbursementService.exportNonTransactionDisbursement(exportParams);
      
      if (!response || response.length === 0) {
        throw new Error("No non-transaction data available");
      }

      const headers = [
        'User ID', 'CRN No', 'Name', 'Application ID', 'Loan No', 
        'Approved Amount', 'Disburse ID', 'Transaction ID', 
        'Transaction Date', 'Disburse Amount', 'Tenure', 
        'Disburse Date', 'Bank Name', 'Sender Name', 'ATD Branch',
        'Customer Bank', 'Customer Branch', 'Customer Account', 'Customer IFSC'
      ];

      const dataRows = response.map((item) => [
        item.user_id || 'N/A',
        item.crnno || 'N/A',
        item.name || 'N/A',
        item.application_id || 'N/A',
        item.loan_no || 'N/A',
        item.approved_amount || '0.00',
        item.disburse_id || 'N/A',
        item.disburse_transaction_id || 'N/A',
        item.disbursement_transaction_date || 'N/A',
        item.disburse_amount || '0.00',
        item.tenure || 0,
        item.disburse_date || 'N/A',
        item.bank_name || 'N/A',
        item.sender_name || 'N/A',
        item.atd_branch || 'N/A',
        item.customer_bank || 'N/A',
        item.customer_branch || 'N/A',
        item.customer_ac || 'N/A',
        item.customer_ifsc || 'N/A'
      ]);

      const exportData = [headers, ...dataRows];
      exportToExcel(exportData, `non-transaction-disbursements_${new Date().toISOString().split("T")[0]}`);

      toast.success('Non-transaction data exported successfully!');

    } catch (err) { 
      toast.error(err.message || "Failed to export non-transaction data.");
    } finally {
      setExporting(false);
    }
  };

  const handleTransactionModalOpen = (disbursementData) => {
    setTransactionModal({ isOpen: true, disbursementData });
  };

  const handleTransactionModalClose = () => {
    setTransactionModal({ isOpen: false, disbursementData: null });
  };

  const handleTransactionSubmit = async (transactionData) => {
    try {
      await disbursementService.updateTransaction(transactionData.disburse_id, transactionData, transactionData);
      toast.success("Transaction updated successfully!");
      fetchDisbursementData();
      handleTransactionModalClose();
    } catch (error) {
      toast.error("Failed to update transaction");
    }
  };

  const handleTransferModalOpen = (data) => {
    if (!data.disburse_id) {
      toast.error('Cannot process transfer: Missing disbursement ID');
      return;
    }

    setTransferModal({
      isOpen: true,
      disbursementData: data,
    });
  };

  const handleTransferModalClose = () => {
    setTransferModal({ isOpen: false, disbursementData: null });
  };

  const handleTransferSubmit = async () => {
    try {
      await fetchDisbursementData();
      handleTransferModalClose();
    } catch (error) {
      toast.error("Failed to refresh disbursement data");
    }
  };

  const handleTransactionStatusModalOpen = (disbursementData) => {
    setTransactionStatusModal({ isOpen: true, disbursementData });
  };

  const handleTransactionStatusModalClose = () => {
    setTransactionStatusModal({ isOpen: false, disbursementData: null });
  };

  const handleTransactionStatusSubmit = async () => {
    try {
      await fetchDisbursementData();
    } catch (error) {
      toast.error("Failed to refresh disbursement data");
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-gray-900" : "bg-neutral-300"}`}>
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
                <ArrowLeft className={`w-4 h-4 sm:w-5 sm:h-5 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
              </button>
              <h1 className={`text-lg sm:text-xl md:text-3xl font-bold bg-gradient-to-r truncate ${
                isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
              } bg-clip-text text-transparent`}>
                Disbursement Reporting ({totalCount})
              </h1>
            </div>

           

            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <button
                onClick={() => fetchDisbursementData()}
                disabled={loading}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <RefreshCw className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${loading ? "animate-spin" : ""}`} />
                <span className="text-xs sm:text-sm">Refresh</span>
              </button>

              <button
                onClick={handleExportToExcel}
                disabled={exporting || disbursementData.length === 0}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "bg-emerald-500 hover:bg-emerald-600 text-white"
                } ${exporting || disbursementData.length === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <Download className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${exporting ? "animate-spin" : ""}`} />
                <span className="text-xs sm:text-sm">{exporting ? "Exporting..." : "Export All"}</span>
              </button>

              <button
                onClick={handleGSTExport}
                disabled={exporting || disbursementData.length === 0}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-blue-500 hover:bg-blue-600 text-white"
                } ${exporting || disbursementData.length === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <Download className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${exporting ? "animate-spin" : ""}`} />
                <span className="text-xs sm:text-sm">Non-Transaction</span>
              </button>
            </div>
          </div>

          <BankDateFilter isDark={isDark} onFilterChange={handleBankDateFilter} banks={banks} />

          <div className="mb-6 md:grid md:grid-cols-2">
            <AdvancedSearchBar
              searchOptions={searchOptions}
              onSearch={handleAdvancedSearch}
              isDark={isDark}
              placeholder="Search disbursements..."
              buttonText="Search"
            />
          </div>

          <div className="mb-4">
  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
    {/* Filter Buttons */}
    <div className="flex items-center space-x-4">
      <span className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
        Filter By:
      </span>
      <div className="flex flex-wrap gap-2">
        {[
          { id: "all", label: "All" },
          { id: "transaction", label: "Transaction" },
          { id: "not_transaction", label: "Not Transaction" },
        ].map((filter) => (
          <button
            key={filter.id}
            onClick={() => setFilterBy(filter.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
              filterBy === filter.id
                ? isDark
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-emerald-500 text-white shadow-sm"
                : isDark
                ? "bg-gray-700/50 text-gray-300 hover:bg-gray-700 border border-gray-600"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>

    {/* Totals Cards */}
    <div className="flex gap-3">
      {/* Total Sanctioned Amount Card */}
      <div className={`px-4 py-2 rounded-xl ${
        isDark 
          ? "bg-gradient-to-r from-orange-900/50 to-orange-800/30 border border-orange-600/30" 
          : "bg-gradient-to-r from-orange-100 to-orange-50 border border-orange-200"
      }`}>
        <p className={`text-xs ${isDark ? "text-orange-300" : "text-orange-600"}`}>
          Total Sanctioned
        </p>
        <p className={`text-lg font-bold ${isDark ? "text-orange-400" : "text-orange-700"}`}>
          {formatCurrency(totalSanctionedAmount)}
        </p>
      </div>

      {/* Total Disbursed Amount Card */}
      <div className={`px-4 py-2 rounded-xl ${
        isDark 
          ? "bg-gradient-to-r from-green-900/50 to-green-800/30 border border-green-600/30" 
          : "bg-gradient-to-r from-green-100 to-green-50 border border-green-200"
      }`}>
        <p className={`text-xs ${isDark ? "text-green-300" : "text-green-600"}`}>
          Total Disbursed
        </p>
        <p className={`text-lg font-bold ${isDark ? "text-green-400" : "text-green-700"}`}>
          {formatCurrency(totalDisbursedAmount)}
        </p>
      </div>
    </div>
  </div>

  {/* Second Row - Active Filters Summary */}
  {(searchTerm || dateRange.start || dateRange.end || selectedBank !== "all" || filterBy !== "all") && (
    <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          Active Filters:
        </span>
        <div className="flex flex-wrap gap-2">
          {searchTerm && (
            <span className={`px-2 py-1 rounded-md text-xs flex items-center gap-1 ${
              isDark ? "bg-blue-900/30 text-blue-300" : "bg-blue-100 text-blue-700"
            }`}>
              Search: {searchTerm}
            </span>
          )}
          {dateRange.start && (
            <span className={`px-2 py-1 rounded-md text-xs ${
              isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"
            }`}>
              From: {new Date(dateRange.start).toLocaleDateString('en-GB')}
            </span>
          )}
          {dateRange.end && (
            <span className={`px-2 py-1 rounded-md text-xs ${
              isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"
            }`}>
              To: {new Date(dateRange.end).toLocaleDateString('en-GB')}
            </span>
          )}
          {selectedBank !== "all" && (
            <span className={`px-2 py-1 rounded-md text-xs ${
              isDark ? "bg-purple-900/30 text-purple-300" : "bg-purple-100 text-purple-700"
            }`}>
              Bank: {selectedBank}
            </span>
          )}
          {filterBy !== "all" && (
            <span className={`px-2 py-1 rounded-md text-xs ${
              isDark ? "bg-amber-900/30 text-amber-300" : "bg-amber-100 text-amber-700"
            }`}>
              Filter: {filterBy === "transaction" ? "Transaction" : "Not Transaction"}
            </span>
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        <span className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          Showing <span className="font-semibold">{disbursementData.length}</span> of <span className="font-semibold">{totalCount.toLocaleString()}</span> records
        </span>
        <button
          onClick={clearAllFilters}
          className={`text-xs px-3 py-1.5 rounded-lg transition-all duration-200 hover:scale-105 ${
            isDark 
              ? "bg-gray-700 hover:bg-gray-600 text-gray-300 border border-gray-600" 
              : "bg-gray-200 hover:bg-gray-300 text-gray-700 border border-gray-300"
          }`}
        >
          Clear All
        </button>
      </div>
    </div>
  )}
</div>

           
        </div>

        <DisbursementTable
          paginatedDisbursementData={disbursementData.map((item, index) => ({
            ...item,
            srNo: (currentPage - 1) * itemsPerPage + index + 1,
          }))}
          filteredDisbursementData={disbursementData}
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          isDark={isDark}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange} 
          pageSizeOptions={pageSizeOptions}
          onTransactionClick={handleTransactionModalOpen}
          onTransactionStatusClick={handleTransactionStatusModalOpen}
          onTransferClick={handleTransferModalOpen}
          isLoading={loading}
        />
      </div>

      <TransferModal
        isOpen={transferModal.isOpen}
        onClose={handleTransferModalClose}
        onSubmit={handleTransferSubmit}
        isDark={isDark}
        disbursementData={transferModal.disbursementData}
      />

      <TransactionDetailsModal
        isOpen={transactionModal.isOpen}
        onClose={handleTransactionModalClose}
        onSubmit={handleTransactionSubmit}
        isDark={isDark}
        disbursementData={transactionModal.disbursementData}
      />

      <DisburseStatusModal
        isOpen={transactionStatusModal.isOpen}
        onClose={handleTransactionStatusModalClose}
        onSubmit={handleTransactionStatusSubmit}
        isDark={isDark}
        customerName={transactionStatusModal.disbursementData?.beneficiaryAcName}
        disbursementData={transactionStatusModal.disbursementData}
      />
    </div>
  );
};

export default DisbursementPage;