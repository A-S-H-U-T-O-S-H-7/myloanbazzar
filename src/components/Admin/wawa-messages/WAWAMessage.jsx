// app/crm/wawa-messages/page.jsx
"use client";
import toast from "react-hot-toast";
import React, { useEffect, useState } from "react";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import AdvancedSearchBar from "../AdvanceSearchBar";
import DateRangeFilter from "../DateRangeFilter";
import { exportToExcel } from "@/components/utils/exportutil";
import WAWAMessagesTable from "./WAWAMessagesTable";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { wawaService, formatWAWAMessageForUI } from "@/lib/services/WAWAServices";
import Swal from "sweetalert2";

const WAWAMessagesPage = () => {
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
  const [statusFilter, setStatusFilter] = useState("All");

  const [wawaData, setWawaData] = useState([]);
  const [isServerPaginated, setIsServerPaginated] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200, 500, 1000, 1500,2000]);

  const searchOptions = [
    { value: "user_name", label: "User Name" },
    { value: "user_phone", label: "User Phone" },
    { value: "template_name", label: "Template Name" },
    { value: "status", label: "Status" },
  ];

  const statusOptions = ["All", "Delivered", "Failed", "Undeliverable", "Read"];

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

    if (statusFilter !== "All") {
      params.status = statusFilter.toLowerCase();
    }

    return params;
  };

  const fetchWAWAData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await wawaService.getWAWAMessages(buildApiParams());

      setWawaData(response.data || []);
      setIsServerPaginated(Boolean(response.isServerPaginated));
      setTotalCount(response.pagination?.total || response.data.length || 0);
      setTotalPages(response.pagination?.total_pages || 1);

      if (!response.data?.length) {
        setError("No WAWA messages found with current filters");
      }
    } catch (err) {
      console.error("Fetch WAWA messages error:", err);
      setWawaData([]);
      setIsServerPaginated(false);
      setTotalCount(0);
      setTotalPages(0);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch WAWA messages. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWAWAData();
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    if (currentPage === 1) {
      fetchWAWAData();
    } else {
      setCurrentPage(1);
    }
  }, [searchField, searchTerm, dateRange, statusFilter]);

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

  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchField("");
    setSearchTerm("");
    setDateRange({ start: "", end: "" });
    setStatusFilter("All");
    setCurrentPage(1);
  };

  const handleExportToExcel = async () => {
    const result = await Swal.fire({
      title: "Export WAWA Messages?",
      text: "This will export all WAWA messages with current filters.",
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

      const response = await wawaService.exportWAWAMessages(exportParams);

      // Ensure we have an array
      const exportData = Array.isArray(response.data) ? response.data : [];
      
      if (exportData.length === 0) {
        toast.error("No data to export");
        return;
      }

      const exportRows = exportData
        .map(formatWAWAMessageForUI)
        .filter(Boolean);

      if (exportRows.length === 0) {
        toast.error("No data to export");
        return;
      }

      const headers = [
        "SN",
        "User Name",
        "User Phone",
        "Channel",
        "Message Type",
        "Template Name",
        "Var 1 (Customer Name)",
        "Var 2 (Amount)",
        "Var 3 (Due Amount)",
        "Var 4 (Interest)",
        "Var 5 (Due Date)",
        "Status",
        "Sent At",
        "Delivered At",
        "Read At",
        "Message Created At",
      ];

      const dataRows = exportRows.map((item, index) => [
        index + 1,
        item.userName,
        item.userPhone,
        item.channel,
        item.messageType,
        item.templateName,
        item.variables?.["1"] || "N/A",
        item.variables?.["2"] || "N/A",
        item.variables?.["3"] || "N/A",
        item.variables?.["4"] || "N/A",
        item.variables?.["5"] || "N/A",
        item.status,
        item.sentAt,
        item.deliveredAt,
        item.readAt,
        item.messageCreatedAt,
      ]);

      exportToExcel(
        [headers, ...dataRows],
        `wawa_messages_${new Date().toISOString().split("T")[0]}`
      );

      toast.success("WAWA messages exported successfully!");
    } catch (err) {
      await Swal.fire({
        title: "Export Failed!",
        text:
          err.response?.data?.message ||
          err.message ||
          "Failed to export WAWA messages. Please try again.",
        icon: "error",
        confirmButtonColor: "#ef4444",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } finally {
      setExporting(false);
    }
  };

  // Status breakdown
  const statusCounts = wawaData.reduce((acc, item) => {
    const status = item.status?.toLowerCase() || "unknown";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});

  const currentPageRows = isServerPaginated
    ? wawaData
    : wawaData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
      );
  const effectiveTotalCount = isServerPaginated ? totalCount : wawaData.length;
  const effectiveTotalPages = isServerPaginated
    ? totalPages
    : Math.max(1, Math.ceil(wawaData.length / itemsPerPage));

  if (loading && wawaData.length === 0) {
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
            Loading WAWA messages...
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
                WAWA Messages ({effectiveTotalCount})
              </h1>
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={fetchWAWAData}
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
                disabled={exporting || wawaData.length === 0}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-green-500 hover:bg-green-600 text-white"
                } ${
                  exporting || wawaData.length === 0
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

          {/* Status Filter Quick Actions */}
          <div className="mb-4 flex flex-wrap gap-2">
            {statusOptions.map((status) => {
              const count = status === "All" 
                ? wawaData.length 
                : statusCounts[status.toLowerCase()] || 0;
              
              const isActive = statusFilter === status;
              
              let colorClass = "";
              if (status === "All") {
                colorClass = isDark
                  ? "bg-gray-700 hover:bg-gray-600 text-white"
                  : "bg-gray-200 hover:bg-gray-300 text-gray-800";
              } else if (status === "Delivered") {
                colorClass = isDark
                  ? "bg-green-900/50 hover:bg-green-800/50 text-green-300 border border-green-700"
                  : "bg-green-100 hover:bg-green-200 text-green-800 border border-green-300";
              } else if (status === "Failed") {
                colorClass = isDark
                  ? "bg-red-900/50 hover:bg-red-800/50 text-red-300 border border-red-700"
                  : "bg-red-100 hover:bg-red-200 text-red-800 border border-red-300";
              } else if (status === "Undeliverable") {
                colorClass = isDark
                  ? "bg-yellow-900/50 hover:bg-yellow-800/50 text-yellow-300 border border-yellow-700"
                  : "bg-yellow-100 hover:bg-yellow-200 text-yellow-800 border border-yellow-300";
              } else if (status === "Read") {
                colorClass = isDark
                  ? "bg-blue-900/50 hover:bg-blue-800/50 text-blue-300 border border-blue-700"
                  : "bg-blue-100 hover:bg-blue-200 text-blue-800 border border-blue-300";
              }

              return (
                <button
                  key={status}
                  onClick={() => handleStatusFilter(status)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive ? "ring-2 ring-offset-2 ring-emerald-500 scale-105" : ""
                  } ${colorClass}`}
                >
                  {status} ({count})
                </button>
              );
            })}
          </div>

          <DateRangeFilter isDark={isDark} onFilterChange={handleFilterChange} />

          <div className="mb-6 md:grid md:grid-cols-2">
            <AdvancedSearchBar
              searchOptions={searchOptions}
              onSearch={handleAdvancedSearch}
              isDark={isDark}
              placeholder="Search WAWA messages..."
              buttonText="Search"
            />
          </div>

          {(searchTerm || dateRange.start || dateRange.end || statusFilter !== "All") && (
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
                  {statusFilter !== "All" && (
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        isDark
                          ? "bg-emerald-900/30 text-emerald-300"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      Status: {statusFilter}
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

        <WAWAMessagesTable
          paginatedData={currentPageRows.map((item, index) => ({
            ...item,
            sn: (currentPage - 1) * itemsPerPage + index + 1,
          }))}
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

export default WAWAMessagesPage;