"use client";
import React, { useState, useEffect } from "react";
import { ArrowLeft, Download, RefreshCw, X } from "lucide-react";
import { useRouter } from "next/navigation";
import AdvancedSearchBar from "../AdvanceSearchBar";
import DateFilter from "../DateFilter";
import { exportToExcel } from "@/components/utils/exportutil";
import CollectionTable from "./CollectionTable";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { collectionReportingService, collectionAPI } from "@/lib/services/CollectionReportingServices";
import Swal from 'sweetalert2';
import toast from "react-hot-toast";

const CollectionPage = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  
  const [searchField, setSearchField] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  
  const [collectionData, setCollectionData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCollectionAmount, setTotalCollectionAmount] = useState(0);  
  const [totalSanctionedAmount, setTotalSanctionedAmount] = useState(0);
  const [agents, setAgents] = useState([]);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);
  
  // State for API totals
  const [apiTotals, setApiTotals] = useState({
    total_process_fee: 0,
    total_gst: 0,
    total_collection_amount: 0,
    total_sanctioned_amount: 0,
    total_principal_amount: 0,
    total_interest: 0,
    total_penal_interest: 0,
    total_penalty: 0,
    total_bounce_charge: 0,
    total_renewal_charge: 0,
    total_renewal_charge_gst: 0,
    total_due_amount: 0
  });

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handlePageSizeChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1); 
  };

  const searchOptions = [
    { value: 'name', label: 'Name' },
    { value: 'loan_no', label: 'Loan No' },
    { value: 'crnno', label: 'CRN No' },
    { value: 'phone', label: 'Phone' },
    { value: 'email', label: 'Email' }
  ];

  useEffect(() => {
    fetchAgents();
  }, []); 

  const fetchAgents = async () => {
    try {
      const agentsList = await collectionReportingService.getAgents();
      setAgents(agentsList);
    } catch (error) {
      console.error("Error fetching agents:", error);
      setAgents([
        { id: "all", name: "All Agents" },
        { id: "vinu", name: "Vinu" }
      ]);
    }
  };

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

  const fetchCollectionData = async () => {
    try {
      setLoading(true);
      
      const params = buildApiParams();
      const response = await collectionReportingService.getCollectionData(params);
      
      if (response && response.data) {
        const formattedCollections = response.data.map((item, index) => ({
          ...item,
          sn: (currentPage - 1) * itemsPerPage + index + 1
        }));
        
        setCollectionData(formattedCollections);
        setTotalCount(response.pagination?.total || response.data.length);
        setTotalPages(response.pagination?.total_pages || 1);
        
        if (response.totals) {
          setTotalCollectionAmount(parseFloat(response.totals.total_collection_amount) || 0);
          setTotalSanctionedAmount(parseFloat(response.totals.total_sanctioned_amount) || 0);
          
          setApiTotals({
            total_process_fee: parseFloat(response.totals.total_process_fee) || 0,
            total_gst: parseFloat(response.totals.total_gst) || 0,
            total_collection_amount: parseFloat(response.totals.total_collection_amount) || 0,
            total_sanctioned_amount: parseFloat(response.totals.total_sanctioned_amount) || 0,
            total_principal_amount: parseFloat(response.totals.total_principal_amount) || 0,
            total_interest: parseFloat(response.totals.total_interest) || 0,
            total_penal_interest: parseFloat(response.totals.total_penal_interest) || 0,
            total_penalty: parseFloat(response.totals.total_penalty) || 0,
            total_bounce_charge: parseFloat(response.totals.total_bounce_charge) || 0,
            total_renewal_charge: parseFloat(response.totals.total_renewal_charge) || 0,
            total_renewal_charge_gst: parseFloat(response.totals.total_renewal_charge_gst) || 0,
            total_due_amount: parseFloat(response.totals.total_due_amount) || 0
          });
        }
      } else {
        setCollectionData([]);
        setTotalCount(0);
        setTotalCollectionAmount(0);
        setTotalSanctionedAmount(0);
      }
    } catch (err) {
      console.error("Error fetching collection data:", err);
      setCollectionData([]);
      setTotalCount(0);
      setTotalCollectionAmount(0);
      setTotalSanctionedAmount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollectionData();
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    if (currentPage === 1) {
      fetchCollectionData();
    } else {
      setCurrentPage(1);
    }
  }, [searchField, searchTerm, dateRange, itemsPerPage]);

  const handleExport = async () => {
  if (totalCount === 0) {
    Swal.fire({
      title: 'No Data to Export',
      text: 'There is no collection data to export.',
      icon: 'warning',
      confirmButtonColor: '#10b981',
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });
    return;
  }

  const result = await Swal.fire({
    title: 'Export Collection Data?',
    text: `This will export all ${totalCount} records with current filters.`,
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
    
    Swal.fire({
      title: 'Exporting...',
      text: 'Please wait while we prepare your export.',
      allowOutsideClick: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });

    const params = {
      from_date: dateRange.start,
      to_date: dateRange.end,
      search_by: searchField,
      search_value: searchTerm
    };

    const response = await collectionAPI.exportCollectionData(params);
    
    Swal.close();

    if (response?.success && response.data) {
      const exportData = response.data;
      
      const getLoanStatusText = (status) => {
        const statusNum = parseInt(status);
        if (statusNum === 13) return 'Closed';
        return 'Open';
      };
      
      // Updated headers with new fields in correct order
      const headers = [
        'ID', 'CRN No', 'Loan No', 'Full Name', 'Approved Amount',
        'Disburse Date', 'Disburse Amount', 'Process Fee', 'GST',
        'Transaction Date', 'Due Date', 'Collection Date',
        'Principal Amount', 'Interest', 'Penal Interest', 'Penalty',
        'Bounce Charge', 'Renewal Charge', 'Collection Amount',
        'Total Amount', 'Collected By', 'Loan Status'
      ];

      // Updated rows with new fields in correct order
      const rows = exportData.map((item) => [
        item.id || 'N/A',
        item.crnno || 'N/A',
        item.loan_no || 'N/A',
        item.fullname || 'N/A',
        parseFloat(item.approved_amount || 0).toFixed(2),
        item.disburse_date || '',
        parseFloat(item.disburse_amount || 0).toFixed(2),
        parseFloat(item.process_fee || 0).toFixed(2),
        parseFloat(item.gst || 0).toFixed(2),
        item.transaction_date || '',
        item.due_date || '',
        item.collection_date || '',
        parseFloat(item.principal_amount || 0).toFixed(2),  
        parseFloat(item.interest || 0).toFixed(2),
        parseFloat(item.penal_interest || 0).toFixed(2),
        parseFloat(item.penality || 0).toFixed(2),
        parseFloat(item.bounce_charge || 0).toFixed(2),
        parseFloat(item.renewal_charge || 0).toFixed(2),    
        parseFloat(item.collection_amount || 0).toFixed(2),
        parseFloat(item.total_due_amount || 0).toFixed(2),
        item.collection_by || 'N/A',
        getLoanStatusText(item.loan_status)
      ]);

      // Calculate totals with new fields
      const totalPrincipal = exportData.reduce((sum, item) => sum + (parseFloat(item.principal_amount) || 0), 0);
      const totalInterest = exportData.reduce((sum, item) => sum + (parseFloat(item.interest) || 0), 0);
      const totalPenalInterest = exportData.reduce((sum, item) => sum + (parseFloat(item.penal_interest) || 0), 0);
      const totalPenalty = exportData.reduce((sum, item) => sum + (parseFloat(item.penality) || 0), 0);
      const totalBounceCharge = exportData.reduce((sum, item) => sum + (parseFloat(item.bounce_charge) || 0), 0);
      const totalRenewalCharge = exportData.reduce((sum, item) => sum + (parseFloat(item.renewal_charge) || 0), 0);
      const totalCollectionAmount = exportData.reduce((sum, item) => sum + (parseFloat(item.collection_amount) || 0), 0);
      const totalAmount = exportData.reduce((sum, item) => sum + (parseFloat(item.total_due_amount) || 0), 0);
      const totalDisburseAmount = exportData.reduce((sum, item) => sum + (parseFloat(item.disburse_amount) || 0), 0);
      const totalProcessFee = exportData.reduce((sum, item) => sum + (parseFloat(item.process_fee) || 0), 0);
      const totalGST = exportData.reduce((sum, item) => sum + (parseFloat(item.gst) || 0), 0);

      // Updated total row with new fields in correct order
      const totalRow = [
        'TOTAL', '', '', '', '', '', 
        totalDisburseAmount.toFixed(2), 
        totalProcessFee.toFixed(2), 
        totalGST.toFixed(2),
        '', '', '', 
        totalPrincipal.toFixed(2),        // NEW: Principal Total
        totalInterest.toFixed(2),
        totalPenalInterest.toFixed(2),
        totalPenalty.toFixed(2),
        totalBounceCharge.toFixed(2),
        totalRenewalCharge.toFixed(2),    
        totalCollectionAmount.toFixed(2),
        totalAmount.toFixed(2), 
        '', ''
      ];

      const exportDataForExcel = [headers, ...rows, totalRow];
      const today = new Date().toISOString().split('T')[0];
      const rangeStr = dateRange.start && dateRange.end 
        ? `${dateRange.start}_to_${dateRange.end}`
        : 'all_records';
      const filename = `collection_${rangeStr}_${today}.xls`;

      exportToExcel(exportDataForExcel, filename);
      toast.success(`${exportData.length} records exported successfully.`);
      
    } else {
      throw new Error('No data received from export API');
    }

  } catch (err) {
    console.error("Export error:", err);
    Swal.close();
    Swal.fire({
      title: 'Export Failed!',
      text: err.message || 'Failed to export data. Please try again.',
      icon: 'error',
      confirmButtonColor: '#ef4444',
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });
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

  const calculateTotals = () => {
    return collectionData.reduce((totals, item) => ({
      processFee: totals.processFee + (item.processFee || 0),
      gst: totals.gst + (item.gst || 0),
      sanctionAmount: totals.sanctionAmount + (item.sanctionAmount || 0),
      principalAmount: totals.principalAmount + (item.principalAmount || 0),
      interest: totals.interest + (item.interest || 0),
      penalty: totals.penalty + (item.penalty || 0),
      gstPenalty: totals.gstPenalty + (item.gstPenalty || 0),
      penalInterest: totals.penalInterest + (item.penalInterest || 0),
      renewalCharge: totals.renewalCharge + (item.renewalCharge || 0),
      bounceCharge: totals.bounceCharge + (item.bounceCharge || 0),
      collectionAmount: totals.collectionAmount + (item.collectionAmount || 0),
      totalAmount: totals.totalAmount + (item.totalAmount || 0)
    }), {
      processFee: 0,
      gst: 0,
      sanctionAmount: 0,
      principalAmount: 0,
      interest: 0,
      penalty: 0,
      gstPenalty: 0,
      penalInterest: 0,
      renewalCharge: 0,
      bounceCharge: 0,
      collectionAmount: 0,
      totalAmount: 0
    });
  };

  const hasActiveFilters = searchTerm !== "" || dateRange.start !== "" || dateRange.end !== "";
  const hasDateFilter = dateRange.start !== "" || dateRange.end !== "";

  const getCardColor = (color) => {
    const colors = {
      blue: isDark ? "bg-blue-900/40 border-blue-600" : "bg-blue-50 border-blue-200",
      green: isDark ? "bg-green-900/40 border-green-600" : "bg-green-50 border-green-200",
      red: isDark ? "bg-red-900/40 border-red-600" : "bg-red-50 border-red-200",
      orange: isDark ? "bg-orange-900/40 border-orange-600" : "bg-orange-50 border-orange-200",
      purple: isDark ? "bg-purple-900/40 border-purple-600" : "bg-purple-50 border-purple-200",
      indigo: isDark ? "bg-indigo-900/40 border-indigo-600" : "bg-indigo-50 border-indigo-200",
      teal: isDark ? "bg-teal-900/40 border-teal-600" : "bg-teal-50 border-teal-200",
      pink: isDark ? "bg-pink-900/40 border-pink-600" : "bg-pink-50 border-pink-200"
    };
    return colors[color] || colors.blue;
  };

  const renderSummarySection = () => {
    const mainTotals = [
      { label: "Total Collection as on date", value: apiTotals.total_collection_amount, color: "green", icon: "💰" },
      { label: "Total Sanctioned as on date", value: apiTotals.total_sanctioned_amount, color: "orange", icon: "🏦" },
      { label: "Total Due as on date", value: apiTotals.total_due_amount, color: "red", icon: "⏰" }
    ];

    const detailMetrics = [
      { label: "Process Fee", value: apiTotals.total_process_fee, color: "blue", icon: "💰" },
      { label: "GST", value: apiTotals.total_gst, color: "indigo", icon: "📊" },
      { label: "Principal", value: apiTotals.total_principal_amount, color: "purple", icon: "🏦" },
      { label: "Interest", value: apiTotals.total_interest, color: "teal", icon: "📈" },
      { label: "Penal Interest", value: apiTotals.total_penal_interest, color: "red", icon: "⚠️" },
      { label: "Penalty", value: apiTotals.total_penalty, color: "orange", icon: "📋" },
      { label: "Bounce Charge", value: apiTotals.total_bounce_charge, color: "pink", icon: "💳" },
      { label: "Renewal Charge", value: apiTotals.total_renewal_charge, color: "purple", icon: "🔄" }
    ];

    const efficiency = apiTotals.total_sanctioned_amount > 0 
      ? ((apiTotals.total_collection_amount / apiTotals.total_sanctioned_amount) * 100).toFixed(2)
      : 0;

    return (
      <div className="mt-4 py-4 border-t border-gray-700/50 space-y-4">
        {/* Main Totals Cards - 3 columns on desktop, 1 on mobile, 2 on tablet */}
        <div className="px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {mainTotals.map((item, idx) => (
              <div
                key={idx}
                className={`rounded-xl border p-3 ${getCardColor(item.color)} transition-all hover:shadow-md`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">{item.icon}</span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${isDark ? "bg-gray-800 text-gray-300" : "bg-white text-gray-600"}`}>
                    {item.label}
                  </span>
                </div>
                <p className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                  {formatCurrency(item.value)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Detail Metrics - Responsive grid */}
        <div className="px-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-2">
            {detailMetrics.map((item, idx) => (
              <div
                key={idx}
                className={`rounded-lg border px-3 py-2 flex items-center gap-2 ${getCardColor(item.color)} transition-all hover:shadow-md`}
              >
                <span className="text-sm">{item.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"} truncate`}>{item.label}</p>
                  <p className={`text-sm font-bold ${isDark ? "text-white" : "text-gray-900"} truncate`}>
                    {formatCurrency(item.value)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Collection Efficiency - Commented as requested */}
        {/* <div className="px-6">
          <div className={`rounded-xl border p-3 ${isDark ? "bg-gray-800/50 border-gray-700" : "bg-gray-50 border-gray-200"}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">📈</span>
                <div>
                  <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>Collection Efficiency</p>
                  <p className={`text-lg font-bold ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                    {efficiency}%
                  </p>
                </div>
              </div>
              <div className="flex-1 max-w-full sm:max-w-xs">
                <div className="w-full h-2 rounded-full bg-gray-700 overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${efficiency}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div> */}
      </div>
    );
  };

  if (loading && collectionData.length === 0) {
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
            Loading collection data...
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
          {/* Header Row */}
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
                Collection ({totalCount.toLocaleString()})
              </h1>
            </div>
            
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={() => fetchCollectionData()}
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
                disabled={exporting || collectionData.length === 0}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-green-500 hover:bg-green-600 text-white"
                } ${exporting || collectionData.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Download className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${exporting ? 'animate-spin' : ''}`} />
                <span className="text-xs sm:text-sm">{exporting ? 'Exporting...' : 'Export'}</span>
              </button>
            </div>
          </div>

          {/* Date Filter */}
          <DateFilter 
            isDark={isDark} 
            onFilterChange={handleDateFilter}
            dateField="collection_date"
            showSourceFilter={false}
            buttonLabels={{
              apply: "Apply",
              clear: "Clear"
            }}
          />

          {/* Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-4 mb-4">
            <div className="flex-1">
              <AdvancedSearchBar 
                searchOptions={searchOptions}
                onSearch={handleAdvancedSearch}
                isDark={isDark}
                placeholder="Search collection..."
                buttonText="Search"
              />
            </div>
          </div>

          

          {/* Active Filters with Summary Section - Only visible when date filter is applied */}
          {hasDateFilter && (
            <div className={`mb-4 rounded-2xl border overflow-hidden ${
              isDark ? "bg-gray-800/50 border-emerald-600/30" : "bg-white border-emerald-200"
            }`}>
              <div className={`p-4 border-b ${isDark ? "border-gray-700" : "border-gray-100"}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    <span className={`text-sm font-semibold ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                      🔍 Active Filters:
                    </span>
                    {searchTerm && (
                      <span className={`px-3 py-1.5 rounded-full text-sm flex items-center gap-1 ${
                        isDark ? "bg-gray-700 text-gray-200" : "bg-gray-100 text-gray-700"
                      }`}>
                        {searchOptions.find(opt => opt.value === searchField)?.label}: {searchTerm}
                      </span>
                    )}
                    {dateRange.start && (
                      <span className={`px-3 py-1.5 rounded-full text-sm flex items-center gap-1 ${
                        isDark ? "bg-gray-700 text-gray-200" : "bg-gray-100 text-gray-700"
                      }`}>
                        📅 From: {new Date(dateRange.start).toLocaleDateString('en-GB')}
                      </span>
                    )}
                    {dateRange.end && (
                      <span className={`px-3 py-1.5 rounded-full text-sm flex items-center gap-1 ${
                        isDark ? "bg-gray-700 text-gray-200" : "bg-gray-100 text-gray-700"
                      }`}>
                        📅 To: {new Date(dateRange.end).toLocaleDateString('en-GB')}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={clearAllFilters}
                    className={`text-sm px-4 py-1.5 rounded-lg transition-colors duration-200 flex items-center gap-1 ${
                      isDark 
                        ? "bg-red-900/40 hover:bg-red-800/60 text-red-300" 
                        : "bg-red-100 hover:bg-red-200 text-red-700"
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                    Clear All
                  </button>
                </div>
              </div>
              
              {/* Summary Section - Only visible when date filter is applied */}
              {totalCount > 0 && renderSummarySection()}
            </div>
          )}
        </div>

        <CollectionTable
          paginatedCollectionData={collectionData}
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          isDark={isDark}
          onPageChange={setCurrentPage}
          totals={calculateTotals()}
          loading={loading}
          totalItems={totalCount}
          onPageSizeChange={handlePageSizeChange} 
          pageSizeOptions={pageSizeOptions}
        />
      </div>
    </div>
  );
};

export default CollectionPage;