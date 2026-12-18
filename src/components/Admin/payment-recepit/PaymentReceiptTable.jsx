import React from "react";
import { FileText } from "lucide-react";
import PaymentReceiptRow from "./PaymentReceiptRow";
import Pagination from "../Pagination";

const PaymentReceiptTable = ({ 
  paginatedPayments,
  filteredPayments,
  currentPage,
  totalPages,
  itemsPerPage,
  isDark,
  onPageChange,
  onPageSizeChange, 
  pageSizeOptions, 
  onUpdateClick,
  loading
}) => {
  const headers = [
    { label: "SN", width: "70px" },
    { label: "Date", width: "150px" },
    { label: "Loan No", width: "130px" },
    { label: "Name", width: "180px" },
    { label: "Email", width: "220px" },
    { label: "Phone", width: "120px" },
    { label: "Payment From", width: "110px" },
    { label: "Outstanding", width: "140px" },
    { label: "Payable", width: "120px" },
    { label: "Received", width: "120px" },
    { label: "Bank Ref", width: "130px" },
    { label: "Status", width: "100px" },
    { label: "Commission", width: "110px" },
    { label: "Action", width: "100px" }
  ];

  const headerStyle = `px-4 py-5 text-left text-xs font-bold border-r ${
    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
  }`;

  return (
    <div className={`rounded-2xl shadow-2xl border-2 overflow-hidden ${
      isDark ? "bg-gray-800 border-emerald-600/50 shadow-emerald-900/20" : "bg-white border-emerald-300 shadow-emerald-500/10"
    }`}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-max">
          <thead className={`border-b-2 ${
            isDark ? "bg-gradient-to-r from-gray-900 to-gray-800 border-emerald-600/50" : "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300"
          }`}>
            <tr>
              {headers.map((header, idx) => (
                <th key={idx} className={headerStyle} style={{ minWidth: header.width }}>
                  {header.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedPayments.map((payment, index) => (
              <PaymentReceiptRow
                key={payment.id}
                payment={payment}
                index={index}
                isDark={isDark}
                onUpdateClick={onUpdateClick}
              />
            ))}
          </tbody>
        </table>
      </div>
      
      {paginatedPayments.length === 0 && !loading && (
        <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          <div className="flex flex-col items-center space-y-4">
            <FileText className="w-16 h-16 opacity-50" />
            <p className="text-lg font-medium">No payment records found</p>
          </div>
        </div>
      )}
      
      {loading && (
        <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          <div className="flex flex-col items-center space-y-4">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-lg font-medium">Loading payments...</p>
          </div>
        </div>
      )}
      
      {totalPages > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
          totalItems={filteredPayments.length}
          itemsPerPage={itemsPerPage}
          onPageSizeChange={onPageSizeChange}
          pageSizeOptions={pageSizeOptions}
        />
      )}
    </div>
  );
};

export default PaymentReceiptTable;