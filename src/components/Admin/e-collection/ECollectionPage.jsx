"use client";
import toast from "react-hot-toast";
import React, { useEffect, useState } from "react";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import AdvancedSearchBar from "../AdvanceSearchBar";
import DateRangeFilter from "../DateRangeFilter";
import { exportToExcel } from "@/components/utils/exportutil";
import ECollectionTable from "./ECollectionTable";
import { useThemeStore } from "@/lib/store/useThemeStore";
import {
  eCollectionReportingService,
  formatECollectionForUI,
} from "@/lib/services/ECollectionServices";
import Swal from "sweetalert2";

const ECollectionPage = () => {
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

  const [eCollectionData, setECollectionData] = useState([]);
  const [isServerPaginated, setIsServerPaginated] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);

  const searchOptions = [
    { value: "name", label: "Name" },
    { value: "loan_no", label: "Loan No" },
    { value: "crnno", label: "CRN No" },
    { value: "transaction_no", label: "Transaction UTR" },
    { value: "amount", label: "Amount" },
    { value: "payment_date", label: "Payment Date" },
  ];

  const buildApiParams = () => {
    const params = {
      page: currentPage,
      per_page: itemsPerPage,
    };

    if (searchField && searchTerm.trim()) {
      params.searchby = searchField;
      params.searchvalue = searchTerm.trim();
    }

    if (dateRange.start) {
      params.date_from = dateRange.start;
    }

    if (dateRange.end) {
      params.date_to = dateRange.end;
    }

    return params;
  };

  const fetchECollectionData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await eCollectionReportingService.getECollectionData(
        buildApiParams()
      );

      setECollectionData(response.data || []);
      setIsServerPaginated(Boolean(response.isServerPaginated));
      setTotalCount(response.pagination?.total || response.data.length || 0);
      setTotalPages(response.pagination?.total_pages || 1);

      if (!response.data?.length) {
        setError("No e-collection data found with current filters");
      }
    } catch (err) {
      console.error("Fetch e-collection error:", err);
      setECollectionData([]);
      setIsServerPaginated(false);
      setTotalCount(0);
      setTotalPages(0);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch e-collection data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchECollectionData();
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    if (currentPage === 1) {
      fetchECollectionData();
    } else {
      setCurrentPage(1);
    }
  }, [searchField, searchTerm, dateRange]);

  const handlePageSizeChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1);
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

  const handleFilterChange = (filters) => {
    setDateRange(filters.dateRange || { start: "", end: "" });
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchField("");
    setSearchTerm("");
    setDateRange({ start: "", end: "" });
    setCurrentPage(1);
  };

  const handleExportToExcel = async () => {
    const result = await Swal.fire({
      title: "Export E-Collection?",
      text: "This will export all e-collection records with current filters.",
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
      delete exportParams.page;
      delete exportParams.per_page;

      const response = await eCollectionReportingService.exportECollection(exportParams);

      if (!response?.success) {
        throw new Error(response?.message || "Failed to export e-collection data");
      }

      const exportRows = (response.data || [])
        .map(formatECollectionForUI)
        .filter(Boolean);

      const headers = [
        "SN",
        "Collection Date",
        "CRN No",
        "Loan No",
        "Customer Name",
        "Transaction Mode",
        "Transaction UTR",
        "Transaction Remarks",
        "Client A/c No",
        "Collection Amount",
        "Payer Name",
        "Payer A/C No",
        "Payer Bank IFSC",
        "Bank Transaction No",
        "Status",
      ];

      const dataRows = exportRows.map((item, index) => [
        index + 1,
        item.collectionDate,
        item.crnNo,
        item.loanNo,
        item.name,
        item.transactionMode,
        item.transactionUTR,
        item.transactionRemarks,
        item.clientAcNo,
        item.collectionAmount,
        item.payerName,
        item.payerAcNo,
        item.payerBankIFSC,
        item.bankTransactionNo,
        item.status,
      ]);

      exportToExcel(
        [headers, ...dataRows],
        `e_collection_${new Date().toISOString().split("T")[0]}`
      );

      toast.success("E-collection exported successfully!");
    } catch (err) {
      await Swal.fire({
        title: "Export Failed!",
        text:
          err.response?.data?.message ||
          err.message ||
          "Failed to export e-collection data. Please try again.",
        icon: "error",
        confirmButtonColor: "#ef4444",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } finally {
      setExporting(false);
    }
  };

  const totalAmount = eCollectionData.reduce(
    (sum, item) => sum + (item.collectionAmount || 0),
    0
  );
  const currentPageRows = isServerPaginated
    ? eCollectionData
    : eCollectionData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
      );
  const effectiveTotalCount = isServerPaginated ? totalCount : eCollectionData.length;
  const effectiveTotalPages = isServerPaginated
    ? totalPages
    : Math.max(1, Math.ceil(eCollectionData.length / itemsPerPage));

  if (loading && eCollectionData.length === 0) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          isDark ? "bg-gray-900" : "bg-neutral-300"
        }`}
      >
        <div className="text-center">
          <RefreshCw
            className={`w-8 h-8 animate-spin mx-auto mb-4 ${
              isDark ? "text-emerald-400" : "text-emerald-600"
            }`}
          />
          <p
            className={`text-lg font-medium ${
              isDark ? "text-gray-300" : "text-gray-700"
            }`}
          >
            Loading e-collection data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? "bg-gray-900" : "bg-neutral-300"
      }`}
    >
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
                <ArrowLeft
                  className={`w-4 h-4 sm:w-5 sm:h-5 ${
                    isDark ? "text-emerald-400" : "text-emerald-600"
                  }`}
                />
              </button>
              <h1
                className={`text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r truncate ${
                  isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
                } bg-clip-text text-transparent`}
              >
                E-Collection Report ({effectiveTotalCount})
              </h1>
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={fetchECollectionData}
                disabled={loading}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark
                    ? "bg-gray-700 hover:bg-gray-600 text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                    loading ? "animate-spin" : ""
                  }`}
                />
                <span className="text-xs sm:text-sm">Refresh</span>
              </button>

              <button
                onClick={handleExportToExcel}
                disabled={exporting || eCollectionData.length === 0}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-green-500 hover:bg-green-600 text-white"
                } ${
                  exporting || eCollectionData.length === 0
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
              >
                <Download
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                    exporting ? "animate-spin" : ""
                  }`}
                />
                <span className="text-xs sm:text-sm">
                  {exporting ? "Exporting..." : "Export"}
                </span>
              </button>
            </div>
          </div>

          <DateRangeFilter isDark={isDark} onFilterChange={handleFilterChange} />

          <div className="mb-6 md:grid md:grid-cols-2">
            <AdvancedSearchBar
              searchOptions={searchOptions}
              onSearch={handleAdvancedSearch}
              isDark={isDark}
              placeholder="Search e-collection data..."
              buttonText="Search"
            />
          </div>

          {(searchTerm || dateRange.start || dateRange.end) && (
            <div
              className={`mb-4 p-4 rounded-lg border ${
                isDark
                  ? "bg-gray-800/50 border-emerald-600/30"
                  : "bg-emerald-50/50 border-emerald-200"
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  <span
                    className={`text-sm font-medium ${
                      isDark ? "text-emerald-400" : "text-emerald-600"
                    }`}
                  >
                    Active Filters:
                  </span>
                  {searchTerm && (
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        isDark
                          ? "bg-emerald-900/30 text-emerald-300"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {searchOptions.find((opt) => opt.value === searchField)?.label}:{" "}
                      {searchTerm}
                    </span>
                  )}
                  {dateRange.start && (
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        isDark
                          ? "bg-emerald-900/30 text-emerald-300"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      From: {new Date(dateRange.start).toLocaleDateString("en-GB")}
                    </span>
                  )}
                  {dateRange.end && (
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        isDark
                          ? "bg-emerald-900/30 text-emerald-300"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      To: {new Date(dateRange.end).toLocaleDateString("en-GB")}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm font-medium ${
                      isDark ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    Showing {currentPageRows.length} of {effectiveTotalCount}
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

          <div className="mb-4">
            <p
              className={`text-lg font-semibold ${
                isDark ? "text-emerald-400" : "text-emerald-600"
              }`}
            >
              Total Amount: Rs. {totalAmount.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>

          {error && (
            <div
              className={`mb-4 p-4 rounded-lg border ${
                isDark
                  ? "bg-red-900/20 border-red-700 text-red-300"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              {error}
            </div>
          )}
        </div>

        <ECollectionTable
          paginatedECollectionData={currentPageRows.map((item, index) => ({
            ...item,
            sn: (currentPage - 1) * itemsPerPage + index + 1,
          }))}
          filteredECollectionData={eCollectionData}
          totalItems={effectiveTotalCount}
          currentPage={currentPage}
          totalPages={effectiveTotalPages}
          itemsPerPage={itemsPerPage}
          isDark={isDark}
          loading={loading}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
          pageSizeOptions={pageSizeOptions}
        />
      </div>
    </div>
  );
};

export default ECollectionPage;
