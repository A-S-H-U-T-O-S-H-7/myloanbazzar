// app/crm/voice-call-logs/page.jsx
"use client";
import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { voiceCallLogAPI, formatCallLogForUI } from "@/lib/services/voiceCallLogService";
import VoiceCallLogTable from "./VoiceCallLogTable";
import VoiceCallLogViewModal from "./VoiceCallLogViewModal";
import AdvancedSearchBar from "../AdvanceSearchBar";
import DateFilter from "../DateFilter";

const SEARCH_OPTIONS = [
  { value: "loan_id", label: "Loan ID" },
  { value: "name", label: "Name" },
  { value: "phone", label: "Phone" },
  {
    value: "status",
    label: "Status",
    options: [
      { value: "Contacted", label: "Contacted" },
      { value: "Not Contacted", label: "Not Contacted" },
      { value: "Failed", label: "Failed" },
      { value: "In Progress", label: "In Progress" },
      { value: "Completed", label: "Completed" },
    ],
  },
];

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100, 150, 200];

const VoiceCallLogs = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);

  const [searchField, setSearchField] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });

  const [viewingCall, setViewingCall] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);

  const [calls, setCalls] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchCallLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        per_page: itemsPerPage,
        page: currentPage,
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

      const response = await voiceCallLogAPI.getCallLogs(params);

      if (response?.status) {
        const formatted = (response.data || []).map(formatCallLogForUI);
        setCalls(formatted);
        setTotalCount(response.pagination?.total ?? formatted.length);
        setTotalPages(response.pagination?.total_pages ?? (formatted.length ? 1 : 0));
        if (formatted.length === 0) {
          toast("No call logs found", { icon: "ℹ️" });
        }
      } else {
        setCalls([]);
        setTotalCount(0);
        setTotalPages(0);
        toast.error("No call logs found");
      }
    } catch (error) {
      console.error("Failed to fetch call logs:", error);
      setCalls([]);
      setTotalCount(0);
      setTotalPages(0);
      toast.error("Failed to load call logs");
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, searchField, searchTerm, dateRange]);

  useEffect(() => {
    fetchCallLogs();
  }, [fetchCallLogs]);

  const handleSearch = ({ field, term }) => {
    if (!field || !term?.trim()) {
      setSearchField("");
      setSearchTerm("");
      setCurrentPage(1);
      return;
    }

    setSearchField(field);
    setSearchTerm(term.trim());
    setCurrentPage(1);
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

  const handlePageSizeChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleViewCallLog = async (call) => {
    setViewingCall(call);
    setIsViewModalOpen(true);
    setViewLoading(true);

    try {
      const idToFetch = call.recordingId || call.id;
      if (idToFetch) {
        const response = await voiceCallLogAPI.getCallLog(idToFetch);
        if (response?.success) {
          setViewingCall({ ...call, ...response.data });
        }
      }
    } catch (error) {
      console.error("Error fetching call details:", error);
      // Keep showing the data we already have rather than blocking the modal
    } finally {
      setViewLoading(false);
    }
  };

  const hasActiveFilters = Boolean(searchTerm || dateRange.start || dateRange.end);

  if (loading && calls.length === 0) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? "bg-gray-900" : "bg-emerald-50/30"}`}>
        <div className="text-center">
          <RefreshCw className={`w-8 h-8 animate-spin mx-auto mb-4 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
          <p className={`text-lg font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>Loading call logs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-gray-900" : "bg-gray-50"}`}>
      <div className="p-0 md:p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => router.back()}
                aria-label="Go back"
                className={`p-2.5 sm:p-3 rounded-xl transition-colors flex-shrink-0 ${
                  isDark
                    ? "hover:bg-gray-800 bg-gray-800/50 border border-emerald-600/30"
                    : "hover:bg-emerald-50 bg-white border border-emerald-200"
                }`}
              >
                <ArrowLeft className={`w-4 h-4 sm:w-5 sm:h-5 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
              </button>
              <h1
                className={`text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r truncate bg-clip-text text-transparent ${
                  isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
                }`}
              >
                Voice Call Logs ({totalCount})
              </h1>
            </div>

            <button
              type="button"
              onClick={fetchCallLogs}
              disabled={loading}
              className={`px-4 py-2 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                isDark ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-white hover:bg-gray-100 text-gray-800 border border-gray-200"
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              <span className="text-sm">Refresh</span>
            </button>
          </div>

          <DateFilter
            isDark={isDark}
            onFilterChange={handleDateFilter}
            dateField="start_time"
            showSourceFilter={false}
            buttonLabels={{ apply: "Apply", clear: "Clear" }}
          />

          <div className="mb-6 md:grid md:grid-cols-2">
            <AdvancedSearchBar
              searchOptions={SEARCH_OPTIONS}
              onSearch={handleSearch}
              isDark={isDark}
              placeholder="Search call logs..."
              buttonText="Search"
            />
          </div>

          {hasActiveFilters && (
            <div className={`mb-4 p-4 rounded-xl border ${isDark ? "bg-gray-800/50 border-emerald-600/30" : "bg-emerald-50/60 border-emerald-200"}`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  <span className={`text-sm font-medium ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                    Active filters:
                  </span>
                  {searchTerm && (
                    <span className={`px-3 py-1 rounded-full text-sm ${isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"}`}>
                      {SEARCH_OPTIONS.find((opt) => opt.value === searchField)?.label}: {searchTerm}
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
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                    {totalCount} matching call log{totalCount === 1 ? "" : "s"}
                  </span>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className={`text-sm px-4 py-2 rounded-lg transition-colors ${
                      isDark ? "bg-gray-700 hover:bg-gray-600 text-gray-300" : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                    }`}
                  >
                    Clear all
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <VoiceCallLogTable
          calls={calls}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalCount}
          itemsPerPage={itemsPerPage}
          isDark={isDark}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          onView={handleViewCallLog}
          loading={loading}
        />

        <VoiceCallLogViewModal
          isOpen={isViewModalOpen}
          onClose={() => {
            setIsViewModalOpen(false);
            setViewingCall(null);
          }}
          call={viewingCall}
          isDark={isDark}
          loading={viewLoading}
        />
      </div>
    </div>
  );
};

export default VoiceCallLogs;
