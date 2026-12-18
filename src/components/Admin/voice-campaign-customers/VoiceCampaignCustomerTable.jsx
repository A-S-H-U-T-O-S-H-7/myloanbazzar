// components/voice-campaign-customers/VoiceCampaignCustomerTable.jsx
"use client";
import React from "react";
import { FileText } from "lucide-react";
import Pagination from "../Pagination";
import VoiceCampaignCustomerRow from "./VoiceCampaignCustomerRow";

const VoiceCampaignCustomerTable = ({ 
  customers,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  isDark,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions,
  onView,
  loading
}) => {

  const headerStyle = `px-2 py-3 text-center text-sm font-bold border-r ${
    isDark ? "text-gray-100 border-gray-600/40" : "text-gray-700 border-gray-300/40"
  }`;

  const tableHeaders = [
    { label: "SR. No", width: "60px" },
    { label: "Customer", width: "180px" },
    { label: "Phone", width: "130px" },
    { label: "Loan ID", width: "150px" },
    { label: "Campaign ID", width: "150px" },
    { label: "Language", width: "100px" },
    { label: "Loan Amount", width: "120px" },
    { label: "EMI Amount", width: "120px" },
    { label: "Due Date", width: "120px" },
    { label: "Overdue", width: "120px" },
    { label: "Status", width: "110px" },
    { label: "Created", width: "120px" },
    { label: "Actions", width: "100px" },
  ];

  return (
    <>
      <div className={`rounded-2xl shadow-2xl border-2 overflow-hidden ${
        isDark
          ? "bg-gray-800 border-emerald-600/50 shadow-emerald-900/20"
          : "bg-white border-emerald-300 shadow-emerald-500/10"
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-max" style={{ minWidth: "1600px" }}>
            <thead className={`border-b-2 ${
              isDark
                ? "bg-gradient-to-r from-gray-900 to-gray-800 border-emerald-600/50"
                : "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300"
            }`}>
              <tr>
                {tableHeaders.map((header, index) => (
                  <th 
                    key={index}
                    className={headerStyle}
                    style={{ minWidth: header.width }}
                  >
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {customers.map((customer, index) => (
                <VoiceCampaignCustomerRow
                  key={customer.id || index}
                  customer={customer}
                  index={(currentPage - 1) * itemsPerPage + index}
                  isDark={isDark}
                  onView={onView}
                />
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Empty State */}
        {customers.length === 0 && !loading && (
          <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            <div className="flex flex-col items-center space-y-4">
              <FileText className="w-16 h-16 opacity-50" />
              <p className="text-lg font-medium">No customers found</p>
              <p className="text-sm">Try adjusting your search filters</p>
            </div>
          </div>
        )}
        
        {loading && customers.length === 0 && (
          <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto"></div>
              <p className="text-lg font-medium">Loading customers...</p>
            </div>
          </div>
        )}

        {totalPages > 0 && customers.length > 0 && (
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

export default VoiceCampaignCustomerTable;
