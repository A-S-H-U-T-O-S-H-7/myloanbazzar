"use client";
import React, { useCallback, useEffect, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import RegisteredAppTable from "./RegisteredAppTable";
import DateFilter from "../DateFilter";
import SearchBar from "../SearchBar";
import { useRouter } from "next/navigation";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { formatRegisteredFromAppForUI, registeredFromAppAPI } from "@/lib/services/RegisteredFromAppServices";

const RegisteredFromAppPage = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [downloadedAppData, setDownloadedAppData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);

  const fetchRegisteredFromAppData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // Build params correctly
      const params = {
        page: currentPage,
        per_page: itemsPerPage,
      };
      
      // Only add search if it has value
      if (searchTerm?.trim()) {
        params.search = searchTerm.trim();
      }
      
      // Only add dates if they exist - using correct parameter names
      if (dateRange.start) {
        params.start_date = dateRange.start;
      }
      if (dateRange.end) {
        params.end_date = dateRange.end;
      }

      const response = await registeredFromAppAPI.getRegisteredFromApp(params);
      
      // Check if response has data property
      const responseData = response?.data?.data || response?.data || [];
      const pagination = response?.data?.pagination || response?.pagination || {};
      
      const rows = Array.isArray(responseData) ? responseData : [];
      
      // Get pagination values from API response
      const currentPageNum = pagination.current_page || currentPage;
      const perPageNum = pagination.per_page || itemsPerPage;
      const apiTotalPages = pagination.last_page || pagination.total_pages || 0;
      const apiTotalCount = pagination.total || 0;
      
      // Format rows with serial numbers
      const startIndex = (currentPageNum - 1) * perPageNum;
      const formattedRows = rows.map((item, index) =>
        formatRegisteredFromAppForUI(item, startIndex + index + 1)
      );
      
      setDownloadedAppData(formattedRows);
      setTotalCount(apiTotalCount);
      setTotalPages(apiTotalPages);
      
      // Sync state with API response
      if (currentPageNum !== currentPage) {
        setCurrentPage(currentPageNum);
      }
      if (perPageNum !== itemsPerPage) {
        setItemsPerPage(perPageNum);
      }
      
    } catch (err) {
      console.error("Error fetching registered-from-app data:", err);
      setDownloadedAppData([]);
      setError(err.response?.data?.message || "Failed to fetch registered-from-app data.");
      setTotalPages(0);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, searchTerm, dateRange.start, dateRange.end]);

  useEffect(() => {
    fetchRegisteredFromAppData();
  }, [fetchRegisteredFromAppData]);

  const handleSearchChange = (value) => {
    setSearchTerm(value || "");
    setCurrentPage(1);
  };

  const handleFilterChange = (filters) => {
    setDateRange(filters.dateRange || { start: "", end: "" });
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    if (page !== currentPage && page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handlePageSizeChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1);
  };

  const handleRefresh = () => {
    fetchRegisteredFromAppData();
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark ? "bg-gray-900" : "bg-emerald-50/30"
    }`}>
      <div className="p-0 md:p-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => router.back()}
                className={`p-3 rounded-xl transition-all duration-200 hover:scale-105 ${
                  isDark
                    ? "hover:bg-gray-800 bg-gray-800/50 border border-emerald-600/30"
                    : "hover:bg-emerald-50 bg-emerald-50/50 border border-emerald-200"
                }`}
              >
                <ArrowLeft className={`w-5 h-5 ${
                  isDark ? "text-emerald-400" : "text-emerald-600"
                }`} />
              </button>
              <div className="flex items-center space-x-3">
                <h1 className={`text-2xl md:text-3xl font-bold bg-gradient-to-r ${
                  isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
                } bg-clip-text text-transparent`}>
                  Registered Users
                </h1>
              </div>
            </div>

            <button
              onClick={handleRefresh}
              disabled={loading}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 ${
                isDark
                  ? "bg-gray-700 hover:bg-gray-600 text-white"
                  : "bg-gray-200 hover:bg-gray-300 text-gray-800"
              } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              <span>{loading ? "Refreshing..." : "Refresh"}</span>
            </button>
          </div>

          {/* Date Filter */}
          <DateFilter
            isDark={isDark}
            onFilterChange={handleFilterChange}
            dateField="application_date"
            showSourceFilter={false}
            buttonLabels={{
              apply: "Apply",
              clear: "Clear"
            }}
          />

          {/* Search Section */}
          <div className="grid grid-cols-1 gap-4 mb-6">
            <label className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
              Search Here
            </label>
            <SearchBar
              searchTerm={searchTerm}
              onSearchChange={handleSearchChange}
              placeholder="Search registered users..."
              isDark={isDark}
            />
          </div>

          {/* Total Records */}
          <div className="mb-4">
            <p className={`text-lg font-semibold ${
              isDark ? "text-emerald-400" : "text-emerald-600"
            }`}>
              Total Records: {totalCount.toLocaleString()}
            </p>
            <p className={`text-sm mt-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
              Page {currentPage} of {totalPages || 1}
            </p>
            {error && (
              <p className={`text-sm mt-2 ${isDark ? "text-red-400" : "text-red-600"}`}>
                {error}
              </p>
            )}
          </div>
        </div>

        {/* Table */}
        <RegisteredAppTable
          paginatedDownloadedAppData={downloadedAppData}
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          totalItems={totalCount}
          loading={loading}
          isDark={isDark}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          pageSizeOptions={pageSizeOptions}
        />
      </div>
    </div>
  );
};

export default RegisteredFromAppPage;