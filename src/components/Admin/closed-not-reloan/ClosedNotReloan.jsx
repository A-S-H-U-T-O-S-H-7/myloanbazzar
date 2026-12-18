// app/crm/closed-not-reloan/page.jsx
"use client";
import toast from "react-hot-toast";
import React, { useState, useEffect } from "react";
import { ArrowLeft, RefreshCw, Download, Mail, MessageCircle } from "lucide-react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { closedNotReloanAPI, formatClosedNotReloanForUI } from "@/lib/services/ClosedNotReloanService";
import ClosedNotReloanTable from "./ClosedNotReloanTable";
import AdvancedSearchBar from "../AdvanceSearchBar";
import { exportToExcel } from "@/components/utils/exportutil";

const ClosedNotReloan = () => {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";
    const router = useRouter();

    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [sendingEmailId, setSendingEmailId] = useState(null);
    const [selectedIds, setSelectedIds] = useState([]);
    const [sendingBulkEmail, setSendingBulkEmail] = useState(false);
    const [sendingBulkRCS, setSendingBulkRCS] = useState(false);
    const [error, setError] = useState(null);

    // Search States
    const [searchField, setSearchField] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [filterResetKey, setFilterResetKey] = useState(0);

    // Data states
    const [applications, setApplications] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);

    const handlePageSizeChange = (newSize) => {
        setItemsPerPage(newSize);
        setCurrentPage(1);
    };

    // Search Options
    const SearchOptions = [
        { value: 'crnno', label: 'CRN No' },
        { value: 'name', label: 'Name' },
        { value: 'phone', label: 'Phone Number' },
        { value: 'email', label: 'Email' },
        { value: 'current_city', label: 'City' },
        { value: 'current_state', label: 'State' },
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

        return params;
    };

    // Fetch applications
    const fetchApplications = async () => {
        try {
            setLoading(true);
            setError(null);
            const params = buildApiParams();
            const response = await closedNotReloanAPI.getClosedApplications(params);

            if (response && response.success) {
                const applicationsData = response.data || [];
                const formattedApplications = applicationsData.map(formatClosedNotReloanForUI);
                setApplications(formattedApplications);
                setTotalCount(response.pagination?.total || applicationsData.length);
                setTotalPages(response.pagination?.total_pages || 1);

                if (applicationsData.length === 0) {
                    setError("No closed applications found with current filters");
                }
            } else {
                setApplications([]);
                setTotalCount(0);
                setError("No closed applications found");
            }
        } catch (error) {
            console.error('Fetch error:', error);
            setApplications([]);
            setTotalCount(0);
            setError("Failed to fetch closed applications");
            toast.error("Failed to load closed applications");
        } finally {
            setLoading(false);
        }
    };

    // Load data when filters or page changes
    useEffect(() => {
        fetchApplications();
    }, [currentPage, itemsPerPage]);

    useEffect(() => {
        if (currentPage === 1) {
            fetchApplications();
        } else {
            setCurrentPage(1);
        }
    }, [searchField, searchTerm]);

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

    // Clear all filters
    const clearAllFilters = () => {
        setSearchField("");
        setSearchTerm("");
        setCurrentPage(1);
        setFilterResetKey((key) => key + 1);
    };

    const handleExport = async () => {
        const result = await Swal.fire({
            title: "Export Closed Applications?",
            text: "This will export all closed applications with the current search filter.",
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
            const params = { ...buildApiParams() };
            delete params.page;
            delete params.per_page;
            const response = await closedNotReloanAPI.exportClosedApplications(params);

            if (!response?.success || !Array.isArray(response.data)) {
                throw new Error(response?.message || "Failed to export closed applications");
            }

            const headers = [
                "Application ID", "Loan No", "CRN No", "Total Loans Count", "Name",
                "Phone", "Email", "Current Address", "State", "City", "Transaction Date",
                "Closed Date", "Approved Amount", "ROI", "Tenure (Days)", "Status"
            ];
            const rows = response.data.map((application) => [
                application.application_id,
                application.loan_no,
                application.crnno,
                application.total_loans_count,
                application.name,
                application.phone,
                application.email,
                application.current_address,
                application.current_state,
                application.current_city,
                application.approved_date,
                application.closed_date,
                application.approved_amount,
                application.roi,
                application.tenure,
                Number(application.loan_status) === 13 ? "Closed" : Number(application.loan_status) === 3 ? "Rejected" : application.loan_status,
            ]);

            if (rows.length === 0) {
                toast.error("No closed applications available to export");
                return;
            }

            exportToExcel([headers, ...rows], `closed_not_reloan_${new Date().toISOString().split("T")[0]}`);
            toast.success("Closed applications exported successfully");
        } catch (exportError) {
            console.error("Closed applications export error:", exportError);
            toast.error("Failed to export closed applications");
        } finally {
            setExporting(false);
        }
    };

    const handleSendClosedEmail = async (application) => {
        const userId = application.userId;
        if (userId == null || userId === "") {
            toast.error("User ID is missing for this application.");
            return;
        }
        try {
            setSendingEmailId(application.id);
            const response = await closedNotReloanAPI.sendClosedApplicationEmail(userId);
            if (!response?.success) {
                throw new Error(response?.message || "Failed to send closed application email");
            }
            toast.success(response.message || "Closed application email sent successfully.");
        } catch (sendError) {
            toast.error(sendError.response?.data?.message || sendError.message || "Failed to send closed application email.");
        } finally {
            setSendingEmailId(null);
        }
    };

    const handleSelect = (id) => {
        setSelectedIds((previous) => previous.includes(id)
            ? previous.filter((selectedId) => selectedId !== id)
            : [...previous, id]);
    };

    const handleSelectAll = () => {
        const pageIds = applications.map((application) => application.userId).filter((userId) => userId != null && userId !== "");
        const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
        setSelectedIds((previous) => allSelected
            ? previous.filter((id) => !pageIds.includes(id))
            : [...new Set([...previous, ...pageIds])]);
    };

    const handleSendBulkEmail = async () => {
        if (selectedIds.length === 0) {
            toast.error("Select at least one application to send email.");
            return;
        }

        try {
            setSendingBulkEmail(true);
            const response = await closedNotReloanAPI.sendBulkClosedApplicationEmail(selectedIds);
            if (!response?.success) {
                throw new Error(response?.message || "Failed to send bulk closed application emails.");
            }
            toast.success(response.message || "Closed application emails sent successfully.");
            setSelectedIds([]);
        } catch (sendError) {
            toast.error(sendError.response?.data?.message || sendError.message || "Failed to send bulk closed application emails.");
        } finally {
            setSendingBulkEmail(false);
        }
    };

    const handleSendBulkRCS = async () => {
        if (selectedIds.length === 0) {
            toast.error("Select at least one application to send RCS.");
            return;
        }

        try {
            setSendingBulkRCS(true);
            const response = await closedNotReloanAPI.sendBulkClosedApplicationRCS(selectedIds);
            if (!response?.success) {
                throw new Error(response?.message || "Failed to send bulk closed application RCS.");
            }
            toast.success(response.message || "Closed application RCS sent successfully.");
            setSelectedIds([]);
        } catch (sendError) {
            toast.error(sendError.response?.data?.message || sendError.message || "Failed to send bulk closed application RCS.");
        } finally {
            setSendingBulkRCS(false);
        }
    };

    if (loading && applications.length === 0) {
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
                        Loading closed applications...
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
                                className={`p-2.5 sm:p-3 cursor-pointer rounded-lg sm:rounded-xl transition-all duration-200 hover:scale-105 flex-shrink-0 ${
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
                                Closed Not Reloan ({totalCount})
                            </h1>
                        </div>

                        <div className="flex gap-2 w-full sm:w-auto">
                            <button
                                onClick={() => fetchApplications()}
                                disabled={loading}
                                className={`px-3 sm:px-4 py-2 cursor-pointer rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                                    isDark
                                        ? "bg-gray-700 hover:bg-gray-600 text-white"
                                        : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                                } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <RefreshCw className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${loading ? 'animate-spin' : ''}`} />
                                <span className="text-xs sm:text-sm">Refresh</span>
                            </button>
                            <button
                                onClick={handleExport}
                                disabled={exporting}
                                className={`px-3 sm:px-4 py-2 cursor-pointer rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                                    isDark
                                        ? "bg-emerald-700 hover:bg-emerald-600 text-white"
                                        : "bg-emerald-600 hover:bg-emerald-700 text-white"
                                } ${exporting ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <Download className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${exporting ? 'animate-pulse' : ''}`} />
                                <span className="text-xs sm:text-sm">{exporting ? "Exporting..." : "Export"}</span>
                            </button>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="mb-6 md:grid md:grid-cols-2">
                        <AdvancedSearchBar 
                            key={`search-filter-${filterResetKey}`}
                            searchOptions={SearchOptions}
                            onSearch={handleAdvancedSearch}
                            isDark={isDark}
                            placeholder="Search closed applications..."
                            buttonText="Search"
                        />
                    </div>

                    {/* Filter Summary */}
                    {searchTerm && (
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
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`text-sm font-medium ${
                                        isDark ? "text-gray-400" : "text-gray-600"
                                    }`}>
                                        Showing {applications.length} of {totalCount}
                                    </span>
                                    <button
                                        onClick={clearAllFilters}
                                        className={`text-sm px-4 py-2 cursor-pointer rounded-lg transition-colors duration-200 ${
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

                {selectedIds.length > 0 && (
                    <div className={`mb-4 flex items-center justify-between gap-3 rounded-xl border p-3 ${
                        isDark ? "border-emerald-700 bg-gray-800" : "border-emerald-300 bg-emerald-50"
                    }`}>
                        <span className={`text-sm font-medium ${isDark ? "text-white" : "text-gray-800"}`}>
                            {selectedIds.length} application(s) selected
                        </span>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={handleSendBulkEmail}
                                disabled={sendingBulkEmail || sendingBulkRCS}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Mail className="h-4 w-4" />
                                {sendingBulkEmail ? "Sending..." : `Send Bulk Email (${selectedIds.length})`}
                            </button>
                            <button
                                type="button"
                                onClick={handleSendBulkRCS}
                                disabled={sendingBulkEmail || sendingBulkRCS}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <MessageCircle className="h-4 w-4" />
                                {sendingBulkRCS ? "Sending..." : `Send Bulk RCS (${selectedIds.length})`}
                            </button>
                        </div>
                    </div>
                )}

                {/* Table */}
                <ClosedNotReloanTable
                    applications={applications}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={totalCount}
                    itemsPerPage={itemsPerPage}
                    isDark={isDark}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={handlePageSizeChange}
                    pageSizeOptions={pageSizeOptions}
                    loading={loading}
                    onSendEmail={handleSendClosedEmail}
                    sendingEmailId={sendingEmailId}
                    selectedIds={selectedIds}
                    onSelect={handleSelect}
                    onSelectAll={handleSelectAll}
                />
            </div>
        </div>
    );
};

export default ClosedNotReloan;
