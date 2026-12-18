// app/crm/mis/page.jsx
"use client";
import React, { useState } from "react";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { MISService, calculateSummaryStats } from "@/lib/services/MISService";
import MISFilters from "./MISFilters";
import MISSummaryCards from "./MISSummaryCards";
import MISTable from "./MISTable";
import MISYearlyReportDesign from "./MISYearlyReportDesign";
import {exportMIS} from "./exportMIS";
import toast from "react-hot-toast";
import Swal from "sweetalert2";

const MISPage = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [disbursementData, setDisbursementData] = useState([]);
  const [summaryStats, setSummaryStats] = useState({
    totalDisbursedCount: 0,
    totalDisbursedAmount: 0,
    totalCollectedCount: 0,
    totalCollectedAmount: 0,
    partialCollectionCount: 0,
    partialCollectionAmount: 0,
    partialPendingAmount: 0,
    partialPendingNormalInterest: 0,
    partialPendingPenalInterest: 0,
    partialPendingPenalty: 0,
    balanceDueCount: 0,
    balanceDueAmount: 0,
    totalNormalInterest: 0,
    totalPenaltyInterest: 0,
    totalPenalty: 0,
    totalPendingOsCount: 0,
    totalPendingOsAmount: 0,
    totalPendingOsNormalInterest: 0,
    totalPendingOsPenalInterest: 0,
    totalPendingOsPenalty: 0
  });
  
  const [filters, setFilters] = useState({ fromDate: "", toDate: "" });

  const fetchDisbursementData = async (fromDate, toDate) => {
    if (!fromDate || !toDate) return;
    
    try {
      setLoading(true);
      
      const response = await MISService.getDisbursementData(fromDate, toDate);
      
      if (response.success) {
        const data = response.data || [];
        setDisbursementData(data);
        
        if (response.summary) {
          const { disbursement, collection, partialCollection, balance, total_pending_os } = response.summary;
          
          setSummaryStats({
            totalDisbursedCount: disbursement.total_applications || 0,
            totalDisbursedAmount: parseFloat(disbursement.total_amounts || 0),
            totalCollectedCount: (collection.total_applications || 0) + (partialCollection.total_applications || 0),
            totalCollectedAmount: parseFloat(collection.total_amounts || 0) + parseFloat(partialCollection.total_amounts || 0),
            partialCollectionCount: partialCollection.total_applications || 0,
            partialCollectionAmount: parseFloat(partialCollection.total_amounts || 0),
            partialPendingAmount: parseFloat(partialCollection.total_pending_amounts || 0),
            partialPendingNormalInterest: parseFloat(partialCollection.total_pending_normal_interest || 0),
            partialPendingPenalInterest: parseFloat(partialCollection.total_pending_penal_interest || 0),
            partialPendingPenalty: parseFloat(partialCollection.total_pending_penalty || 0),
            balanceDueCount: balance.total_applications || 0,
            balanceDueAmount: parseFloat(balance.total_amounts || 0),
            totalNormalInterest: parseFloat(balance.total_normal_interest || 0),
            totalPenaltyInterest: parseFloat(balance.total_penal_interest || 0),
            totalPenalty: parseFloat(balance.total_penalty || 0),
            totalPendingOsCount: total_pending_os?.total_applications || 0,
            totalPendingOsAmount: parseFloat(total_pending_os?.total_amounts || 0),
            totalPendingOsNormalInterest: parseFloat(total_pending_os?.normal_interest || 0),
            totalPendingOsPenalInterest: parseFloat(total_pending_os?.penal_interest || 0),
            totalPendingOsPenalty: parseFloat(total_pending_os?.penality || 0)
          });
        } else {
          const stats = calculateSummaryStats(data);
          setSummaryStats(stats);
        }
      } else {
        toast.error(response.message || "Failed to fetch MIS data");
      }
    } catch (error) {
      console.error("Error fetching MIS data:", error);
      toast.error("Failed to fetch MIS data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = async ({ fromDate, toDate }) => {
    if (!fromDate || !toDate) {
      toast.error("Please select both from and to dates");
      return;
    }
    
    setFilters({ fromDate, toDate });
    await fetchDisbursementData(fromDate, toDate);
  };

  const handleRefresh = () => {
    if (filters.fromDate && filters.toDate) {
      fetchDisbursementData(filters.fromDate, filters.toDate);
      toast.success("Data refreshed");
    } else {
      toast.error("Please apply filters first");
    }
  };

  const handleExport = async () => {
  if (!filters.fromDate || !filters.toDate) {
    toast.error("Please apply filters before exporting");
    return;
  }

  const result = await Swal.fire({
    title: 'Export MIS Report?',
    text: `Export disbursement data from ${filters.fromDate} to ${filters.toDate}`,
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
    
    const response = await MISService.getAllDisbursementData(filters.fromDate, filters.toDate);
    
    if (response.success && response.data && response.data.length > 0) {
      const exportData = [];
      
      // Add empty row for spacing
      exportData.push([]);
      
      // DISBURSEMENT SUMMARY section
      exportData.push(['DISBURSEMENT SUMMARY']);
      exportData.push(['Total Disbursed Count', summaryStats.totalDisbursedCount]);
      exportData.push(['Total Disbursed Amount', summaryStats.totalDisbursedAmount]);
      exportData.push([]);
      
      // COLLECTION SUMMARY section
      exportData.push(['COLLECTION SUMMARY']);  
      exportData.push(['Total Collected Count', summaryStats.totalCollectedCount]);
      exportData.push(['Total Collected Amount', summaryStats.totalCollectedAmount]);
      exportData.push(['Partial Collection Count', summaryStats.partialCollectionCount || 0]);
      exportData.push(['Partial Collection Amount', summaryStats.partialCollectionAmount || 0]);
      exportData.push([]);  
      
      // BALANCE SUMMARY section
      exportData.push(['BALANCE SUMMARY']);
      exportData.push(['Balance Due Count', summaryStats.balanceDueCount]);
      exportData.push(['Balance Due Amount', summaryStats.balanceDueAmount]);
      exportData.push(['Total Normal Interest', summaryStats.totalNormalInterest]);
      exportData.push(['Total Penalty Interest', summaryStats.totalPenaltyInterest]);
      exportData.push(['Total Penalty', summaryStats.totalPenalty]);
      exportData.push([]); 
      
      // DETAILED REPORT section
      exportData.push(['DETAILED REPORT']);
      exportData.push([`Total Records: ${response.data.length}`]);
      exportData.push([]);  
      
      // Headers - Removed Total Amount header
      const headers = [
        'Loan No', 'Customer Name', 'Phone', 'Email',
        'Sanction Amount', 'Process Fee (Net)', 'Process %', 'GST', 'Disbursement Amount',
        'ROI (%)', 'Tenure (Days)',
        'Due Date', 'Ledger Balance', 'Total Collection', 'Last Collection Date',
        'Principal Amount', 'Normal Interest', 'Penalty', 'Penalty Interest', 'Total Overdue Amount', 'Loan Status'
      ];
      exportData.push(headers);
      
      // Data rows - Using record.total_amount directly for Total Overdue Amount
      response.data.forEach(record => {
        const netProcessFee = (parseFloat(record.process_fee) || 0) - (parseFloat(record.gst) || 0);
        const disbursementAmt = (parseFloat(record.approved_amount) || 0) - (parseFloat(record.process_fee) || 0);
        const roiValue = record.roi ? `'${record.roi}` : "'0";

        let status = '';
        if (record.loan_status === 13) {
          status = 'Closed';
        } else if (record.ovedays > 0) {
          status = `Overdue (${record.ovedays} days)`;
        } else {
          status = 'Open';
        }
        
        exportData.push([
          record.loan_no || 'N/A',
          record.fullname,
          record.phone,
          record.email || 'N/A',
          record.approved_amount,
          netProcessFee.toFixed(2),
          record.process_percent ? `${record.process_percent}%` : '0%',
          record.gst || '0',
          disbursementAmt.toFixed(2),
          `${roiValue}%`, 
          `${record.tenure} days`,
          record.duedate,
          record.ledger_balance,
          record.total_collection || '0',
          record.last_collection_date || 'N/A',
          record.principal_amount || '0',
          record.normal_interest || '0',
          record.penalty_amount || '0',
          record.penal_interest || '0',
          record.total_amount || '0', 
          status
        ]);
      });
      
      // Use the exportMIS utility
      exportMIS(exportData, `mis-report-${filters.fromDate}-to-${filters.toDate}`, {
        title: 'MIS REPORT',
        subtitle: `Period: ${filters.fromDate} to ${filters.toDate}`
      });
      
      toast.success(`Exported ${response.data.length} records successfully!`);
    } else {
      toast.error("No data to export");
    }
  } catch (err) {
    console.error("Export error:", err);
    toast.error("Failed to export data. Please try again.");
  } finally {
    setExporting(false);
  }
};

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
              <h1 className={`text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r ${
                isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
              } bg-clip-text text-transparent`}>
                MIS Dashboard 
              </h1> 
            </div>
            
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={handleRefresh}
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
                disabled={exporting || !filters.fromDate}
                className={`px-3 sm:px-4 py-2 cursor-pointer rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-green-500 hover:bg-green-600 text-white"
                } ${(exporting || !filters.fromDate) ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Download className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${exporting ? 'animate-spin' : ''}`} />
                <span className="text-xs sm:text-sm">{exporting ? 'Exporting...' : 'Export'}</span>
              </button>
            </div>
          </div>

          <MISFilters 
            isDark={isDark} 
            onApply={handleApplyFilters}
            loading={loading}
          />

          <div className="mb-6">
            <MISYearlyReportDesign isDark={isDark} />
          </div>

          <MISSummaryCards 
            isDark={isDark} 
            stats={summaryStats}
            loading={loading && disbursementData.length === 0}
          />

          {filters.fromDate && filters.toDate && (
            <div className={`mb-4 px-4 py-2 rounded-lg inline-flex items-center gap-2 ${
              isDark ? "bg-emerald-900/20 text-emerald-300" : "bg-emerald-100 text-emerald-700"
            }`}>
              <span className="text-sm font-medium">
                Showing {disbursementData.length} records
              </span>
              <span className="text-xs">
                (Disbursements from {filters.fromDate} | Collections up to {filters.toDate})
              </span>
            </div>
          )}
        </div>

        <MISTable
          data={disbursementData}
          isDark={isDark}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default MISPage;
