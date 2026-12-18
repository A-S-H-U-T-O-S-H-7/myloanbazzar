"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import AdvancedSearchBar from "../AdvanceSearchBar";
import DateFilter from "../DateFilter";
import ManageLeadsTable from "./ManageLeadsTable";
import { manageLeadsAPI } from "@/lib/services/ManageLeadsServices";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { APPLICATION_STATUS } from "@/utils/applicationStatus";

const statusOptions = Object.values(APPLICATION_STATUS)
  .filter(({ id }) => id >= 1 && id <= 13)
  .map(({ id, name }) => ({ value: String(id), label: name }));

export default function ManageLeadsPage() {
  const router = useRouter();
  const isDark = useThemeStore((state) => state.theme === "dark");
  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, total_pages: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchLeads = async () => {
      setLoading(true);
      try {
        const response = await manageLeadsAPI.getLeads({
          page: currentPage,
          per_page: itemsPerPage,
          search,
          status,
          date_from: dateRange.start,
          date_to: dateRange.end,
        });
        if (!response?.success || !Array.isArray(response.data)) {
          throw new Error(response?.message || "Unable to load leads");
        }
        if (active) {
          setLeads(response.data);
          setPagination(response.pagination || { total: response.data.length, total_pages: 1 });
        }
      } catch (error) {
        if (active) {
          setLeads([]);
          setPagination({ total: 0, total_pages: 0 });
          toast.error(error?.message || "Failed to fetch leads");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchLeads();
    return () => { active = false; };
  }, [currentPage, itemsPerPage, search, status, dateRange.start, dateRange.end, refreshKey]);

  const handleSearch = ({ field, term }) => {
    setCurrentPage(1);
    if (!field) {
      setSearch("");
      setStatus("");
    } else if (field === "status") {
      setStatus(term);
    } else {
      setSearch(term);
    }
  };

  const handleDateFilter = ({ dateRange: range }) => {
    setCurrentPage(1);
    setDateRange(range || { start: "", end: "" });
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-gray-900" : "bg-neutral-300"}`}>
      <div className="p-0 md:p-4">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <button type="button" aria-label="Go back" onClick={() => router.back()} className={`p-2.5 sm:p-3 rounded-xl transition-all duration-200 hover:scale-105 border ${isDark ? "hover:bg-gray-800 bg-gray-800/50 border-emerald-600/30" : "hover:bg-emerald-50 bg-emerald-50/50 border-emerald-200"}`}><ArrowLeft className={`w-5 h-5 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} /></button>
              <h1 className={`text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r ${isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"} bg-clip-text text-transparent`}>Manage Leads ({pagination.total})</h1>
            </div>
            <button type="button" onClick={() => setRefreshKey((key) => key + 1)} disabled={loading} className={`px-4 py-2 rounded-xl font-medium flex items-center gap-2 text-xs sm:text-sm ${isDark ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-800"} ${loading ? "opacity-50 cursor-not-allowed" : ""}`}><RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />Refresh</button>
          </div>

          <DateFilter isDark={isDark} onFilterChange={handleDateFilter} dateField="created_at" showSourceFilter={false} buttonLabels={{ apply: "Apply", clear: "Clear" }} />

          <div className="mb-6 md:grid md:grid-cols-2">
            <AdvancedSearchBar
              searchOptions={[{ value: "search", label: "Search" }, { value: "status", label: "Status", options: statusOptions }]}
              onSearch={handleSearch}
              isDark={isDark}
              buttonText="Filter"
              placeholder="Search leads..."
            />
          </div>
        </div>

        <ManageLeadsTable leads={leads} currentPage={currentPage} totalPages={pagination.total_pages || 0} itemsPerPage={itemsPerPage} totalItems={pagination.total || 0} isDark={isDark} loading={loading} onPageChange={setCurrentPage} onPageSizeChange={(size) => { setItemsPerPage(size); setCurrentPage(1); }} />
      </div>
    </div>
  );
}
