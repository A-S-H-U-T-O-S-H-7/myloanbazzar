import React from "react";
import { FileText, Loader } from "lucide-react";
import UPICollectionRow from "./UPICollectionRow";
import Pagination from "../Pagination";

const UPICollectionTable = ({
  paginatedUPICollectionData,
  filteredUPICollectionData,
  totalItems,
  currentPage,
  totalPages,
  itemsPerPage,
  isDark,
  loading = false,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100, 150, 200],
}) => {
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
          <table className="w-full min-w-max" style={{ minWidth: "800px" }}>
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
                  SN
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "100px" }}
                >
                  Payment Date
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "80px" }}
                >
                  CRN No
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "100px" }}
                >
                  Loan No
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "150px" }}
                >
                  Customer Name
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "100px" }}
                >
                  Bank RRN
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "130px" }}
                >
                  Payer Name
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "100px" }}
                >
                  Payer Mobile
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "180px" }}
                >
                  Payer VA/UPI ID
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "100px" }}
                >
                  Payer Amount
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "90px" }}
                >
                  Transaction Status
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold border-r ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "90px" }}
                >
                  Txn Completion Date
                </th>
                <th
                  className={`px-2 py-4 text-left text-xs font-bold ${
                    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
                  }`}
                  style={{ minWidth: "100px" }}
                >
                  Created At
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="13" className="px-2 py-16 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <Loader className="w-5 h-5 animate-spin" />
                      <span className={isDark ? "text-gray-300" : "text-gray-600"}>
                        Loading UPI collection data...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedUPICollectionData.map((item, index) => (
                  <UPICollectionRow
                    key={item.id || `${item.loanNo}-${item.bankRRN}-${index}`}
                    item={item}
                    index={index}
                    isDark={isDark}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && paginatedUPICollectionData.length === 0 && (
          <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            <div className="flex flex-col items-center space-y-4">
              <FileText className="w-16 h-16 opacity-50" />
              <p className="text-lg font-medium">No UPI collection data found</p>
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

export default UPICollectionTable;