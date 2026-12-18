// app/crm/schedule-whatsapp/page.jsx
"use client";
import toast from "react-hot-toast";
import React, { useEffect, useState } from "react";
import { ArrowLeft, Download, RefreshCw, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import AdvancedSearchBar from "../AdvanceSearchBar";
import DateRangeFilter from "../DateRangeFilter";
import { exportToExcel } from "@/components/utils/exportutil";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { scheduleService, formatScheduleForUI } from "@/lib/services/ScheduleWhatsAppServices";
import Swal from "sweetalert2";
import ScheduleWhatsAppTable from "./ScheduleWhatsAppTable";

const ScheduleWhatsAppPage = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const [searchField, setSearchField] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });

  const [scheduleData, setScheduleData] = useState([]);
  const [isServerPaginated, setIsServerPaginated] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(220);
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200, 220]);

  // Selected items state
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedSender, setSelectedSender] = useState("ATD Money");

  const searchOptions = [
    { value: "user_name", label: "User Name" },
    { value: "user_phone", label: "User Phone" },
    { value: "application_id", label: "Application ID" },
  ];

  // Sender options
  const senderOptions = [
    { value: "ATD Money", label: "ATD Money" },
    { value: "wa_919218302779", label: "wa_919218302779" },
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

  const fetchScheduleData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await scheduleService.getScheduleData(buildApiParams());

      setScheduleData(response.data || []);
      setIsServerPaginated(Boolean(response.isServerPaginated));
      setTotalCount(response.pagination?.total || response.data.length || 0);
      setTotalPages(response.pagination?.total_pages || 1);

      // Clear selections when data changes
      setSelectedIds([]);

      if (!response.data?.length) {
        setError("No schedule data found with current filters");
      }
    } catch (err) {
      console.error("Fetch schedule error:", err);
      setScheduleData([]);
      setIsServerPaginated(false);
      setTotalCount(0);
      setTotalPages(0);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch schedule data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScheduleData();
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    if (currentPage === 1) {
      fetchScheduleData();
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

  // Selection handlers
  const handleSelect = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    const currentPageIds = currentPageRows.map(item => item.id);
    const allSelected = currentPageIds.every(id => selectedIds.includes(id));
    
    if (allSelected) {
      // Deselect all on current page
      setSelectedIds(prev => prev.filter(id => !currentPageIds.includes(id)));
    } else {
      // Select all on current page
      const newIds = [...selectedIds];
      currentPageIds.forEach(id => {
        if (!newIds.includes(id)) {
          newIds.push(id);
        }
      });
      setSelectedIds(newIds);
    }
  };

  // Send messages with sender selection
const handleSendMessages = async () => {
  if (selectedIds.length === 0) {
    toast.error("Please select at least one record to send");
    return;
  }

  // Show confirmation with sender details
  const result = await Swal.fire({
    title: "Send WhatsApp Messages?",
    html: `
      <div style="text-align: left;">
        <p style="margin-bottom: 10px;">
          <strong>Selected Records:</strong> ${selectedIds.length}
        </p>
        <p style="margin-bottom: 10px;">
          <strong>Sender ID:</strong> ${selectedSender}
        </p>
        <p style="color: #ef4444; margin-top: 10px; font-size: 14px;">
          ⚠️ This action will send WhatsApp messages to selected users.
        </p>
      </div>
    `,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#e11d48",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Yes, Send!",
    cancelButtonText: "Cancel",
    background: isDark ? "#1f2937" : "#ffffff",
    color: isDark ? "#f9fafb" : "#111827",
  });

  if (!result.isConfirmed) return;

  try {
    setSending(true);

    // Call the updated service with senderId and application IDs
    const response = await scheduleService.sendMessages(selectedSender, selectedIds);

    if (response?.success) {
      const processedCount = response.processed?.length || 0;
      const skippedCount = response.skipped?.length || 0;
      
      let message = `Successfully sent ${processedCount} WhatsApp message(s) using ${selectedSender}!`;
      if (skippedCount > 0) {
        message += `\n${skippedCount} application(s) were skipped.`;
      }
      
      await Swal.fire({
        title: "Success!",
        text: message,
        icon: "success",
        confirmButtonColor: "#10b981",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
      
      setSelectedIds([]);
      // Refresh data
      fetchScheduleData();
    } else {
      throw new Error(response?.message || "Failed to send messages");
    }
  } catch (err) {
    await Swal.fire({
      title: "Send Failed!",
      text: err.response?.data?.message || err.message || "Failed to send messages. Please try again.",
      icon: "error",
      confirmButtonColor: "#ef4444",
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });
  } finally {
    setSending(false);
  }
};

  // Export to Excel
  const handleExportToExcel = async () => {
    const result = await Swal.fire({
      title: "Export Schedule Data?",
      text: "This will export all schedule data with current filters.",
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

      const response = await scheduleService.exportScheduleData(exportParams);

      const exportData = Array.isArray(response.data) ? response.data : [];
      
      if (exportData.length === 0) {
        toast.error("No data to export");
        return;
      }

      const exportRows = exportData
        .map(formatScheduleForUI)
        .filter(Boolean);

      if (exportRows.length === 0) {
        toast.error("No data to export");
        return;
      }

      const headers = [
        "SN",
        "Application ID",
        "Transaction Date",
        "Due Date",
        "User Name",
        "User Phone",
        "Approved Amount",
      ];

      const dataRows = exportRows.map((item, index) => [
        index + 1,
        item.applicationId,
        item.transactionDate,
        item.dueDate,
        item.userName,
        item.userPhone,
        item.approvedAmountFormatted,
      ]);

      exportToExcel(
        [headers, ...dataRows],
        `schedule_whatsapp_${new Date().toISOString().split("T")[0]}`
      );

      toast.success("Schedule data exported successfully!");
    } catch (err) {
      await Swal.fire({
        title: "Export Failed!",
        text: err.response?.data?.message || err.message || "Failed to export schedule data. Please try again.",
        icon: "error",
        confirmButtonColor: "#ef4444",
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
    } finally {
      setExporting(false);
    }
  };

  // Calculate totals
  const totalAmount = scheduleData.reduce(
    (sum, item) => sum + (parseFloat(item.approvedAmount) || 0),
    0
  );

  const currentPageRows = isServerPaginated
    ? scheduleData
    : scheduleData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
      );
  const effectiveTotalCount = isServerPaginated ? totalCount : scheduleData.length;
  const effectiveTotalPages = isServerPaginated
    ? totalPages
    : Math.max(1, Math.ceil(scheduleData.length / itemsPerPage));

  if (loading && scheduleData.length === 0) {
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
            Loading schedule data...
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
                WhatsApp Sender ({effectiveTotalCount})
              </h1>
            </div>

            <div className="flex gap-2 w-full sm:w-auto flex-wrap">
              {selectedIds.length > 0 && (
                <>
                  {/* Sender ID Dropdown */}
                  <div className="relative">
                    <select
                      value={selectedSender}
                      onChange={(e) => setSelectedSender(e.target.value)}
                      className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium text-sm transition-all duration-200 appearance-none cursor-pointer ${
                        isDark
                          ? "bg-gray-700 hover:bg-gray-600 text-white border border-gray-600"
                          : "bg-gray-200 hover:bg-gray-300 text-gray-800 border border-gray-300"
                      }`}
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='${isDark ? '%239CA3AF' : '%234B5563'}' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
                        backgroundPosition: 'right 0.75rem center',
                        backgroundRepeat: 'no-repeat',
                        backgroundSize: '1.5em 1.5em',
                        paddingRight: '2.5rem'
                      }}
                    >
                      {senderOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Send Button - Rose color */}
                  <button
                    onClick={handleSendMessages}
                    disabled={sending}
                    className={`px-3 cursor-pointer sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                      isDark
                        ? "bg-rose-600 hover:bg-rose-700 text-white"
                        : "bg-rose-500 hover:bg-rose-600 text-white"
                    } ${sending ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <Send className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${sending ? "animate-pulse" : ""}`} />
                    <span className="text-xs sm:text-sm">
                      {sending ? "Sending..." : `Send (${selectedIds.length})`}
                    </span>
                  </button>
                </>
              )}

              <button
                onClick={fetchScheduleData}
                disabled={loading}
                className={`px-3 cursor-pointer sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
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
                disabled={exporting || scheduleData.length === 0}
                className={`px-3 cursor-pointer sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-green-500 hover:bg-green-600 text-white"
                } ${
                  exporting || scheduleData.length === 0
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

          {/* Selection Info with Sender Display */}
          {selectedIds.length > 0 && (
            <div
              className={`mb-4 p-3 rounded-lg border ${
                isDark
                  ? "bg-rose-900/20 border-rose-600/30"
                  : "bg-rose-50 border-rose-200"
              }`}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className={`text-sm font-medium ${isDark ? "text-rose-400" : "text-rose-600"}`}>
                    {selectedIds.length} record(s) selected
                  </span>
                  <span className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                    Sender: <strong className={isDark ? "text-white" : "text-gray-900"}>{selectedSender}</strong>
                  </span>
                </div>
                <button
                  onClick={() => setSelectedIds([])}
                  className={`text-sm px-3 py-1 rounded-lg transition-colors duration-200 ${
                    isDark
                      ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                      : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                  }`}
                >
                  Clear Selection
                </button>
              </div>
            </div>
          )}

          <DateRangeFilter isDark={isDark} onFilterChange={handleFilterChange} />

          <div className="mb-6 md:grid md:grid-cols-2">
            <AdvancedSearchBar
              searchOptions={searchOptions}
              onSearch={handleAdvancedSearch}
              isDark={isDark}
              placeholder="Search schedule data..."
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

          <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div
              className={`p-4 rounded-lg border ${
                isDark
                  ? "bg-gray-800/50 border-emerald-600/30"
                  : "bg-white border-emerald-200"
              }`}
            >
              <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                Total Records
              </p>
              <p className={`text-2xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                {effectiveTotalCount}
              </p>
            </div>
            <div
              className={`p-4 rounded-lg border ${
                isDark
                  ? "bg-rose-900/20 border-rose-600/30"
                  : "bg-rose-50 border-rose-200"
              }`}
            >
              <p className={`text-sm ${isDark ? "text-rose-400" : "text-rose-600"}`}>
                Selected
              </p>
              <p className={`text-2xl font-bold ${isDark ? "text-rose-400" : "text-rose-600"}`}>
                {selectedIds.length}
              </p>
            </div>
            <div
              className={`p-4 rounded-lg border ${
                isDark
                  ? "bg-gray-800/50 border-emerald-600/30"
                  : "bg-white border-emerald-200"
              }`}
            >
              <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                Total Amount
              </p>
              <p className={`text-2xl font-bold ${isDark ? "text-green-400" : "text-green-600"}`}>
                ₹{totalAmount.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </p>
            </div>
            <div
              className={`p-4 rounded-lg border ${
                isDark
                  ? "bg-gray-800/50 border-emerald-600/30"
                  : "bg-white border-emerald-200"
              }`}
            >
              <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                Sender ID
              </p>
              <p className={`text-xl font-semibold truncate ${isDark ? "text-blue-400" : "text-blue-600"}`}>
                {selectedIds.length > 0 ? selectedSender : "Not Selected"}
              </p>
            </div>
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

        <ScheduleWhatsAppTable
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
          selectedIds={selectedIds}
          onSelect={handleSelect}
          onSelectAll={handleSelectAll}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
          pageSizeOptions={pageSizeOptions}
        />
      </div>
    </div>
  );
};

export default ScheduleWhatsAppPage;