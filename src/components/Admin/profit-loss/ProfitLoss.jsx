"use client";
import React, { useState, useEffect } from "react";
import SearchFilter from "./SearchFilter";
import ProfitLossSummary from "./ProfitLoassSummery";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { expenseService, formatProfitLossForUI } from "@/lib/services/ExpenseService";
import { toast } from 'react-hot-toast';
import { IndianRupee, Download } from "lucide-react";
import Swal from "sweetalert2";
import { exportToExcel } from "@/components/utils/exportutil";

const ProfitLossPage = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const [selectedMonth, setSelectedMonth] = useState("--Select Month--");
  const [selectedYear, setSelectedYear] = useState("--Select Year--");
  const [profitLossData, setProfitLossData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [availableYears, setAvailableYears] = useState([]);

  useEffect(() => {
    fetchAvailableYears();
    const currentDate = new Date();
    const currentMonth = currentDate.toLocaleString('default', { month: 'long' });
    const currentYear = currentDate.getFullYear().toString();
    setSelectedMonth(currentMonth);
    setSelectedYear(currentYear);
    fetchProfitLossData(currentMonth, currentYear);
  }, []);

  const fetchAvailableYears = async () => {
    try {
      const response = await expenseService.getExpenses({ per_page: 1000 });
      if (response.success) {
        const years = [...new Set(response.data.map(item => item.year))].sort((a, b) => b - a);
        setAvailableYears(years.map(String));
      }
    } catch (error) {
      console.error('Error fetching years:', error);
      const currentYear = new Date().getFullYear();
      setAvailableYears([String(currentYear), String(currentYear - 1), String(currentYear - 2)]);
    }
  };

  const getMonthNumber = (monthName) => {
    if (!monthName || monthName === "--Select Month--") return null;
    const months = {
      'January': '01', 'February': '02', 'March': '03', 'April': '04',
      'May': '05', 'June': '06', 'July': '07', 'August': '08',
      'September': '09', 'October': '10', 'November': '11', 'December': '12'
    };
    return months[monthName];
  };

  const fetchProfitLossData = async (month = null, year = null) => {
    try {
      setLoading(true);
      
      const params = {};
      if (month && month !== "--Select Month--") {
        params.month = getMonthNumber(month);
      }
      if (year && year !== "--Select Year--") {
        params.year = year;
      }
      
      const response = await expenseService.getProfitLoss(params);
      
      if (response && response.success) {
        const formattedData = formatProfitLossForUI(response);
        setProfitLossData(formattedData);
        if (!formattedData) {
          toast.error('No data found for selected period');
        }
      } else {
        toast.error(response?.message || 'Failed to load Profit & Loss data');
        setProfitLossData(null);
      }
    } catch (error) {
      console.error('Error fetching profit-loss data:', error);
      toast.error('Error loading Profit & Loss data');
      setProfitLossData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (selectedMonth === "--Select Month--" && selectedYear === "--Select Year--") {
      toast.error('Please select at least month or year');
      return;
    }
    fetchProfitLossData(selectedMonth, selectedYear);
  };

  const formatCurrency = (amount) => {
    const numAmount = parseFloat(amount) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(numAmount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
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

  const handleExport = async () => {
    if (!profitLossData || !profitLossData.reports || profitLossData.reports.length === 0) {
      toast.error('No data to export');
      return;
    }

    const result = await Swal.fire({
      title: 'Export Profit & Loss Report?',
      text: `This will export all ${profitLossData.reports.length} transaction records.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Export!',
      cancelButtonText: 'Cancel',
      background: isDark ? '#1f2937' : '#ffffff',
      color: isDark ? '#f9fafb' : '#111827',
    });

    if (!result.isConfirmed) return;

    try {
      setExporting(true);

      Swal.fire({
        title: 'Exporting...',
        text: 'Please wait while we prepare your export.',
        allowOutsideClick: false,
        showConfirmButton: false,
        willOpen: () => Swal.showLoading(),
        background: isDark ? '#1f2937' : '#ffffff',
        color: isDark ? '#f9fafb' : '#111827',
      });

      const exportData = [];

      // Title and Period
      exportData.push(['PROFIT & LOSS STATEMENT']);
      exportData.push([`Period: ${profitLossData.month || ''} ${profitLossData.year || ''}`]);
      exportData.push([]);

      // Summary Section
      exportData.push(['SUMMARY']);
      exportData.push(['Total Expenses', formatCurrency(profitLossData.totalExpenses)]);
      exportData.push(['Total Income', formatCurrency(profitLossData.totalCollection)]);
      exportData.push(['Profit / Loss', formatCurrency(profitLossData.profitLoss)]);
      exportData.push([]);

      // Expenses Breakdown
      exportData.push(['EXPENSES BREAKDOWN']);
      if (profitLossData.expenseBreakdown) {
        if (profitLossData.expenseBreakdown.salary > 0) exportData.push(['Salary', formatCurrency(profitLossData.expenseBreakdown.salary)]);
        if (profitLossData.expenseBreakdown.mobileExpenses > 0) exportData.push(['Mobile Expenses', formatCurrency(profitLossData.expenseBreakdown.mobileExpenses)]);
        if (profitLossData.expenseBreakdown.convence > 0) exportData.push(['Convence', formatCurrency(profitLossData.expenseBreakdown.convence)]);
        if (profitLossData.expenseBreakdown.interest > 0) exportData.push(['Interest', formatCurrency(profitLossData.expenseBreakdown.interest)]);
        if (profitLossData.expenseBreakdown.electricity > 0) exportData.push(['Electricity', formatCurrency(profitLossData.expenseBreakdown.electricity)]);
        if (profitLossData.expenseBreakdown.rent > 0) exportData.push(['Rent', formatCurrency(profitLossData.expenseBreakdown.rent)]);
        if (profitLossData.expenseBreakdown.promotion > 0) exportData.push(['Promotion/Advertisement', formatCurrency(profitLossData.expenseBreakdown.promotion)]);
        if (profitLossData.expenseBreakdown.cibil > 0) exportData.push(['CIBIL', formatCurrency(profitLossData.expenseBreakdown.cibil)]);
        if (profitLossData.expenseBreakdown.others > 0) exportData.push(['Others', formatCurrency(profitLossData.expenseBreakdown.others)]);
      }
      exportData.push([]);

      // Calculate totals for reports with all new fields
      const totals = profitLossData.reports.reduce((acc, report) => {
        acc.approvedAmount += parseFloat(report.approved_amount) || 0;
        acc.disburseAmount += parseFloat(report.disburse_amount) || 0;
        acc.processFee += parseFloat(report.processfee) || 0;
        acc.processFeeGST += parseFloat(report.processfee_gst) || 0;
        acc.penalty += parseFloat(report.penalty) || 0;
        acc.penaltyGST += parseFloat(report.penalty_gst) || 0;
        acc.previousCollection += parseFloat(report.previous_collection_amount) || 0;
        acc.currentCollection += parseFloat(report.current_collection_amount) || 0;
        acc.profit += parseFloat(report.profit) || 0;
        
        // NEW FIELDS
        acc.principalAmount += parseFloat(report.principal_amount) || 0;
        acc.interest += parseFloat(report.interest) || 0;
        acc.bounceCharge += parseFloat(report.bounce_charge) || 0;
        acc.renewalCharge += parseFloat(report.renewal_charge) || 0;
        acc.renewalChargeGST += parseFloat(report.renewal_charge_gst) || 0;
        
        return acc;
      }, {
        approvedAmount: 0, 
        disburseAmount: 0, 
        processFee: 0, 
        processFeeGST: 0,
        penalty: 0, 
        penaltyGST: 0, 
        previousCollection: 0, 
        currentCollection: 0, 
        profit: 0,
        // NEW FIELDS INITIALIZATION
        principalAmount: 0,
        interest: 0,
        bounceCharge: 0,
        renewalCharge: 0,
        renewalChargeGST: 0
      });

      // Reports Summary with all new fields
      exportData.push(['TRANSACTION REPORTS SUMMARY']);
      exportData.push(['Total Approved Amount', formatCurrency(totals.approvedAmount)]);
      exportData.push(['Total Disbursed Amount', formatCurrency(totals.disburseAmount)]);
      exportData.push(['Total Process Fee', formatCurrency(totals.processFee)]);
      exportData.push(['Total Process Fee GST', formatCurrency(totals.processFeeGST)]);
      exportData.push(['Total Penalty', formatCurrency(totals.penalty)]);
      exportData.push(['Total Penalty GST', formatCurrency(totals.penaltyGST)]);
      exportData.push(['Total Principal Amount', formatCurrency(totals.principalAmount)]);
      exportData.push(['Total Interest', formatCurrency(totals.interest)]);
      exportData.push(['Total Bounce Charge', formatCurrency(totals.bounceCharge)]);
      exportData.push(['Total Renewal Charge', formatCurrency(totals.renewalCharge)]);
      exportData.push(['Total Renewal Charge GST', formatCurrency(totals.renewalChargeGST)]);
      exportData.push(['Total Previous Collection', formatCurrency(totals.previousCollection)]);
      exportData.push(['Total Current Collection', formatCurrency(totals.currentCollection)]);
      exportData.push(['Total Profit', formatCurrency(totals.profit)]);
      exportData.push([]);

      // Detailed Reports Headers with all new fields
      const headers = [
        'Date', 'Loan No', 'Status',
        'Approved Amount', 'Disburse Amount',
        'Process Fee', 'Process Fee GST',
        'Principal Amount', 'Interest',
        'Penalty', 'Penalty GST',
        'Bounce Charge',
        'Renewal Charge', 'Renewal Charge GST',
        'Previous Collection', 'Current Collection', 'Profit'
      ];
      exportData.push(headers);

      // Detailed Reports Rows with all new fields
      profitLossData.reports.forEach(report => {
        exportData.push([
          formatDate(report.collection_date),
          report.loan_no || 'N/A',
          report.loan_status === 13 ? 'Closed' : 'Open',
          parseFloat(report.approved_amount || 0).toFixed(2),
          parseFloat(report.disburse_amount || 0).toFixed(2),
          parseFloat(report.processfee || 0).toFixed(2),
          parseFloat(report.processfee_gst || 0).toFixed(2),
          parseFloat(report.principal_amount || 0).toFixed(2),
          parseFloat(report.interest || 0).toFixed(2),
          parseFloat(report.penalty || 0).toFixed(2),
          parseFloat(report.penalty_gst || 0).toFixed(2),
          parseFloat(report.bounce_charge || 0).toFixed(2),
          parseFloat(report.renewal_charge || 0).toFixed(2),
          parseFloat(report.renewal_charge_gst || 0).toFixed(2),
          parseFloat(report.previous_collection_amount || 0).toFixed(2),
          parseFloat(report.current_collection_amount || 0).toFixed(2),
          parseFloat(report.profit || 0).toFixed(2)
        ]);
      });

      // Add totals row at bottom with all new fields
      exportData.push([
        'TOTAL', '', '',
        totals.approvedAmount.toFixed(2),
        totals.disburseAmount.toFixed(2),
        totals.processFee.toFixed(2),
        totals.processFeeGST.toFixed(2),
        totals.principalAmount.toFixed(2),
        totals.interest.toFixed(2),
        totals.penalty.toFixed(2),
        totals.penaltyGST.toFixed(2),
        totals.bounceCharge.toFixed(2),
        totals.renewalCharge.toFixed(2),
        totals.renewalChargeGST.toFixed(2),
        totals.previousCollection.toFixed(2),
        totals.currentCollection.toFixed(2),
        totals.profit.toFixed(2)
      ]);

      const filename = `profit-loss_${profitLossData.month || ''}_${profitLossData.year || ''}_${new Date().toISOString().split('T')[0]}.xls`;
      exportToExcel(exportData, filename);

      Swal.close();
      toast.success(`Exported ${profitLossData.reports.length} records successfully!`);

    } catch (err) {
      console.error("Export error:", err);
      Swal.close();
      Swal.fire({
        title: 'Export Failed!',
        text: err.message || 'Failed to export data. Please try again.',
        icon: 'error',
        confirmButtonColor: '#ef4444',
        background: isDark ? '#1f2937' : '#ffffff',
        color: isDark ? '#f9fafb' : '#111827',
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark ? "bg-gray-900" : "bg-emerald-50/30"
    }`}>
      <div className="p-6 max-w-8xl mx-auto">
        {/* Header with Export Button */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className={`text-3xl font-bold bg-gradient-to-r ${
              isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
            } bg-clip-text text-transparent mb-2`}>
              Profit and Loss Statement
            </h1>
            <p className={`text-lg ${isDark ? "text-gray-300" : "text-gray-600"}`}>
              Track your business performance and financial health
            </p>
          </div>
          
          <button
            onClick={handleExport}
            disabled={exporting || !profitLossData || profitLossData.reports?.length === 0}
            className={`px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-200 font-medium ${
              isDark 
                ? "bg-green-600 hover:bg-green-700 text-white border border-green-400 shadow-lg" 
                : "bg-green-600 hover:bg-green-700 text-white shadow-md"
            } ${(exporting || !profitLossData || profitLossData.reports?.length === 0) ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 cursor-pointer'}`}
          >
            {exporting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span className="text-sm font-medium">Exporting...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span className="text-sm font-medium">Export</span>
              </>
            )}
          </button>
        </div>

        {/* Search Filter Component */}
        <SearchFilter
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
          selectedYear={selectedYear}
          setSelectedYear={setSelectedYear}
          availableYears={availableYears}
          onSearch={handleSearch}
          isDark={isDark}
        />

        {/* Loading State */}
        {loading && (
          <div className={`p-8 rounded-2xl border-2 text-center ${
            isDark ? "bg-gray-800 border-emerald-600/30" : "bg-white border-emerald-200"
          }`}>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className={`text-lg ${isDark ? "text-gray-300" : "text-gray-600"}`}>
              Loading Profit & Loss data...
            </p>
          </div>
        )}

        {/* Profit Loss Summary Component */}
        {!loading && profitLossData && (
          <ProfitLossSummary
            data={profitLossData}
            isDark={isDark}
          />
        )}

        {/* No Data State */}
        {!loading && !profitLossData && (
          <div className={`p-8 rounded-2xl border-2 text-center ${
            isDark ? "bg-gray-800 border-emerald-600/30" : "bg-white border-emerald-200"
          }`}>
            <IndianRupee className={`w-16 h-16 mx-auto mb-4 opacity-50 ${isDark ? "text-gray-500" : "text-gray-400"}`} />
            <p className={`text-lg ${isDark ? "text-gray-300" : "text-gray-600"}`}>
              No Profit & Loss data available for the selected period.
            </p>
            <p className={`text-sm mt-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
              Try selecting a different month or year.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfitLossPage;