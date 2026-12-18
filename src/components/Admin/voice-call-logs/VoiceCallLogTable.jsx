// components/voice-call-logs/VoiceCallLogTable.jsx
"use client";
import React from "react";
import { Phone } from "lucide-react";
import Pagination from "../Pagination";
import VoiceCallLogRow from "./VoiceCallLogRow";

const TABLE_HEADERS = [
  { label: "SR. No", width: "60px" },
  { label: "Customer", width: "180px" },
  { label: "Phone", width: "130px" },
  { label: "Campaign", width: "150px" },
  { label: "Direction", width: "100px" },
  { label: "Status", width: "140px" },
  { label: "Duration", width: "100px" },
  { label: "Start Time", width: "180px" },
  { label: "Language", width: "100px" },
  { label: "Disposition", width: "120px" },
  { label: "Actions", width: "90px" },
];

const TableSkeletonRow = ({ isDark }) => (
  <tr className={isDark ? "border-b border-gray-700" : "border-b border-gray-200"}>
    {TABLE_HEADERS.map((_, i) => (
      <td key={i} className="px-3 py-4">
        <div
          className={`h-4 rounded animate-pulse mx-auto ${
            isDark ? "bg-gray-700" : "bg-gray-200"
          }`}
          style={{ width: "70%" }}
        />
      </td>
    ))}
  </tr>
);

const EmptyState = ({ isDark, colSpan }) => (
  <tr>
    <td colSpan={colSpan} className="py-16">
      <div className={`flex flex-col items-center gap-3 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
        <Phone className="w-10 h-10 opacity-40" />
        <p className="text-base font-medium">No call logs found</p>
        <p className="text-sm">Voice calls will appear here once they are made.</p>
      </div>
    </td>
  </tr>
);

const VoiceCallLogTable = ({
  calls,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  isDark,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions,
  onView,
  loading,
}) => {
  const headerStyle = `px-3 py-3 text-center text-xs font-bold uppercase tracking-wide border-r ${
    isDark ? "text-gray-300 border-gray-700" : "text-gray-600 border-gray-200"
  }`;

  const hasCalls = Array.isArray(calls) && calls.length > 0;

  return (
    <div
      className={`rounded-2xl shadow-xl border overflow-hidden ${
        isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
      }`}
    >
      <div className="overflow-x-auto">
        <table className="w-full" style={{ minWidth: "1500px" }}>
          <thead
            className={`border-b-2 ${
              isDark
                ? "bg-gray-900 border-emerald-700/60"
                : "bg-emerald-50/70 border-emerald-200"
            }`}
          >
            <tr>
              {TABLE_HEADERS.map((header) => (
                <th key={header.label} className={headerStyle} style={{ minWidth: header.width }}>
                  {header.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && !hasCalls
              ? Array.from({ length: 6 }).map((_, i) => <TableSkeletonRow key={i} isDark={isDark} />)
              : hasCalls
              ? calls.map((call, index) => (
                  <VoiceCallLogRow
                    key={call.id ?? index}
                    call={call}
                    index={(currentPage - 1) * itemsPerPage + index}
                    isDark={isDark}
                    onView={onView}
                  />
                ))
              : <EmptyState isDark={isDark} colSpan={TABLE_HEADERS.length} />}
          </tbody>
        </table>
      </div>

      {totalPages > 0 && hasCalls && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageSizeChange={onPageSizeChange}
          pageSizeOptions={pageSizeOptions}
        />
      )}
    </div>
  );
};

export default VoiceCallLogTable;
