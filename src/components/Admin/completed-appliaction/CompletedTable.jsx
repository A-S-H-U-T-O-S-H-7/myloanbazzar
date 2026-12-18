// components/completed/CompletedTable.jsx
import React from "react";
import { FileText } from "lucide-react";
import Pagination from "../Pagination";
import CompletedRow from "./CompletedRow";

const CompletedTable = ({ 
  paginatedApplications, 
  totalItems,
  currentPage,
  totalPages,
  itemsPerPage, 
  onPageSizeChange, 
  pageSizeOptions, 
  isDark,
  onPageChange,
  onFileView,
  onCall, 
  fileLoading,
  loadingFileName,
  onStatusUpdate,
  onBlacklist,
  onActivateAccount,
  onCreateAALink,
  aaLinkLoadingIds,
  onGenerateCibil,
  cibilLoadingIds,
  onOpenStatusModal,
  selectedIds,
  onSelectAll,
  onSelectOne
}) => {
  const sourcePage = "completed"

  const headerStyle = `px-1 py-2 text-center text-sm font-bold border-r break-words ${
    isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"
  }`;

  // Table headers configuration with their respective widths
  const tableHeaders = [
    { label: "", width: "36px" },
    { label: "SR. No", width: "56px" },
    { label: "Assigned To", width: "100px" },
    { label: "Call", width: "76px" },
    { label: "Enquiry Source", width: "80px" },
    { label: "Account Activation", width: "90px" },
    { label: "AA Link", width: "80px" },
    { label: "AA Details", width: "86px" },
    { label: "AA Statement", width: "140px" },
    { label: "CRN No.", width: "80px" },
    { label: "Enquiry Date", width: "90px" },
    { label: "Complete Date", width: "86px" },
    { label: "Complete Time", width: "80px" },
    { label: "Name", width: "100px" },
    { label: "Current Address", width: "150px" },
    { label: "Current State", width: "88px" },
    { label: "Current City", width: "80px" },
    { label: "Permanent Address", width: "150px" },
    { label: "State", width: "88px" },
    { label: "City", width: "80px" },
    { label: "Phone No.", width: "100px" },
    { label: "E-mail", width: "170px" },
    { label: "Applied Loan", width: "80px" },
    { label: "Net Salary", width: "110px" },
    { label: "Loan Amount", width: "90px" },
    { label: "ROI", width: "72px" },
    { label: "Tenure", width: "70px" },
    { label: "Photo", width: "64px" },
    { label: "Pan Proof", width: "80px" },
    { label: "Address Proof", width: "104px" },
    { label: "ID Proof", width: "80px" },
    { label: "Salary Proof", width: "164px" },
    { label: "Bank Statement", width: "100px" },
    { label: "Second Bank Statement", width: "90px" },
    { label: "Bank Verification Report", width: "90px" },
    { label: "Bank Fraud Report", width: "100px" },
    { label: "Social Score Report", width: "110px" },
    { label: "Cibil Score Report", width: "110px" },
    { label: "Generate Cibil", width: "126px" },
    { label: "Approval Note", width: "180px" },
    { label: "Status", width: "96px" },
    { label: "Action", width: "80px" },
    { label: "Appraisal Report", width: "120px" },
    { label: "Eligibility", width: "100px" },
    { label: "Replace KYC", width: "120px" },
    { label: "BlackList", width: "120px" },
    // { label: "Assign Agent", width: "120px" },
  ];

  const tableWidth = tableHeaders.reduce((width, header) => width + parseInt(header.width, 10), 0);

  const isAllSelected = paginatedApplications.length > 0 && 
    paginatedApplications.every(app => selectedIds.includes(app.id));

  return (
    <>
      <div className={`rounded-2xl shadow-2xl border-2 overflow-hidden ${
        isDark
          ? "bg-gray-800 border-emerald-600/50 shadow-emerald-900/20"
          : "bg-white border-emerald-300 shadow-emerald-500/10"
      }`}>
        <div className="overflow-x-auto">
          <table className="table-fixed" style={{ width: `${tableWidth}px` }}>
            <colgroup>
              {tableHeaders.map((header, index) => (
                <col key={index} style={{ width: header.width }} />
              ))}
            </colgroup>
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
                  >
                    {header.label === "" ? (
                      <input
                        type="checkbox"
                        checked={isAllSelected}
                        onChange={(e) => onSelectAll(e.target.checked)}
                        className="w-4 h-4 cursor-pointer"
                      />
                    ) : (
                      header.label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedApplications.map((application, index) => (
                <CompletedRow
                  key={application.id}
                  application={application}
                  index={index}
                  isDark={isDark}
                  onFileView={onFileView}
                  onCall={onCall}
                  fileLoading={fileLoading}
                  loadingFileName={loadingFileName}
                  onStatusUpdate={onStatusUpdate}
                  onBlacklist={onBlacklist}
                  onActivateAccount={onActivateAccount}
                  onCreateAALink={onCreateAALink}
                  aaLinkLoadingIds={aaLinkLoadingIds}
                  onGenerateCibil={onGenerateCibil}
                  cibilLoadingIds={cibilLoadingIds}
                  onOpenStatusModal={onOpenStatusModal}
                  sourcePage={sourcePage}
                  isSelected={selectedIds.includes(application.id)}
                  onSelect={(checked) => onSelectOne(application.id, checked)}
                />
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Empty State */}
        {paginatedApplications.length === 0 && (
          <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            <div className="flex flex-col items-center space-y-4">
              <FileText className="w-16 h-16 opacity-50" />
              <p className="text-lg font-medium">No applications found</p>
              <p className="text-sm">Try adjusting your search criteria</p>
            </div>
          </div>
        )}
        
        {totalPages > 0 && (
          <div>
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
    </>
  );
};

export default CompletedTable;
