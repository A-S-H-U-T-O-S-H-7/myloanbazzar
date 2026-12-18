import React from "react";
import { FileText } from "lucide-react";
import Pagination from "../Pagination";
import PendingRow from "./PendingRow";

const PendingTable = ({ 
  paginatedApplications, 
  filteredApplications,
  currentPage,
  totalPages,
  itemsPerPage,
  isDark,
  onPageChange,
  onPageSizeChange, 
  pageSizeOptions,
  onFileView,
   onSendMail,
   onCreateAALink,
   aaLinkLoadingId,
   fileLoading,
   loadingFileName,
}) => {

     const sourcePage = "pending"

     const headerStyle = `px-1.5 py-2 text-center text-sm font-bold border-r break-words ${
isDark ? "text-gray-100 border-gray-600/40" : "text-gray-700 border-gray-300/40"
  }`;

  // Table headers configuration with their respective widths
  const tableHeaders = [
    { label: "SR. No", width: "56px" },
    { label: "Call", width: "76px" },
    { label: "Enquiry Source", width: "90px" },
    { label: "Send Mail", width: "96px" },
    { label: "AA Link", width: "86px" },
    { label: "AA Details", width: "96px" },


    { label: "CRN No.", width: "80px" },
    // { label: "Account ID", width: "140px" },
    { label: "Enquiry Date", width: "100px" },
    
    { label: "Name", width: "160px" },
    { label: "Permanent Address", width: "150px" },
    { label: "State", width: "88px" },
    { label: "City", width: "80px" },
    { label: "Phone No.", width: "100px" },
    { label: "E-mail", width: "170px" },

    { label: "Applied Loan", width: "80px" },
    { label: "Loan Amount", width: "100px" },

    { label: "ROI", width: "72px" },
    { label: "Tenure", width: "70px" },

   
    { label: "Photo", width: "64px" },
    { label: "Pan Proof", width: "80px" },
    { label: "Address Proof", width: "104px" },
    { label: "ID Proof", width: "80px" },
    { label: "Salary Proof", width: "164px" },
    { label: "Bank Statement", width: "100px" },

    { label: "Bank Verification Report", width: "120px" },
    { label: "Social Score Report", width: "110px" },
    { label: "Cibil Score Report", width: "110px" },
    { label: "Approval Note", width: "140px" },
    
    { label: "Status", width: "80px" },
    { label: "Action", width: "80px" },
    { label: "Appraisal Report", width: "110px" },
    { label: "Eligibility", width: "112px" },
    // { label: "Replace Kyc", width: "160px" },

  ];

  const tableWidth = tableHeaders.reduce((width, header) => width + parseInt(header.width, 10), 0);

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
              {tableHeaders.map((header) => (
                <col key={header.label} style={{ width: header.width }} />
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
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedApplications.map((application, index) => (
                <PendingRow
                  key={application.id}
                  application={application}
                  index={index}
                  isDark={isDark}
                  onFileView={onFileView}
                  onSendMail={onSendMail}
                  onCreateAALink={onCreateAALink}
                  aaLinkLoadingId={aaLinkLoadingId}
                  sourcePage={sourcePage}
                  loadingFileName={loadingFileName}
                  fileLoading={fileLoading}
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
              totalItems={filteredApplications.length}  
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

export default PendingTable;
