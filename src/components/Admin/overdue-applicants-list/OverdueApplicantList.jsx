"use client";
import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, Download, RefreshCw, FileSpreadsheet } from "lucide-react";
import AdvancedSearchBar from "../AdvanceSearchBar";
import { exportToExcel } from "@/components/utils/exportutil";
import OverdueApplicantTable from "./OverdueApplicantListTable";
import DemandNoticeDetailsModal from "./DemandNoticeDetailsModal";
import AdjustmentModal from "../application-modals/AdjustmentModal";
import OverdueAmountModal from "../application-modals/OverdueAmountModal";
import CustomerTransactionDetails from "../CustomerTransactionDetails";
import { useRouter } from "next/navigation";
import { useThemeStore } from "@/lib/store/useThemeStore"; 
import { overdueApplicantService } from "@/lib/services/OverdueApplicantServices";
import Swal from "sweetalert2";
import ChargeICICIModal from "../application-modals/ChargeICICIModal";
import Pagination from "./OverduePagiantion";
import toast from "react-hot-toast";
import { ledgerAPI } from "@/lib/services/LedgerServices";

// ---------------------------------------------------------------------------
// Read initial page / limit from URL query string.
// ---------------------------------------------------------------------------
const getInitialPage = () => {
  if (typeof window === "undefined") return 1;
  const p = parseInt(new URLSearchParams(window.location.search).get("page"), 10);
  return p > 0 ? p : 1;
};

const getInitialLimit = () => {
  if (typeof window === "undefined") return 100;
  const l = parseInt(new URLSearchParams(window.location.search).get("limit"), 10);
  return l > 0 ? l : 100; 
};

// ---------------------------------------------------------------------------

