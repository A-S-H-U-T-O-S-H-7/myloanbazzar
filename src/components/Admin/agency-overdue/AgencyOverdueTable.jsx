import React from "react";
import { Users } from "lucide-react";
import AgencyOverdueRow from "./AgencyOverdueRow";

const AgencyOverdueTable = ({ applicants, isDark, loading, onOverdueAmountClick, onView }) => {
  return (
    <div
      className={`rounded-2xl shadow-2xl border-2 overflow-hidden relative ${
        isDark ? "bg-gray-800 border-emerald-600/50 shadow-emerald-900/20" : "bg-white border-emerald-300 shadow-emerald-500/10"
      }`}
    >
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/20 backdrop-blur-[1px] rounded-2xl">
          <div
            className={`flex flex-col items-center gap-3 px-8 py-5 rounded-xl shadow-xl ${
              isDark ? "bg-gray-800 border border-emerald-700/50" : "bg-white border border-emerald-200"
            }`}
          >
            <svg
              className={`w-9 h-9 animate-spin ${isDark ? "text-emerald-400" : "text-emerald-600"}`}
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            <p className={`text-sm font-semibold ${isDark ? "text-gray-300" : "text-gray-700"}`}>
              Loading applicants...
            </p>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-max" style={{ minWidth: "900px" }}>
          <thead
            className={`border-b-2 ${
              isDark ? "bg-gradient-to-r from-gray-900 to-gray-800 border-emerald-600/50" : "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300"
            }`}
          >
            <tr>
              {["SN", "Call", "Loan No.", "Due Date", "Name", "Phone", "E-mail", "Balance", "Overdue Amt.", "View"].map((label) => (
                <th
                  key={label}
                  className={`px-4 py-5 text-center text-sm font-bold border-r last:border-r-0 ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {applicants.map((applicant, index) => (
              <AgencyOverdueRow
                key={applicant.id || index}
                applicant={applicant}
                index={index}
                isDark={isDark}
                onOverdueAmountClick={onOverdueAmountClick}
                onView={onView}
              />
            ))}
          </tbody>
        </table>
      </div>

      {applicants.length === 0 && !loading && (
        <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          <div className="flex flex-col items-center space-y-4">
            <Users className="w-16 h-16 opacity-50" />
            <p className="text-lg font-medium">No agency overdue applicants found</p>
            <p className="text-sm">Try adjusting your search criteria</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgencyOverdueTable;
