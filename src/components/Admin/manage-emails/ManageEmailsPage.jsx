"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import AdvancedSearchBar from "../AdvanceSearchBar";
import DateFilter from "../DateFilter";
import ManageEmailsTable from "./ManageEmailsTable";
import { manageEmailAPI } from "@/lib/services/ManageEmailServices";
import { useThemeStore } from "@/lib/store/useThemeStore";

const statusOptions = [
  "sent", "dropped", "invalid", "bounced", "opened",
  "clicked", "unsubscribed", "pending", "spam",
].map((status) => ({ value: status, label: status[0].toUpperCase() + status.slice(1) }));

export default function ManageEmailsPage() {
  const router = useRouter();
  const isDark = useThemeStore((state) => state.theme === "dark");
  const [emails, setEmails] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, total_pages: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [status, setStatus] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchEmails = async () => {
      setLoading(true);
      try {
        const response = await manageEmailAPI.getEmails({
          per_page: itemsPerPage,
          page: currentPage,
          status,
          date_from: dateRange.start,
          date_to: dateRange.end,
        });
        if (!response?.success || !Array.isArray(response.data)) {
          throw new Error(response?.message || "Unable to load emails");
        }
        if (active) {
          setEmails(response.data);
          setPagination(response.pagination || { total: response.data.length, total_pages: 1 });
        }
      } catch (error) {
        if (active) {
          setEmails([]);
          setPagination({ total: 0, total_pages: 0 });
          toast.error(error?.message || "Failed to fetch emails");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchEmails();
    return () => { active = false; };
  }, [currentPage, itemsPerPage, status, dateRange.start, dateRange.end, refreshKey]);

  const handleSearch = ({ term }) => {
    setCurrentPage(1);
    setStatus(term.trim());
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
              <h1 className={`text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r ${isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"} bg-clip-text text-transparent`}>Manage Emails ({pagination.total})</h1>
            </div>
            <button type="button" onClick={() => setRefreshKey((key) => key + 1)} disabled={loading} className={`px-4 py-2 rounded-xl font-medium flex items-center gap-2 ${isDark ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-800"} ${loading ? "opacity-50 cursor-not-allowed" : ""}`}><RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />Refresh</button>
          </div>

          <DateFilter isDark={isDark} onFilterChange={handleDateFilter} dateField="created_at" showSourceFilter={false} buttonLabels={{ apply: "Apply", clear: "Clear" }} />

          <div className="mb-6 md:grid md:grid-cols-2">
            <AdvancedSearchBar
              searchOptions={[{ value: "status", label: "Status", options: statusOptions }]}
              onSearch={handleSearch}
              isDark={isDark}
              buttonText="Filter"
              hideFieldSelect
            />
          </div>
        </div>

        <ManageEmailsTable emails={emails} currentPage={currentPage} totalPages={pagination.total_pages || 0} itemsPerPage={itemsPerPage} totalItems={pagination.total || 0} isDark={isDark} loading={loading} onPageChange={setCurrentPage} onPageSizeChange={(size) => { setItemsPerPage(size); setCurrentPage(1); }} />
      </div>
    </div>
  );
}