const OverdueApplicantList = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(getInitialPage);
  const [itemsPerPage, setItemsPerPage] = useState(getInitialLimit);

  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [offerExporting, setOfferExporting] = useState(false);

  const [searchField, setSearchField] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });

  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false);
  const [showOverdueModal, setShowOverdueModal] = useState(false);
  const [showLedgerModal, setShowLedgerModal] = useState(false);
  const [showChargeICICIModal, setShowChargeICICIModal] = useState(false);

  const [selectedApplicantForAdjustment, setSelectedApplicantForAdjustment] = useState(null);
  const [selectedApplicantForOverdue, setSelectedApplicantForOverdue] = useState(null);
  const [selectedApplicantForLedger, setSelectedApplicantForLedger] = useState(null);
  const [selectedApplicantForCharge, setSelectedApplicantForCharge] = useState(null);
  const [selectedApplicantForNotice, setSelectedApplicantForNotice] = useState(null);

  const [overdueApplicants, setOverdueApplicants] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const searchOptions = [
    { value: "loan_no", label: "Loan No.", type: "text" },
    { value: "crnno", label: "CRN No.", type: "text" },
    { value: "name", label: "Name", type: "text" },
    { value: "phone", label: "Phone Number", type: "text" },
    { value: "email", label: "Email", type: "text" },
    { value: "duedate", label: "Due Date", type: "date" },
    { value: "disbursement_transaction_date", label: "Transaction Date", type: "date" },
  ];

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString("en-GB");
    } catch {
      return dateString;
    }
  };

  // ---------------------------------------------------------------------------
  // fetchOverdueApplicants
  // ---------------------------------------------------------------------------
  const fetchOverdueApplicants = useCallback(async (page, perPage, field, term, range) => {
    try {
      setLoading(true);

      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("page", page);
        url.searchParams.set("limit", perPage);
        window.history.replaceState(null, "", url.toString());
      }

      const params = { per_page: perPage, page };
      
      if (field && term?.trim()) {
        params.search_by = field;
        params.search_value = term.trim();
      }
      
      if (range?.start) params.from_date = range.start;
      if (range?.end) params.to_date = range.end;

      const response = await overdueApplicantService.getOverdueApplicants(params);

      if (response?.data) {
        setOverdueApplicants(
          response.data.map((item, index) => ({
            ...item,
            srNo: (page - 1) * perPage + index + 1,
            call: true,
            adjustment: "Adjustment",
            demandNotice: "Send Notice",
            sreAssignDate: item.last_collection_date
              ? formatDate(item.last_collection_date)
              : "N/A",
          }))
        );
        setTotalCount(response.pagination?.total ?? response.data.length);
        setTotalPages(response.pagination?.total_pages ?? 1);
      } else {
        setOverdueApplicants([]);
        setTotalCount(0);
        setTotalPages(0);
      }
    } catch (err) {
      console.error("Error fetching overdue applicants:", err);
      setOverdueApplicants([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverdueApplicants(currentPage, itemsPerPage, searchField, searchTerm, dateRange);
  }, [currentPage, itemsPerPage, searchField, searchTerm, dateRange, fetchOverdueApplicants]);

  const handleItemsPerPageChange = (newLimit) => {
    setItemsPerPage(newLimit);
    setCurrentPage(1);
  };

  const handleAdvancedSearch = ({ field, term }) => {
    setSearchField(field || "");
    setSearchTerm(term || "");
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchField("");
    setSearchTerm("");
    setDateRange({ start: "", end: "" });
    setCurrentPage(1);
  };

  const handleExport = async () => {
    if (overdueApplicants.length === 0) {
      await Swal.fire({
        title: "No Data to Export",
        text: "There is no overdue applicant data to export.",
        icon: "warning",
        confirmButtonColor: "#10b981",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
      return;
    }

    const result = await Swal.fire({
      title: "Export Overdue Applicants?",
      text: "This will export all overdue applicant data with current filters.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#10b981",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Export CSV",
      cancelButtonText: "Cancel",
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });

    if (!result.isConfirmed) return;

    try {
      setExporting(true);

      const safeFloat = (val) => {
        const n = parseFloat(val);
        return isNaN(n) ? 0 : n;
      };

      const headers = [
        "SR No", "Loan No", "Total Applications", "Name", "Phone No", "Email",
        "Transaction Date", "Due Date",
        "Sanction Amount", "ROI (%)", "Tenure (Days)",
        "Ledger Balance", "Total Collection", "Last Collection Date",
        "Normal Interest", "Penal Interest", "Penalty",
        "Total Overdue Amount", "Days Overdue", "Legal status"
      ];

      const dataRows = overdueApplicants.map((item, index) => {
        const overdueDetails = item.overdue_details?.overdue ?? {};

        const normalInterestTotal =
          safeFloat(overdueDetails.normal_interest_before) +
          safeFloat(overdueDetails.normal_interest_after);

        const penalInterestTotal =
          safeFloat(overdueDetails.penal_interest_before) +
          safeFloat(overdueDetails.penal_interest_after);

        const penaltyTotal =
          safeFloat(overdueDetails.penalty_before) +
          safeFloat(overdueDetails.penalty_after);

        const rawTotalDue = overdueDetails.total_due != null
          ? overdueDetails.total_due
          : item.overdueAmt ?? 0;
        const totalOverdueAmount = Number(Number(rawTotalDue).toFixed(2));

        const daysOverdue = item.overdue_display_days != null && item.overdue_display_days > 0
          ? item.overdue_display_days
          : item.overduedays ?? 0;

        const transactionDate = item.transactionDate || 'N/A';
        const dueDate = item.dueDate || 'N/A';

        return [
          index + 1,
          item.loanNo || 'N/A',
          item.total_applications,
          item.name || 'N/A',
          item.phoneNo || 'N/A',
          item.email || 'N/A',
          transactionDate,
          dueDate,
          Number(safeFloat(item.approved_amount).toFixed(2)),
          `'${item.roi || '0'}%`,
          item.tenure || 'N/A',
          Number(safeFloat(item.balance).toFixed(2)),
          Number(safeFloat(item.upiPayments).toFixed(2)),
          item.last_collection_date || 'N/A',
          Number(normalInterestTotal.toFixed(2)),
          Number(penalInterestTotal.toFixed(2)),
          Number(penaltyTotal.toFixed(2)),
          totalOverdueAmount,
          daysOverdue,
          item.status,
        ];
      });

      exportToExcel(
        [headers, ...dataRows],
        `overdue-applicants-${new Date().toISOString().split("T")[0]}.csv`
      );

      await Swal.fire({
        title: "Export Successful!",
        text: "Overdue applicant data has been exported as CSV.",
        icon: "success",
        confirmButtonColor: "#10b981",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } catch (err) {
      console.error("Export error:", err);
      await Swal.fire({
        title: "Export Failed!",
        text: "Failed to export data. Please try again.",
        icon: "error",
        confirmButtonColor: "#ef4444",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } finally {
      setExporting(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Handle Overdue Offer Export
  // ---------------------------------------------------------------------------
  const handleOfferExport = async () => {
    try {
      const result = await Swal.fire({
        title: "Export Overdue Offers?",
        text: "This will export all overdue offer data.",
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#10b981",
        cancelButtonColor: "#6b7280",
        confirmButtonText: "Export",
        cancelButtonText: "Cancel",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });

      if (!result.isConfirmed) return;

      setOfferExporting(true);

      const offersData = await overdueApplicantService.getOverdueOffers({});

      if (!offersData || offersData.length === 0) {
        await Swal.fire({
          title: "No Data to Export",
          text: "There is no overdue offer data to export.",
          icon: "warning",
          confirmButtonColor: "#10b981",
          background: isDark ? "#1f2937" : "#ffffff",
          color: isDark ? "#f9fafb" : "#111827",
        });
        setOfferExporting(false);
        return;
      }

      const headers = [
        "Loan No",
        "CRN No",
        "Name",
        "Phone",
        "Email",
        "Alternate Email",
        "Official Email",
        "Sanctioned Amount",
        "ROI",
        "Tenure",
        "Processing Fee",
        "GST",
        "Transaction Date",
        "Due Date",
        "Disburse Amount",
        "Ledger Balance",
        "Principal Amount",
        "Last Collection Date",
        "Total Collection Amount",
        "Overdue Days",
        "Outstanding",
        "Savings",
        "Settlement Amount"
      ];

      const dataRows = offersData.map((item) => [
        item.loan_no || 'N/A',
        item.crn_no || 'N/A',
        item.name || 'N/A',
        item.phone || 'N/A',
        item.email || 'N/A',
        item.alternate_email || 'N/A',
        item.official_email || 'N/A',
        item.sanctioned_amount || 0,
        item.roi || 0,
        item.tenure || 'N/A',
        item.processing_fee || 0,
        item.gst || 0,
        item.transaction_date || 'N/A',
        item.due_date || 'N/A',
        item.disburse_amount || 0,
        item.ledger_balance || 0,
        item.principal_amount || 0,
        item.last_collection_date || 'N/A',
        item.total_collection_amount || 0,
        item.overdue_days || 0,
        item.outstanding || 0,
        item.savings || 0,
        item.settlement_amount || 0
      ]);

      exportToExcel(
        [headers, ...dataRows],
        `overdue-offers-${new Date().toISOString().split("T")[0]}.csv`
      );

      await Swal.fire({
        title: "Export Successful!",
        text: `Successfully exported ${offersData.length} overdue offer records.`,
        icon: "success",
        confirmButtonColor: "#10b981",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } catch (error) {
      console.error("Offer Export error:", error);
      await Swal.fire({
        title: "Export Failed!",
        text: error?.message || "Failed to export overdue offer data. Please try again.",
        icon: "error",
        confirmButtonColor: "#ef4444",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } finally {
      setOfferExporting(false);
    }
  };

  const handleAdjustmentClick = (applicant) => {
    setSelectedApplicantForAdjustment(applicant);
    setShowAdjustmentModal(true);
  };

  const handleAdjustmentSubmit = async () => {
    try {
      await Swal.fire({
        title: "Adjustment Submitted!",
        text: "Adjustment has been submitted successfully.",
        icon: "success",
        confirmButtonColor: "#10b981",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
      fetchOverdueApplicants(currentPage, itemsPerPage, searchField, searchTerm, dateRange);
    } catch (error) {
      console.error("Adjustment error:", error);
      await Swal.fire({
        title: "Adjustment Failed!",
        text: error.message || "Failed to submit adjustment.",
        icon: "error",
        confirmButtonColor: "#ef4444",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } finally {
      setShowAdjustmentModal(false);
      setSelectedApplicantForAdjustment(null);
    }
  };

  const handleOverdueAmountClick = (applicant) => {
    setSelectedApplicantForOverdue(applicant);
    setShowOverdueModal(true);
  };

  const handleSendNotice = async (applicant) => {
    const result = await Swal.fire({
      title: "Send Demand Notice?",
      text: `Are you sure you want to send demand notice to ${applicant.name}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#10b981",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Send",
      cancelButtonText: "Cancel",
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });

    if (!result.isConfirmed) return;

    const toastId = toast.loading("Sending demand notice...", {
      style: {
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      },
    });

    try {
      const applicationId = applicant.application_id || applicant.id;
      const response = await overdueApplicantService.sendDemandNotice(applicationId);
      toast.success(response?.message || "Demand Notice sent successfully", { id: toastId });
    } catch (error) {
      toast.error(error?.message || "Failed to send demand notice", { id: toastId, duration: 5000 });
    }
  };

  const handleView = async (applicant) => {
    try {
      setLoading(true);
      const response = await ledgerAPI.getLedgerDetails(applicant.application_id);
      
      if (response && response.status) {
        setSelectedApplicantForLedger({
          ...applicant,
          ledgerDetails: response  
        });
        setShowLedgerModal(true);
      } else {
        throw new Error("Failed to fetch transaction details");
      }
    } catch (err) {
      console.error("Error fetching transaction details:", err);
      await Swal.fire({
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

  const handleChargeICICI = (applicant) => {
    setSelectedApplicantForCharge(applicant);
    setShowChargeICICIModal(true);
  };

  const handleChargeSubmit = async () => {
    try {
      fetchOverdueApplicants(currentPage, itemsPerPage, searchField, searchTerm, dateRange);
      await Swal.fire({
        title: "Success",
        text: "Charge scheduled successfully",
        icon: "success",
        confirmButtonColor: isDark ? "#10b981" : "#059669",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } catch (error) {
      console.error("Charge error:", error);
    }
  };

  const handleSREAssign = async (applicant) => {
    const result = await Swal.fire({
      title: "Assign to Agency?",
      text: `Assign ${applicant.name} to collection agency?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#10b981",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Assign",
      cancelButtonText: "Cancel",
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });

    if (!result.isConfirmed) return;

    const loadingToast = toast.loading('Assigning to agency...', {
      style: {
        background: isDark ? '#1f2937' : '#ffffff',
        color: isDark ? '#f9fafb' : '#111827',
      },
    });

    try {
      const response = await overdueApplicantService.assignToAgency(applicant.application_id);

      if (response?.success) {
        toast.dismiss(loadingToast);
        toast.success(response.message || "Assigned to agency successfully", {
          duration: 3000,
          position: 'top-right',
          style: {
            background: isDark ? '#1f2937' : '#ffffff',
            color: isDark ? '#f9fafb' : '#111827',
            border: isDark ? '1px solid #10b981' : '1px solid #10b981',
          },
        });
        fetchOverdueApplicants(currentPage, itemsPerPage, searchField, searchTerm, dateRange);
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error(error.message || "Failed to assign to agency", {
        duration: 4000,
        position: 'top-right',
        style: {
          background: isDark ? '#1f2937' : '#ffffff',
          color: isDark ? '#f9fafb' : '#111827',
          border: isDark ? '1px solid #ef4444' : '1px solid #ef4444',
        },
      });
    }
  };

  const handleBalanceUpdate = () => {
    setShowLedgerModal(false);
    setSelectedApplicantForLedger(null);
  };

  if (loading && overdueApplicants.length === 0) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? "bg-gray-900" : "bg-emerald-50/30"}`}>
        <div className="text-center">
          <RefreshCw className={`w-8 h-8 animate-spin mx-auto mb-4 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
          <p className={`text-lg font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
            Loading overdue applicants...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-gray-900" : "bg-neutral-300"}`}>
      <div className="p-0 md:p-4">
        <div className="mb-8"> 

          {/* Header row */}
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
              <h1
                className={`text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r truncate ${
                  isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
                } bg-clip-text text-transparent`}
              >
                Overdue Applicants ({totalCount})
              </h1>
            </div>

            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <button
                onClick={() => fetchOverdueApplicants(currentPage, itemsPerPage, searchField, searchTerm, dateRange)}
                disabled={loading}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <RefreshCw className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${loading ? "animate-spin" : ""}`} />
                <span className="text-xs sm:text-sm">Refresh</span>
              </button>

              <button
                onClick={handleExport}
                disabled={exporting || overdueApplicants.length === 0}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark ? "bg-green-600 hover:bg-green-700 text-white" : "bg-green-500 hover:bg-green-600 text-white"
                } ${exporting || overdueApplicants.length === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <Download className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${exporting ? "animate-spin" : ""}`} />
                <span className="text-xs sm:text-sm">{exporting ? "Exporting..." : "Export"}</span>
              </button>

              <button
                onClick={handleOfferExport}
                disabled={offerExporting}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-blue-500 hover:bg-blue-600 text-white"
                } ${offerExporting ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <FileSpreadsheet className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${offerExporting ? "animate-spin" : ""}`} />
                <span className="text-xs sm:text-sm">{offerExporting ? "Exporting..." : "Offer Export"}</span>
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="mb-6 md:grid md:grid-cols-2">
            <AdvancedSearchBar
              searchOptions={searchOptions}
              onSearch={handleAdvancedSearch}
              isDark={isDark}
              placeholder="Search overdue applicants..."
              buttonText="Search"
            />
          </div>

          {/* Active filter chips */}
          {(searchTerm || dateRange.start || dateRange.end) && (
            <div className={`mb-4 p-4 rounded-lg border ${isDark ? "bg-gray-800/50 border-emerald-600/30" : "bg-emerald-50/50 border-emerald-200"}`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  <span className={`text-sm font-medium ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                    Active Filters:
                  </span>
                  {searchTerm && (
                    <span className={`px-3 py-1 rounded-full text-sm ${isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"}`}>
                      {searchOptions.find((o) => o.value === searchField)?.label}: {searchTerm}
                    </span>
                  )}
                  {dateRange.start && (
                    <span className={`px-3 py-1 rounded-full text-sm ${isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"}`}>
                      From: {new Date(dateRange.start).toLocaleDateString("en-GB")}
                    </span>
                  )}
                  {dateRange.end && (
                    <span className={`px-3 py-1 rounded-full text-sm ${isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"}`}>
                      To: {new Date(dateRange.end).toLocaleDateString("en-GB")}
                    </span>
                  )}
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

        {/* Pagination */}
        {totalPages > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalCount}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={handleItemsPerPageChange}
            itemsPerPageOptions={[10, 20, 50, 100, 200, 500, 1000, 1200, 1300, 1500, 2000]}
          />
        )}

        {/* Table */}
        <OverdueApplicantTable
          paginatedApplicants={overdueApplicants}
          isDark={isDark}
          loading={loading}
          onAdjustment={handleAdjustmentClick}
          onRenew={() => {}}
          onSendNotice={handleSendNotice}
          onNoticeInfo={setSelectedApplicantForNotice}
          onOverdueAmountClick={handleOverdueAmountClick}
          onView={handleView}
          onChargeICICI={handleChargeICICI}
          onSREAssign={handleSREAssign}
        />
      </div>

      {/* Modals */}
      {selectedApplicantForNotice && (
        <DemandNoticeDetailsModal
          applicant={selectedApplicantForNotice}
          onClose={() => setSelectedApplicantForNotice(null)}
          isDark={isDark}
        />
      )}
      <AdjustmentModal
        isOpen={showAdjustmentModal}
        onClose={() => { setShowAdjustmentModal(false); setSelectedApplicantForAdjustment(null); }}
        applicant={selectedApplicantForAdjustment}
        isDark={isDark}
        onSubmit={handleAdjustmentSubmit}
      />
      <ChargeICICIModal
        isOpen={showChargeICICIModal}
        onClose={() => { setShowChargeICICIModal(false); setSelectedApplicantForCharge(null); }}
        applicant={selectedApplicantForCharge}
        isDark={isDark}
        onChargeSubmit={handleChargeSubmit}
      />
      <OverdueAmountModal
        isOpen={showOverdueModal}
        onClose={() => { setShowOverdueModal(false); setSelectedApplicantForOverdue(null); }}
        applicant={selectedApplicantForOverdue}
        isDark={isDark}
      />
      <CustomerTransactionDetails
        isOpen={showLedgerModal}
        onClose={() => { setShowLedgerModal(false); setSelectedApplicantForLedger(null); }}
        data={selectedApplicantForLedger}
        isDark={isDark}
        onUpdateBalance={handleBalanceUpdate}
      />
    </div>
  ); 
};

export default OverdueApplicantList;
