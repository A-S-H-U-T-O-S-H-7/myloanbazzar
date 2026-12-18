import React from "react";
import { Landmark } from "lucide-react";
import Pagination from "../../Pagination";
import EmandateRow from "./E-MandateRow";

const EmandateTable = ({ 
  deposits,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  isDark,
  onPageChange,
  onPageSizeChange, 
  pageSizeOptions,
  onEditClick,
  loading
}) => {

  const SrNo = (currentPage - 1) * itemsPerPage;

  const headerStyle = `px-2 py-3 text-center text-sm font-bold border-r ${
    isDark ? "text-gray-100 border-gray-600/40" : "text-gray-700 border-gray-300/40"
  }`;
  

  return (
    <>
      <div className={`rounded-2xl shadow-2xl border-2 overflow-hidden ${
        isDark
          ? "bg-gray-800 border-emerald-600/50 shadow-emerald-900/20"
          : "bg-white border-emerald-300 shadow-emerald-500/10"
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-max" style={{ minWidth: "1000px" }}> 
            <thead className={`border-b-2 ${
              isDark
                ? "bg-gradient-to-r from-gray-900 to-gray-800 border-emerald-600/50"
                : "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300"
            }`}>
              <tr>
                <th className={headerStyle} style={{ minWidth: "80px" }}>Sr No</th>
                <th className={headerStyle} style={{ minWidth: "120px" }}>Loan No</th>
                <th className={headerStyle} style={{ minWidth: "150px" }}>Customer Name</th>
                <th className={headerStyle} style={{ minWidth: "120px" }}>Emandate No</th>
                <th className={headerStyle} style={{ minWidth: "150px" }}>Bank Name</th>
                <th className={headerStyle} style={{ minWidth: "140px" }}>E-Mandate Hit Date</th>
                <th className={headerStyle} style={{ minWidth: "120px" }}>Amount</th>
                <th className={headerStyle} style={{ minWidth: "100px" }}>User / Added On</th>
                <th className={headerStyle} style={{ minWidth: "120px" }}>Status</th>
                <th className={headerStyle} style={{ minWidth: "100px" }}>Edit</th>
              </tr>
            </thead>
            <tbody>
              {deposits.map((deposit, idx) => (
                <EmandateRow
                  key={deposit.id}
                  deposit={deposit}
                  index={SrNo + idx}
                  isDark={isDark}
                  onEditClick={onEditClick}
                />
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className={`inline-block animate-spin rounded-full h-8 w-8 border-b-2 ${
              isDark ? "border-emerald-400" : "border-emerald-600"
            }`}></div>
          </div>
        )}
        
        {/* Empty State */}
        {!loading && deposits.length === 0 && (
          <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            <div className="flex flex-col items-center space-y-4">
              <Landmark className="w-16 h-16 opacity-50" />
              <p className="text-lg font-medium">No e-mandate deposits found</p>
              <p className="text-sm">Try adjusting your search criteria</p>
            </div>
          </div>
        )}
        
        {/* Pagination */}
        {totalPages > 0 && (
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

export default EmandateTable;