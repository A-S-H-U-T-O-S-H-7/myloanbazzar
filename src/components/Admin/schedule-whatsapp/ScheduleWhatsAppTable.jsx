// app/crm/schedule-whatsapp/ScheduleWhatsAppTable.jsx
"use client";
import React from "react";
import { FileText, Loader } from "lucide-react";
import ScheduleWhatsAppRow from "./ScheduleWhatsAppRow";
import Pagination from "../Pagination";

const ScheduleWhatsAppTable = ({
  paginatedData,
  totalItems,
  currentPage,
  totalPages,
  itemsPerPage,
  isDark,
  loading = false,
  selectedIds = [],
  onSelect,
  onSelectAll,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100, 150, 200],
}) => {
  const isAllSelected = paginatedData.length > 0 && 
    paginatedData.every(item => selectedIds.includes(item.id));

  return (
    <>
      <div
        className={`rounded-2xl shadow-2xl border-2 overflow-hidden ${
          isDark
            ? "bg-gray-800 border-emerald-600/50 shadow-emerald-900/20"
            : "bg-white border-emerald-300 shadow-emerald-500/10"
        }`}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-max" style={{ minWidth: "1200px" }}>
            <thead
              className={`border-b-2 ${
                isDark
                  ? "bg-gradient-to-r from-gray-900 to-gray-800 border-emerald-600/50"
                  : "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300"
              }`}
            >
              <tr>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "50px" }}
                >
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={onSelectAll}
                    className={`w-4 h-4 rounded cursor-pointer ${
                      isDark
                        ? "bg-gray-700 border-gray-600 text-emerald-500 focus:ring-emerald-500"
                        : "bg-white border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    }`}
                  />
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "50px" }}
                >
                  SN
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "100px" }}
                >
                  Application ID
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "120px" }}
                >
                  Transaction Date
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "120px" }}
                >
                  Due Date
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "180px" }}
                >
                  User Name
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "130px" }}
                >
                  User Phone
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold ${
                    isDark ? "text-gray-100" : "text-gray-700"
                  }`}
                  style={{ minWidth: "130px" }}
                >
                  Approved Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-2 py-16 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <Loader className="w-5 h-5 animate-spin" />
                      <span className={isDark ? "text-gray-300" : "text-gray-600"}>
                        Loading schedule data...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((item, index) => (
                  <ScheduleWhatsAppRow
                    key={item.id || `sch-${index}`}
                    item={item}
                    index={index}
                    isDark={isDark}
                    isSelected={selectedIds.includes(item.id)}
                    onSelect={onSelect}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && paginatedData.length === 0 && (
          <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            <div className="flex flex-col items-center space-y-4">
              <FileText className="w-16 h-16 opacity-50" />
              <p className="text-lg font-medium">No schedule data found</p>
              <p className="text-sm">Try adjusting your search criteria or filters</p>
            </div>
          </div>
        )}

        {!loading && totalPages > 0 && (
          <div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageSizeChange={onPageSizeChange}
              pageSizeOptions={pageSizeOptions}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default ScheduleWhatsAppTable;