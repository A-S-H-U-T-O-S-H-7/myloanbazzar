// app/crm/overdue-applicants/page.jsx
"use client";
import toast from "react-hot-toast";
import React, { useState, useEffect } from "react";
import { ArrowLeft, RefreshCw, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { overdueAPI, formatOverdueForUI } from "@/lib/services/OverdueService";
import OverdueTable from "./OverdueTable";
import OverdueViewModal from "./OverdueViewModal";
import AdvancedSearchBar from "../AdvanceSearchBar";
import DateFilter from "../DateFilter";
import { exportToExcel } from "@/components/utils/exportutil";
import Swal from 'sweetalert2';

const OverdueApplicants = () => {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";
    const router = useRouter();

    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState(null);

    // View Modal States
    const [viewingApplicant, setViewingApplicant] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [viewLoading, setViewLoading] = useState(false);

    // Search States
    const [searchField, setSearchField] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [dateRange, setDateRange] = useState({ start: "", end: "" });

    // Data states
    const [applicants, setApplicants] = useState([]);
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
        { value: 'loan_no', label: 'Loan No' },
        { value: 'fullname', label: 'Name' },
        { value: 'phone', label: 'Phone Number' },
        { value: 'email', label: 'Email' },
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

    // Fetch applicants
    const fetchApplicants = async () => {
        try {
            setLoading(true);
            setError(null);
            const params = buildApiParams();
            const response = await overdueAPI.getOverdueApplicants(params);

            if (response && response.data) {
                const applicantsData = Array.isArray(response.data) ? response.data : [];
                const formattedApplicants = applicantsData.map(formatOverdueForUI);
                setApplicants(formattedApplicants);
                setTotalCount(response.pagination?.total || applicantsData.length);
                setTotalPages(response.pagination?.total_pages || 1);

                if (applicantsData.length === 0) {
                    setError("No overdue applicants found with current filters");
                }
            } else {
                setApplicants([]);
                setTotalCount(0);
                setError("No overdue applicants found");
            }
        } catch (error) {
            console.error('Fetch error:', error);
            setApplicants([]);
            setTotalCount(0);
            setError("Failed to fetch overdue applicants");
            toast.error("Failed to load overdue applicants");
        } finally {
            setLoading(false);
        }
    };

    // Load data when filters or page changes
    useEffect(() => {
        fetchApplicants();
    }, [currentPage, itemsPerPage]);

    useEffect(() => {
        if (currentPage === 1) {
            fetchApplicants();
        } else {
            setCurrentPage(1);
        }
    }, [searchField, searchTerm, dateRange]);

    // Handle View Applicant
    const handleViewApplicant = (applicant) => {
        setViewingApplicant(applicant);
        setIsViewModalOpen(true);
    };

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

    // Export to Excel
    const handleExportToExcel = async () => {
        const result = await Swal.fire({
            title: 'Export Overdue Applicants?',
            text: 'This will export all overdue applicants with current filters.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, Export!',
            cancelButtonText: 'Cancel',
            background: isDark ? "#1f2937" : "#ffffff",
            color: isDark ? "#f9fafb" : "#111827",
        });

        if (!result.isConfirmed) return;

        try {
            setExporting(true);
            const exportParams = { ...buildApiParams() };
            delete exportParams.per_page;
            delete exportParams.page;
            
            const response = await overdueAPI.exportOverdueApplicants(exportParams);
            
            if (response.success) {
                const headers = [
                    'Sr. No.', 'Loan No', 'Name', 'Phone', 'Email',
                    'Transaction Date', 'Due Date', 'Overdue Days', 
                    'Ledger Balance', 'Total Due', 'Tenure', 'ROI (%)', 'Legal status'
                ];

                const dataRows = response.data.map((app, index) => [
                    index + 1,
                    app.loan_no || 'N/A',
                    app.fullname || 'N/A',
                    app.phone || 'N/A',
                    app.email || 'N/A',
                    app.transaction_date || 'N/A',
                    app.duedate || 'N/A',
                    app.ovedays || 0,
                    app.ledger_balance || 0,
                    app.overdue_details?.overdue?.total_due || 0,
                    app.tenure || 0,
                    app.roi ? (parseFloat(app.roi) * 100).toFixed(2) : 0,
                    app.status || (app.ovedays > 0 ? 'Overdue' : 'Adjustment')
                ]);

                const exportData = [headers, ...dataRows];
                exportToExcel(exportData, `overdue_applicants_${new Date().toISOString().split('T')[0]}`);
                toast.success('Overdue applicants exported successfully!');
            } else {
                throw new Error("Failed to export data");
            }
        } catch (error) {
            await Swal.fire({
                title: 'Export Failed!',
                text: 'Failed to export data. Please try again.',
                icon: 'error',
                confirmButtonColor: '#ef4444',
                background: isDark ? "#1f2937" : "#ffffff",
                color: isDark ? "#f9fafb" : "#111827",
            });
        } finally {
            setExporting(false);
        }
    };

    if (loading && applicants.length === 0) {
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
                        Loading overdue applicants...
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
                                Overdue Applicants ({totalCount})
                            </h1>
                        </div>

                        <div className="flex gap-2 w-full sm:w-auto">
                            <button
                                onClick={() => fetchApplicants()}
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

                            <button
                                onClick={handleExportToExcel}
                                disabled={exporting || applicants.length === 0}
                                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                                    isDark
                                        ? "bg-green-600 hover:bg-green-700 text-white"
                                        : "bg-green-500 hover:bg-green-600 text-white"
                                } ${exporting || applicants.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <Download className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${exporting ? 'animate-spin' : ''}`} />
                                <span className="text-xs sm:text-sm">
                                    {exporting ? 'Exporting...' : 'Export'}
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Date Filter */}
                    <DateFilter 
                        isDark={isDark} 
                        onFilterChange={handleDateFilter}
                        dateField="duedate"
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
                            placeholder="Search overdue applicants..."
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
                                        Showing {applicants.length} of {totalCount}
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
                <OverdueTable
                    applicants={applicants}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={totalCount}
                    itemsPerPage={itemsPerPage}
                    isDark={isDark}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={handlePageSizeChange}
                    pageSizeOptions={pageSizeOptions}
                    loading={loading}
                    onView={handleViewApplicant}
                />

                {/* View Modal */}
                <OverdueViewModal
                    isOpen={isViewModalOpen}
                    onClose={() => {
                        setIsViewModalOpen(false);
                        setViewingApplicant(null);
                    }}
                    applicant={viewingApplicant}
                    isDark={isDark}
                    loading={viewLoading}
                />
            </div>
        </div>
    );
};

export default OverdueApplicants;
