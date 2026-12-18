"use client";

import { Mail } from "lucide-react";
import Pagination from "../Pagination";

const formatDate = (value) => {
  if (!value) return "N/A";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};

export default function ManageEmailsTable({ emails, currentPage, totalPages, itemsPerPage, totalItems, isDark, loading, onPageChange, onPageSizeChange }) {
  const headerStyle = `px-3 py-3 text-center text-sm font-bold border-r ${isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"}`;
  const cellStyle = `px-3 py-4 text-center border-r ${isDark ? "border-gray-600/80 text-gray-100" : "border-gray-400/60 text-gray-900"}`;

  return (
    <div className={`rounded-2xl shadow-2xl border-2 overflow-hidden ${isDark ? "bg-gray-800 border-emerald-600/50 shadow-emerald-900/20" : "bg-white border-emerald-300 shadow-emerald-500/10"}`}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px]">
          <thead className={`border-b-2 ${isDark ? "bg-gradient-to-r from-gray-900 to-gray-800 border-emerald-600/50" : "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300"}`}>
            <tr>
              {["SN", "CRN No.", "Customer Name", "Email", "Purpose", "Status", "Created At"].map((heading) => <th key={heading} className={headerStyle}>{heading}</th>)}
            </tr>
          </thead>
          <tbody>
            {emails.map((email, index) => (
              <tr key={email.id} className={`border-b transition-colors ${isDark ? "border-emerald-700 hover:bg-gray-700/50" : "border-emerald-300 hover:bg-neutral-300/70"} ${index % 2 === 0 ? (isDark ? "bg-gray-700/30" : "bg-neutral-200") : (isDark ? "bg-gray-800/30" : "bg-neutral-200/60")}`}>
                <td className={cellStyle}><span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mx-auto ${isDark ? "bg-emerald-900/50 text-emerald-300" : "bg-emerald-100 text-emerald-700"}`}>{(currentPage - 1) * itemsPerPage + index + 1}</span></td>
                <td className={cellStyle}>{email.crnno || "N/A"}</td>
                <td className={cellStyle}>{email.user_name || "N/A"}</td>
                <td className={cellStyle}>{email.user_email || "N/A"}</td>
                <td className={cellStyle}>{email.purpose || "N/A"}</td>
                <td className={cellStyle}><span className={`px-3 py-1 rounded-full text-xs font-semibold border ${email.status?.toLowerCase() === "sent" ? (isDark ? "bg-green-900/50 text-green-300 border-green-700" : "bg-green-100 text-green-800 border-green-200") : (isDark ? "bg-amber-900/50 text-amber-300 border-amber-700" : "bg-amber-100 text-amber-800 border-amber-200")}`}>{email.status || "N/A"}</span></td>
                <td className={cellStyle}>{formatDate(email.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {emails.length === 0 && <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}><Mail className="w-16 h-16 opacity-50 mx-auto mb-4" /><p className="text-lg font-medium">{loading ? "Loading emails..." : "No emails found"}</p></div>}
      {totalPages > 0 && <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} totalItems={totalItems} itemsPerPage={itemsPerPage} onPageSizeChange={onPageSizeChange} pageSizeOptions={[10, 20, 50, 100, 150, 200]} />}
    </div>
  );
}
