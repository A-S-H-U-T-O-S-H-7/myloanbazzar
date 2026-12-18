// app/crm/demand-notices/page.jsx
"use client";
import toast from "react-hot-toast";
import React, { useState, useEffect } from "react";
import { ArrowLeft, RefreshCw, Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { demandNoticeAPI, formatDemandNoticeForUI } from "@/lib/services/DemandNoticeService"; 
import DemandNoticeTable from "./DemandNoticeTable";
import AdvancedSearchBar from "../AdvanceSearchBar";
import DateFilter from "../DateFilter";

const DemandNotices = () => {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";
    const router = useRouter();

    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Search States
    const [searchField, setSearchField] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [dateRange, setDateRange] = useState({ start: "", end: "" });

    // Data states
    const [notices, setNotices] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [itemsPerPage, setItemsPerPage] = useState(20);
    const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);

    const handlePageSizeChange = (newSize) => {
        setItemsPerPage(newSize);
        setCurrentPage(1);
    };

    // Search Options
    const SearchOptions = [
        { value: 'loan_no', label: 'Loan No' },
        { value: 'user_name', label: 'Name' },
        { value: 'user_phone', label: 'Phone Number' },
        { value: 'user_email', label: 'Email' },
    ];

    // Build API parameters
    const buildApiParams = () => {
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

        return params;
    };

    // Fetch notices
    const fetchNotices = async () => {
        try {
            setLoading(true);
            setError(null);
            const params = buildApiParams();
            const response = await demandNoticeAPI.getDemandNotices(params);

            if (response && response.success) {
                const noticesData = response.data || [];
                const formattedNotices = noticesData.map(formatDemandNoticeForUI);
                setNotices(formattedNotices);
                setTotalCount(response.pagination?.total || noticesData.length);
                setTotalPages(response.pagination?.total_pages || 1);

                if (noticesData.length === 0) {
                    setError("No demand notices found with current filters");
                }
            } else {
                setNotices([]);
                setTotalCount(0);
                setError("No demand notices found");
            }
        } catch (error) {
            console.error('Fetch error:', error);
            setNotices([]);
            setTotalCount(0);
            setError("Failed to fetch demand notices");
            toast.error("Failed to load demand notices");
        } finally {
            setLoading(false);
        }
    };

    // Load data when filters or page changes
    useEffect(() => {
        fetchNotices();
    }, [currentPage, itemsPerPage]);

    useEffect(() => {
        if (currentPage === 1) {
            fetchNotices();
        } else {
            setCurrentPage(1);
        }
    }, [searchField, searchTerm, dateRange]);

    // Handle Advanced Search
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

    // Handle Date Filter
    const handleDateFilter = (filters) => {
        setDateRange(filters.dateRange || { start: "", end: "" });
        setCurrentPage(1);
    };

    // Clear all filters
    const clearAllFilters = () => {
        setSearchField("");
        setSearchTerm("");
        setDateRange({ start: "", end: "" });
        setCurrentPage(1);
    };

    if (loading && notices.length === 0) {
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
                        Loading demand notices...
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
                {/* Header */}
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
                                Demand Notices ({totalCount})
                            </h1>
                        </div>

                        <div className="flex gap-2 w-full sm:w-auto">
                            <button
                                onClick={() => fetchNotices()}
                                disabled={loading}
                                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                                    isDark
                                        ? "bg-gray-700 hover:bg-gray-600 text-white"
                                        : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                                } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <RefreshCw className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${loading ? 'animate-spin' : ''}`} />
                                <span className="text-xs sm:text-sm">Refresh</span>
                            </button>
                        </div>
                    </div>

                    {/* Date Filter */}
                    <DateFilter 
                        isDark={isDark} 
                        onFilterChange={handleDateFilter}
                        dateField="demand_date"
                        showSourceFilter={false}
                        buttonLabels={{
                            apply: "Apply",
                            clear: "Clear"
                        }}
                    />

                    {/* Search */}
                    <div className="mb-6 md:grid md:grid-cols-2">
                        <AdvancedSearchBar 
                            searchOptions={SearchOptions}
                            onSearch={handleAdvancedSearch}
                            isDark={isDark}
                            placeholder="Search demand notices..."
                            buttonText="Search"
                        />
                    </div>

                    {/* Filter Summary */}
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
                                            {SearchOptions.find(opt => opt.value === searchField)?.label}: {searchTerm}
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
                                        Showing {notices.length} of {totalCount}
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

                {/* Table */}
                <DemandNoticeTable
                    notices={notices}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={totalCount}
                    itemsPerPage={itemsPerPage}
                    isDark={isDark}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={handlePageSizeChange}
                    pageSizeOptions={pageSizeOptions}
                    loading={loading}
                />
            </div>
        </div>
    );
};

export default DemandNotices;