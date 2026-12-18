"use client";
import React, { useState, useEffect } from "react";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import AdvancedSearchBar from "../AdvanceSearchBar";
import DateFilter from "../DateFilter";
import { exportToExcel } from "@/components/utils/exportutil";
import EmandateTable from "./EmandateTable";
import EmandateDetailsModal from "./EmandateDetailsModal";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { emandateAPI, formatEmandateDataForUI } from "@/lib/services/EmandateServices";
import Swal from 'sweetalert2';
import toast from "react-hot-toast";   

const EmandatePage = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  
  const [searchField, setSearchField] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  
  const [emandateData, setEmandateData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);

  // Modal state
  const [showDetails, setShowDetails] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const handlePageSizeChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1); 
  };

  // Modal handlers
  const handleViewDetails = (item) => {
    setSelectedItem(item);
    setShowDetails(true);
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
    setSelectedItem(null);
  };

  const searchOptions = [
    { value: 'name', label: 'Name' },
    { value: 'loan_no', label: 'Loan No' },
    { value: 'phone', label: 'Phone' },
    { value: 'email', label: 'Email' },
  ];

  const buildApiParams = () => {
    const params = {
      per_page: itemsPerPage,
      page: currentPage,
    };

    if (searchField && searchTerm.trim()) {
      params.search_by = searchField;
      params.search_value = searchTerm.trim();
    }

    if (dateRange.start) params.from_date = dateRange.start;
    if (dateRange.end) params.to_date = dateRange.end;

    return params;
  };

  const fetchEmandateData = async () => {
    try {
      setLoading(true);
      
      const params = buildApiParams();
      const response = await emandateAPI.getEmandateData(params);
      
      console.log("API Response:", response);
      
      let emandatesData = [];
      let pagination = { total: 0, current_page: 1, per_page: 20, total_pages: 0 };
      
      if (response?.success && response?.data) {
        emandatesData = Array.isArray(response.data) ? response.data : [];
        pagination = response.pagination || {};
      } else if (response?.data && Array.isArray(response.data)) {
        emandatesData = response.data;
        pagination = response.pagination || {};
      } else if (Array.isArray(response)) {
        emandatesData = response;
      } else {
        console.warn("Unexpected response format:", response);
        emandatesData = [];
      }
      
      const formattedData = emandatesData.map(formatEmandateDataForUI);
      setEmandateData(formattedData.map((item, index) => ({
        ...item,
        sn: (currentPage - 1) * itemsPerPage + index + 1
      })));
      
      setTotalCount(pagination.total || emandatesData.length);
      setTotalPages(pagination.total_pages || Math.ceil(emandatesData.length / itemsPerPage));
    } catch (err) {
      console.error("Error fetching emandate data:", err);
      toast.error("Failed to fetch emandate data");
      setEmandateData([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmandateData();
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    if (currentPage === 1) {
      fetchEmandateData();
    } else {
      setCurrentPage(1);
    }
  }, [searchField, searchTerm, dateRange, itemsPerPage]);

  const handleExport = async () => {
    if (emandateData.length === 0) {
      Swal.fire({
        title: 'No Data to Export',
        text: 'There is no emandate data to export.',
        icon: 'warning',
        confirmButtonColor: '#10b981',
        background: isDark ? "#1f2937" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      });
      return;
    }

    const result = await Swal.fire({
      title: 'Export Emandate Data?',
      text: 'This will export all emandate data with current filters.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Export Excel',
      cancelButtonText: 'Cancel',
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });

    if (!result.isConfirmed) return;

    try {
      setExporting(true);
      
      const exportParams = buildApiParams();
      delete exportParams.per_page;
      delete exportParams.page;
      
      const response = await emandateAPI.getEmandateExport(exportParams);
      
      if (response && response.success && response.data) {
        const headers = [
          'SN', 'Loan No', 'Customer Name', 'Phone', 'Email',
          'Approved Amount', 'Disbursed Amount', 'ROI', 'Tenure',
          'Transaction Date', 'Due Date', 'Loan Status'
        ];

        const getStatusText = (status) => {
          const statusMap = {
            11: 'Active',
            12: 'Active',
            13: 'Closed'
          };
          return statusMap[status] || 'Unknown';
        };

        const formatCurrency = (amount) => {
          if (!amount && amount !== 0) return '0.00';
          const num = parseFloat(amount);
          if (isNaN(num)) return '0.00';
          return num.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });
        };

        const formatDate = (dateString) => {
          if (!dateString) return '';
          try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return dateString;
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            return `${day}-${month}-${year}`;
          } catch {
            return dateString;
          }
        };

        const dataRows = response.data.map((item, index) => [
          index + 1,
          item.loan_no || 'N/A',
          item.name || 'N/A',
          item.phone || 'N/A',
          item.email || 'N/A',
          formatCurrency(item.approved_amount),
          formatCurrency(item.disburse_amount),
          item.roi ? `${(parseFloat(item.roi) * 100).toFixed(1)}%` : 'N/A',
          item.tenure || 'N/A',
          formatDate(item.transaction_date),
          formatDate(item.duedate),
          getStatusText(item.loan_status),
        ]);

        const exportData = [headers, ...dataRows];

        exportToExcel(
          exportData,
          `emandate-report-${new Date().toISOString().split('T')[0]}.xls`,
          {
            headerBgColor: '#FF0000',
            headerTextColor: '#FFFFFF',
            boldHeaders: true,
          }
        );

        toast.success('Emandate Report exported successfully!');
      } else {
        throw new Error(response?.message || 'Failed to fetch export data');
      }
    } catch (err) {
      console.error("Export error:", err);

      if (emandateData.length > 0) {
        Swal.fire({
          title: 'Server Export Failed',
          text: 'Exporting current page data instead...',
          icon: 'warning',
          confirmButtonColor: '#f59e0b',
          background: isDark ? "#1f2937" : "#ffffff",
          color: isDark ? "#f9fafb" : "#111827",
        }).then(() => {
          const fallbackHeaders = [
            'SN', 'Loan No', 'Customer Name', 'Phone', 'Email',
            'Approved Amount', 'Disbursed Amount', 'ROI', 'Tenure',
            'Transaction Date', 'Due Date', 'Loan Status'
          ];

          const fallbackRows = emandateData.map((item, index) => [
            index + 1,
            item.loanNo,
            item.name,
            item.phone,
            item.email,
            item.approvedAmount,
            item.disburseAmount,
            item.roi,
            item.tenure,
            item.transactionDate,
            item.dueDate,
            item.loanStatus
          ]);

          exportToExcel(
            [fallbackHeaders, ...fallbackRows],
            `emandate-export-fallback-${new Date().toISOString().split('T')[0]}.xls`,
            {
              headerBgColor: '#FF0000',
              headerTextColor: '#FFFFFF',
              boldHeaders: true,
            }
          );
        });
      } else {
        Swal.fire({
          title: 'Export Failed!',
          text: err.message || 'Failed to export data. Please try again.',
          icon: 'error',
          confirmButtonColor: '#ef4444',
          background: isDark ? "#1f2937" : "#ffffff",
          color: isDark ? "#f9fafb" : "#111827",
        });
      }
    } finally {
      setExporting(false);
    }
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

  if (loading && emandateData.length === 0) {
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
            Loading emandate data...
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
                E-Mandate Management ({totalCount})
              </h1>
            </div>
            
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={() => fetchEmandateData()}
                disabled={loading}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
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
                className={`px-3 sm:px-4 py-2 rounded-md font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-green-500 hover:bg-green-600 text-white"
                } ${exporting ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Download className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${exporting ? 'animate-spin' : ''}`} />
                <span className="text-xs sm:text-sm">{exporting ? 'Exporting...' : 'Export'}</span>
              </button>
            </div>
          </div>

          <DateFilter 
            isDark={isDark} 
            onFilterChange={handleDateFilter}
            dateField="due_date"
            showSourceFilter={false}
            allowFutureDates={true}
            buttonLabels={{
              apply: "Apply",
              clear: "Clear"
            }}
          />

          <div className="mb-6 md:grid md:grid-cols-2">
            <AdvancedSearchBar 
              searchOptions={searchOptions}
              onSearch={handleAdvancedSearch}
              isDark={isDark}
              placeholder="Search emandate..."
              buttonText="Search"
            />
          </div>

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
                      {searchOptions.find(opt => opt.value === searchField)?.label}: {searchTerm}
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
                    Showing {emandateData.length} of {totalCount}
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

        <EmandateTable
          emandateData={emandateData}
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          isDark={isDark}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange} 
          pageSizeOptions={pageSizeOptions}    
          loading={loading} 
          totalItems={totalCount}
          onViewDetails={handleViewDetails}
        />
      </div>

      {/* Modal rendered at page level */}
      <EmandateDetailsModal
        isOpen={showDetails}
        onClose={handleCloseDetails}
        data={selectedItem}
        isDark={isDark}
      />
    </div>
  );
};

export default EmandatePage;