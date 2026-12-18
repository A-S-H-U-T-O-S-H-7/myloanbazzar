// app/crm/overdue-messages/page.jsx
"use client";
import toast from "react-hot-toast";
import React, { useState, useEffect } from "react";
import { ArrowLeft, RefreshCw, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { overdueMessagesAPI, formatOverdueMessageForUI } from "@/lib/services/overdueMessagesService";
import OverdueMessagesTable from "./OverdueMessagesTable";

const OverdueMessages = () => {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";
    const router = useRouter();

    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Search States
    const [searchTerm, setSearchTerm] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");
    const [refreshVersion, setRefreshVersion] = useState(0);

    // Data states
    const [messages, setMessages] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [itemsPerPage, setItemsPerPage] = useState(20);
    const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);

    const handlePageSizeChange = (newSize) => {
        setItemsPerPage(newSize);
        setCurrentPage(1);
    };

    // Keep live search, but wait until typing pauses before applying it.
    useEffect(() => {
        const timeout = setTimeout(() => {
            const nextSearch = searchTerm.trim();
            if (nextSearch !== appliedSearch) {
                setAppliedSearch(nextSearch);
                setCurrentPage(1);
            }
        }, 350);
        return () => clearTimeout(timeout);
    }, [searchTerm, appliedSearch]);

    // Only the current request may update the table, pagination, or errors.
    useEffect(() => {
        let active = true;
        const fetchMessages = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await overdueMessagesAPI.getOverdueMessages({
                    per_page: itemsPerPage,
                    page: currentPage,
                    search: appliedSearch,
                });
                if (!active) return;
                if (response?.status !== "success") {
                    throw new Error("Unexpected overdue messages response");
                }
                const messagesData = response.data || [];
                const total = response.pagination?.total ?? messagesData.length;
                setMessages(messagesData.map(formatOverdueMessageForUI));
                setTotalCount(total);
                setTotalPages(response.pagination?.total_pages ?? Math.ceil(total / itemsPerPage));
            } catch (error) {
                if (!active) return;
                console.error('Fetch error:', error);
                setMessages([]);
                setTotalCount(0);
                setTotalPages(0);
                setError("Failed to fetch overdue messages. Please try again.");
                toast.error("Failed to load overdue messages");
            } finally {
                if (active) setLoading(false);
            }
        };
        fetchMessages();
        return () => { active = false; };
    }, [currentPage, itemsPerPage, appliedSearch, refreshVersion]);

    const handleSearch = (e) => {
        e.preventDefault();
        setAppliedSearch(searchTerm.trim());
        setCurrentPage(1);
        setRefreshVersion((version) => version + 1);
    };

    const clearSearch = () => {
        setSearchTerm("");
        setAppliedSearch("");
        setCurrentPage(1);
    };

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
                                Overdue Messages ({totalCount})
                            </h1>
                        </div>

                        <div className="flex gap-2 w-full sm:w-auto">
                            <button
                                onClick={() => setRefreshVersion((version) => version + 1)}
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

                    {/* Search Bar */}
                    <div className="mb-6">
                        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 p-4 rounded-lg border bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-600/20 dark:to-teal-600/20 border-emerald-200 dark:border-emerald-600/30">
                            <div className="flex-1">
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search by name or phone..."
                                    className={`w-full px-4 py-2.5 rounded-lg border-2 transition-all duration-200 font-medium ${
                                        isDark
                                            ? "bg-gray-800 border-emerald-600/50 text-white placeholder-gray-400 hover:border-emerald-500 focus:border-emerald-400"
                                            : "bg-white border-emerald-300 text-gray-900 placeholder-gray-500 hover:border-emerald-400 focus:border-emerald-500"
                                    } focus:ring-1 focus:ring-emerald-500/20 focus:outline-none`}
                                />
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    disabled={!searchTerm.trim()}
                                    className={`px-6 py-2.5 rounded-lg font-semibold transition-all duration-200 hover:scale-105 disabled:scale-100 disabled:opacity-50 disabled:cursor-not-allowed ${
                                        isDark
                                            ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white"
                                            : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white"
                                    } shadow-lg hover:shadow-xl disabled:shadow-none flex items-center gap-2`}
                                >
                                    <Search className="w-4 h-4" />
                                    Search
                                </button>
                                {searchTerm && (
                                    <button
                                        type="button"
                                        onClick={clearSearch}
                                        className={`px-4 py-2.5 rounded-lg font-medium transition-all duration-200 hover:scale-105 ${
                                            isDark
                                                ? "bg-gray-700 hover:bg-gray-600 text-white border border-gray-600"
                                                : "bg-gray-200 hover:bg-gray-300 text-gray-800 border border-gray-300"
                                        }`}
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* Filter Summary */}
                    {appliedSearch && (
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
                                    <span className={`px-3 py-1 rounded-full text-sm ${
                                        isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"
                                    }`}>
                                        Search: {appliedSearch}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`text-sm font-medium ${
                                        isDark ? "text-gray-400" : "text-gray-600"
                                    }`}>
                                        Showing {messages.length} of {totalCount}
                                    </span>
                                    <button
                                        onClick={clearSearch}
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

                {error && (
                    <p role="alert" className="mb-4 text-red-600 dark:text-red-400">
                        {error}
                    </p>
                )}

                {/* Table */}
                <OverdueMessagesTable
                    messages={messages}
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

export default OverdueMessages;