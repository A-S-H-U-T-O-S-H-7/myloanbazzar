"use client";
import React from "react";
import { FileText } from "lucide-react";
import CollectionRow from "./CollectionRow";
import Pagination from "../Pagination";

const CollectionTable = ({ 
  paginatedCollectionData,
  currentPage,
  totalPages,
  itemsPerPage,
  isDark,
  onPageChange,
  onPageSizeChange, 
  pageSizeOptions,
  totals,
  loading,
  totalItems  
}) => {
  const headerStyle = `px-2 py-3 text-center text-sm font-bold border-r ${
    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
  }`;

  return (
    <>
      <div className={`rounded-2xl shadow-2xl border-2 overflow-hidden ${
        isDark
          ? "bg-gray-800 border-emerald-600/50 shadow-emerald-900/20"
          : "bg-white border-emerald-300 shadow-emerald-500/10"
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-max" style={{ minWidth: "800px" }}>
            <thead className={`border-b-2 ${
              isDark
                ? "bg-gradient-to-r from-gray-900 to-gray-800 border-emerald-600/50"
                : "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300"
            }`}>
              <tr>
                <th className={headerStyle} style={{ minWidth: "50px" }}>SN</th>
                <th className={headerStyle} style={{ minWidth: "140px" }}>Collection Date</th>
                <th className={headerStyle} style={{ minWidth: "100px" }}>CRN No</th>
                <th className={headerStyle} style={{ minWidth: "130px" }}>Loan No</th>
                <th className={headerStyle} style={{ minWidth: "200px" }}>Name</th>
                <th className={headerStyle} style={{ minWidth: "100px" }}>Admin Fee</th>
                <th className={headerStyle} style={{ minWidth: "80px" }}>GST</th>
                <th className={headerStyle} style={{ minWidth: "130px" }}>Sanction Amount</th>
                <th className={headerStyle} style={{ minWidth: "120px" }}>Disburse Date</th>
                <th className={headerStyle} style={{ minWidth: "130px" }}>Transaction Date</th>
                <th className={headerStyle} style={{ minWidth: "150px" }}>Due Date</th>
                <th className={headerStyle} style={{ minWidth: "110px" }}>Principal Amount</th>
                <th className={headerStyle} style={{ minWidth: "80px" }}>Interest</th>
                <th className={headerStyle} style={{ minWidth: "100px" }}>Penal Interest</th>
                <th className={headerStyle} style={{ minWidth: "80px" }}>Penalty</th>
                <th className={headerStyle} style={{ minWidth: "110px" }}>Bounce Charge</th>
                <th className={headerStyle} style={{ minWidth: "110px" }}>Renewal Charge</th>
                <th className={headerStyle} style={{ minWidth: "100px" }}>Collection Amount</th>
                <th className={headerStyle} style={{ minWidth: "110px" }}>Total Amount</th>
                <th className={`px-2 py-3 text-center text-sm font-bold ${
                  isDark ? "text-gray-100" : "text-gray-700"
                }`} style={{ minWidth: "80px" }}>User By</th>
              </tr>
            </thead>
            <tbody>
              {paginatedCollectionData.map((item, index) => (
                <CollectionRow
                  key={item.id || item.application_id || `collection-${currentPage}-${index}`}
                  item={item}
                  index={index}
                  isDark={isDark}
                />
              ))}
              
              {/* Totals Row with new order */}
              {paginatedCollectionData.length > 0 && (
                <tr className={`border-t-2 font-bold ${
                  isDark
                    ? "bg-gray-700 border-emerald-600/50 text-emerald-400"
                    : "bg-emerald-50 border-emerald-300 text-emerald-700"
                }`}>
                  <td className="px-4 py-4"></td>
                  <td className="px-4 py-4"></td>
                  <td className="px-4 py-4"></td>
                  <td className="px-4 py-4"></td>
                  <td className="px-4 py-4 text-sm">TOTAL</td>
                  <td className="px-4 py-4 text-sm">₹{totals.processFee.toFixed(2)}</td>
                  <td className="px-4 py-4 text-sm">₹{totals.gst.toFixed(2)}</td>
                  <td className="px-4 py-4 text-sm">₹{totals.sanctionAmount.toFixed(2)}</td>
                  <td className="px-4 py-4"></td>
                  <td className="px-4 py-4"></td>
                  <td className="px-4 py-4"></td>
                  <td className="px-4 py-4 text-sm">₹{totals.principalAmount?.toFixed(2) || '0.00'}</td>
                  <td className="px-4 py-4 text-sm">₹{totals.interest.toFixed(2)}</td>
                  <td className="px-4 py-4 text-sm">₹{totals.penalInterest.toFixed(2)}</td>
                  <td className="px-4 py-4 text-sm">₹{totals.penalty.toFixed(2)}</td>
                  <td className="px-4 py-4 text-sm">₹{totals.bounceCharge.toFixed(2)}</td>
                  <td className="px-4 py-4 text-sm">₹{totals.renewalCharge.toFixed(2)}</td>
                  <td className="px-4 py-4 text-sm">₹{totals.collectionAmount.toFixed(2)}</td>
                  <td className="px-4 py-4 text-sm">₹{totals.totalAmount.toFixed(2)}</td>
                  <td className="px-4 py-4"></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Empty State */}
        {paginatedCollectionData.length === 0 && !loading && (
          <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            <div className="flex flex-col items-center space-y-4">
              <FileText className="w-16 h-16 opacity-50" />
              <p className="text-lg font-medium">No collection data found</p>
              <p className="text-sm">Try adjusting your search criteria or filters</p>
            </div>
          </div>
        )}

        {loading && (
          <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            <div className="flex flex-col items-center space-y-4">
              <FileText className="w-16 h-16 opacity-50" />
              <p className="text-lg font-medium">Loading collection data...</p>
            </div>
          </div>
        )}

        {totalPages > 0 && (
          <div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
              totalItems={totalItems || paginatedCollectionData.length}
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

export default CollectionTable;