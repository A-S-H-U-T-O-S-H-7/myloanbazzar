import React from "react";
import { RefreshCw, Smartphone } from "lucide-react";
import RegisteredAppRow from "./RegisteredRow";
import Pagination from "../Pagination";

const RegisteredAppTable = ({ 
  paginatedDownloadedAppData,
  currentPage,
  totalPages,
  itemsPerPage,
  totalItems,
  loading = false,
  isDark,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions
}) => {
  return (
    <div className={`rounded-2xl shadow-2xl border-2 overflow-hidden ${
      isDark
        ? "bg-gray-800 border-emerald-600/50 shadow-emerald-900/20"
        : "bg-white border-emerald-300 shadow-emerald-500/10"
    }`}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-max" style={{ minWidth: "1200px" }}>
          <thead className={`border-b-2 ${
            isDark
              ? "bg-gradient-to-r from-gray-900 to-gray-800 border-emerald-600/50"
              : "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300"
          }`}>
            <tr>
              <th className={`px-4 py-4 text-left text-xs font-bold border-r ${
                isDark ? "text-gray-100 border-gray-600/40" : "text-gray-700 border-gray-300/40"
              }`} style={{ minWidth: "50px" }}>
                SN
              </th>
              <th className={`px-4 py-4 text-left text-xs font-bold border-r ${
                isDark ? "text-gray-100 border-gray-600/40" : "text-gray-700 border-gray-300/40"
              }`} style={{ minWidth: "200px" }}>
                Name
              </th>
              <th className={`px-4 py-4 text-left text-xs font-bold border-r ${
                isDark ? "text-gray-100 border-gray-600/40" : "text-gray-700 border-gray-300/40"
              }`} style={{ minWidth: "250px" }}>
                Email
              </th>
              <th className={`px-4 py-4 text-left text-xs font-bold border-r ${
                isDark ? "text-gray-100 border-gray-600/40" : "text-gray-700 border-gray-300/40"
              }`} style={{ minWidth: "120px" }}>
                Phone
              </th>
              <th className={`px-4 py-4 text-left text-xs font-bold border-r ${
                isDark ? "text-gray-100 border-gray-600/40" : "text-gray-700 border-gray-300/40"
              }`} style={{ minWidth: "120px" }}>
                City
              </th>
              <th className={`px-4 py-4 text-left text-xs font-bold border-r ${
                isDark ? "text-gray-100 border-gray-600/40" : "text-gray-700 border-gray-300/40"
              }`} style={{ minWidth: "120px" }}>
                State
              </th>
              <th className={`px-4 py-4 text-left text-xs font-bold border-r ${
                isDark ? "text-gray-100 border-gray-600/40" : "text-gray-700 border-gray-300/40"
              }`} style={{ minWidth: "120px" }}>
                Enquiry Type
              </th>
              <th className={`px-4 py-4 text-left text-xs font-bold ${
                isDark ? "text-gray-100" : "text-gray-700"
              }`} style={{ minWidth: "140px" }}>
                Application Date
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center">
                  <div className={`flex flex-col items-center gap-3 ${isDark ? "text-gray-300" : "text-gray-600"}`}>
                    <RefreshCw className="w-6 h-6 animate-spin" />
                    <span className="text-sm font-medium">Loading data...</span>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedDownloadedAppData.map((item, index) => (
                <RegisteredAppRow
                  key={item.id}
                  item={item}
                  index={index}
                  isDark={isDark}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {/* Empty State */}
      {paginatedDownloadedAppData.length === 0 && !loading && (
        <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          <div className="flex flex-col items-center space-y-4">
            <Smartphone className="w-16 h-16 opacity-50" />
            <p className="text-lg font-medium">No registered users found</p>
            <p className="text-sm">Try adjusting your search criteria or filters</p>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 0 && paginatedDownloadedAppData.length > 0 && (
        <div className="mt-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            pageSizeOptions={pageSizeOptions}
          />
        </div>
      )}
    </div>
  );
};

export default RegisteredAppTable;
