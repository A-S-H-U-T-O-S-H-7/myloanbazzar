// app/crm/agent-reports/page.jsx
"use client";
import toast from "react-hot-toast";
import React, { useState, useEffect } from "react";
import { ArrowLeft, RefreshCw, Download, Search, Filter } from "lucide-react";
import { useRouter } from "next/navigation";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { assignAgentAPI, formatAgentReportForUI } from "@/lib/services/assignAgentService";
import AgentReportsTable from "./AgentReportsTable";
import { exportToExcel } from "@/components/utils/exportutil";
import Swal from 'sweetalert2';

const AgentReports = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAgent, setFilterAgent] = useState("");
  const [agents, setAgents] = useState([]);
  const [error, setError] = useState(null);

  const [reports, setReports] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pageSizeOptions] = useState([10, 20, 50, 100]);

  const handlePageSizeChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1);
  };

  // Fetch agents for filter dropdown
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const response = await assignAgentAPI.getAgents();
        if (response?.success) {
          setAgents(response.data || []);
        }
      } catch (error) {
        console.error('Error fetching agents:', error);
      }
    };
    fetchAgents();
  }, []);

  const buildApiParams = () => {
    const params = {
      per_page: itemsPerPage,
      page: currentPage,
    };
    if (searchTerm.trim()) {
      params.search = searchTerm.trim();
    }
    if (filterAgent) {
      params.agent_id = filterAgent;
    }
    return params;
  };

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = buildApiParams();
      const response = await assignAgentAPI.getAgentReports(params);

      if (response && response.success) {
        const reportsData = response.data || [];
        const formattedReports = reportsData.map(formatAgentReportForUI);
        setReports(formattedReports);
        setTotalCount(response.pagination?.total || reportsData.length);
        setTotalPages(response.pagination?.total_pages || 1);

        if (reportsData.length === 0) {
          setError("No agent reports found with current filters");
        }
      } else {
        setReports([]);
        setTotalCount(0);
        setError("No agent reports found");
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setReports([]);
      setTotalCount(0);
      setError("Failed to fetch agent reports");
      toast.error("Failed to load agent reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [currentPage, itemsPerPage, filterAgent]);

  useEffect(() => {
    if (currentPage === 1) {
      fetchReports();
    } else {
      setCurrentPage(1);
    }
  }, [searchTerm]);

  const handleExportToExcel = async () => {
    const result = await Swal.fire({
      title: 'Export Agent Reports?',
      text: 'This will export all agent assignment data.',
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
      const params = { search: searchTerm || undefined, agent_id: filterAgent || undefined };
      const response = await assignAgentAPI.getAgentReports(params);

      if (response.success) {
        const headers = [
          'Sr. No.', 'CRN No.', 'Name', 'Gender', 'Phone', 'Email',
          'Applied Amount', 'ROI (%)', 'Tenure (Days)', 'Status',
          'Agent ID', 'Agent Name', 'Assigned By ID', 'Assigned By Name', 'Assigned Date'
        ];

        const dataRows = response.data.map((report, index) => [
          index + 1,
          report.crnno || 'N/A',
          report.name || 'N/A',
          report.gender || 'N/A',
          report.phone || 'N/A',
          report.email || 'N/A',
          report.applied_amount || 0,
          report.roi || 0,
          report.tenure || 0,
          report.loan_status || 'N/A',
          report.agent_id || 'N/A',
          report.agent_name || 'N/A',
          report.assigned_by_id || 'N/A',
          report.assigned_by_name || 'N/A',
          report.assigned_date || 'N/A'
        ]);

        const exportData = [headers, ...dataRows];
        exportToExcel(exportData, `agent_reports_${new Date().toISOString().split('T')[0]}`);
        toast.success('Agent reports exported successfully!');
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

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  if (loading && reports.length === 0) {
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
            Loading agent reports...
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
                Agent Assignment Reports ({totalCount})
              </h1>
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={handleExportToExcel}
                disabled={exporting || reports.length === 0}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-green-500 hover:bg-green-600 text-white"
                } ${exporting || reports.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Download className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${exporting ? 'animate-spin' : ''}`} />
                <span className="text-xs sm:text-sm">
                  {exporting ? 'Exporting...' : 'Export'}
                </span>
              </button>

              <button
                onClick={() => fetchReports()}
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
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by CRN, Name, Phone, Email..."
                className={`flex-1 px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                }`}
              />
              <button
                type="submit"
                className={`px-6 py-2.5 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                  isDark
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-emerald-500 hover:bg-emerald-600 text-white"
                }`}
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>
            </form>

            {/* Agent Filter Dropdown */}
            <div className="flex items-center gap-2 min-w-[200px]">
              <Filter className={`w-4 h-4 ${isDark ? "text-gray-400" : "text-gray-500"}`} />
              <select
                value={filterAgent}
                onChange={(e) => setFilterAgent(e.target.value)}
                className={`flex-1 px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white"
                    : "bg-white border-gray-300 text-gray-900"
                }`}
              >
                <option value="">All Agents</option>
                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name}
                  </option>
                ))}
              </select>
            </div>

            {(searchTerm || filterAgent) && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setFilterAgent("");
                  setCurrentPage(1);
                }}
                className={`px-4 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                  isDark
                    ? "bg-gray-700 hover:bg-gray-600 text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                }`}
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <AgentReportsTable
          reports={reports}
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

export default AgentReports;