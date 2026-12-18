'use client';
import React, { useState, useEffect } from "react";
import { AlertCircle, ArrowLeft, CheckCircle, CreditCard, Download, Scale } from "lucide-react";
import SearchBar from "../SearchBar";
import LegalTable from "./LegalTable";
import { exportToExcel } from "@/components/utils/exportutil";
import { useRouter } from "next/navigation";
import CreateNoticeModal from "./CreateNoticeModal";
import CreatePASSAModal from "./CreatePASSAModal";
import CreateCriminalCaseModal from "./CriminalCaseModal";
import AddressModal from "./address/AddressModal";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { legalService, formatLegalCaseForUI } from "@/lib/services/LegalService";
import CriminalStatusModal from "./CriminalStatusModal";
import CreateArbitrationNoticeModal from "./CreateArbitrationNoticeModal";
import CreateArbitrationCriminalModal from "./CreateArbitrationCriminalModal";
import CreateCriminalPASSAModal from "./CreateCriminalPASSAModal"; 
import CaseStatusModal from "./CaseStatusModal";

// Main Legal Management Component 
const LegalPage = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();
  const [isCreateNoticeModalOpen, setIsCreateNoticeModalOpen] = useState(false);
  const [isCreatePASSAModalOpen, setIsCreatePASSAModalOpen] = useState(false);
  const [isCriminalCaseModalOpen, setIsCriminalCaseModalOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false); 
  const [selectedLegal, setSelectedLegal] = useState(null);
  const [isCriminalStatusModalOpen, setIsCriminalStatusModalOpen] = useState(false);
  const [isArbitrationNoticeModalOpen, setIsArbitrationNoticeModalOpen] = useState(false);
  const [isArbitrationCriminalModalOpen, setIsArbitrationCriminalModalOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [isCriminalPASSAModalOpen, setIsCriminalPASSAModalOpen] = useState(false);
  const [isCaseStatusModalOpen, setIsCaseStatusModalOpen] = useState(false);


  
  // Page size states
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);
  
  const [legals, setLegals] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    current_page: 1,
    per_page: 10,
    total_pages: 0
  });

  const handlePageSizeChange = (newSize) => {
    setIsLoading(true);
    setItemsPerPage(newSize);
    setCurrentPage(1); 
  };

  // Fetch legal cases
  const fetchLegalCases = async (page = 1, search = "") => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await legalService.getLegalCases({
        page,
        per_page: itemsPerPage, // Use itemsPerPage
        search
      });

      if (response.success) {
        const formattedLegals = response.data.map(formatLegalCaseForUI);
        setLegals(formattedLegals);
        setPagination(response.pagination);
      } else {
        throw new Error(response.message || "Failed to fetch legal cases");
      }
    } catch (err) {
      console.error("Error fetching legal cases:", err);
      setError(err.message || "Failed to load legal cases");
      setLegals([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Update useEffect to include itemsPerPage
  useEffect(() => {
    fetchLegalCases(currentPage, searchTerm);
  }, [currentPage, searchTerm, itemsPerPage]);

  const buildExportData = (legalCases = []) => {
    const headers = [ 
      'S.No',
      'Application ID',
      'Cheque Deposit ID',
      'Medium',
      'Customer Name',
      'Customer Father Name',
      'Mobile No',
      'Email',
      'Gender',
      'Loan ID',
      'CRN No',
      'Permanent Address',
      'Current Address',
      'Company Address',
      'Approved Amount',
      'ROI',
      'Tenure',
      'Principal',
      'Interest',
      'Process Percent',
      'Process Fee',
      'GST',
      'Disbursement Amount',
      'DW Collection',
      'EMI Collection',
      'Transaction Date',
      'Due Date',
      'Total Amount',
      'Customer Bank Name',
      'Customer Bank Branch',
      'Customer Account Type',
      'Customer Account No',
      'Customer IFSC',
      'Company Name',
      'Company Bank Name',
      'Company Bank Branch',
      'Company Account No',
      'Company IFSC',
      'Cheque No',
      'Cheque Date',
      'Deposit Date',
      'Deposit Amount',
      'Cheque Principal Amount',
      'Cheque Interest',
      'Penal Interest',
      'Penalty',
      'Bounce Date',
      'Reason Bounce',
      'Bounce Charge',
      'Approved Date',
      'Last Collection Date',
      'Memo Received Date',
      'Statement Date Disbur',
      'Statement Date Despatch',
      'Notice Date',
      'Legal Notice Speed Post Date',
      'Speedpost Received Date Customer',
      'Board Resolution Date',
      'Loan Agreement Date',
      'Loan Application Date',
      'Reply Received Date',
      'Case Filled Date',
      'Police Station',
      'Delivery Status',
      'Legal Status',
      'Intimation Mail',
      'Intimation Mail Despatch',
      'Intimation Mail Deliver',
      'Cheque Return Memo',
      'Criminal Complaint No',
      'Remark With Case Details',
      'Updated By',
      'Address Records'
    ];

    const dataRows = legalCases.map((legalCase, index) => {
      const legal = formatLegalCaseForUI(legalCase);
      const financial = legalCase.financial_details || {};
      const cheque = legalCase.cheque_details || {};
      const dates = legalCase.important_dates || {};
      const addressRecords = Array.isArray(legal.addresses) && legal.addresses.length > 0
        ? legal.addresses
            .map((addr) =>
              [
                `Address: ${addr.address || 'N/A'}`,
                `Posted: ${addr.posted_date || 'N/A'}`,
                `Delivered: ${addr.delivered_date || 'N/A'}`,
                `Tracking: ${addr.tracking_no || 'N/A'}`,
                `Status: ${addr.status || 'N/A'}`
              ].join(' | ')
            )
            .join(' || ')
        : 'N/A';

      return [
        index + 1,
        legal.applicationId,
        legal.chequeId,
        legal.medium,
        legal.customerName,
        legal.fatherHusbandName,
        legal.mobileNo,
        legal.email,
        legal.gender,
        legal.loanId,
        legal.crnNo,
        legal.permanentAddress,
        legal.currentAddress,
        legal.companyAddress,
        legal.approvedAmount,
        legal.roi,
        legal.tenure,
        legal.principal,
        legal.interest,
        financial.process_percent ?? 'N/A',
        legal.processingFee,
        legal.gst,
        legal.disbursementAmount,
        legal.dwCollection,
        legal.emiCollection,
        legal.transactionDate,
        legal.dueDate,
        legal.totalAmount,
        legal.bankName,
        legal.bankBranch,
        legal.accountType,
        legal.accountNo,
        legal.ifsc,
        legal.companyName,
        legal.companyBankName,
        legal.companyBankBranch,
        legal.companyAccountNo,
        legal.companyIfsc,
        legal.chequeNo,
        legal.chequeDate,
        legal.depositDate,
        legal.chequeAmount,
        cheque.principal_amount ?? legal.principal,
        cheque.interest ?? legal.interest,
        cheque.penal_interest ?? legal.penalInterest,
        cheque.penality ?? legal.penalty,
        legal.bounceDate,
        legal.bounceReason,
        legal.bounceCharge,
        legal.approvedDate,
        legal.lastCollectionDate,
        legal.memoReceivedDate,
        dates.statement_date_disbur ?? 'N/A',
        dates.statement_date_despatch ?? 'N/A',
        legal.noticeDate,
        legal.legalNoticeSpeedPostDate,
        legal.speedpostReceivedDate,
        legal.boardResolutionDate,
        legal.loanAgreementDate,
        legal.loanApplicationDate,
        legal.replyReceivedDate,
        legal.caseFilledDate,
        legal.policeStation,
        legal.deliveryStatus,
        legal.status,
        legal.intimationMail,
        legal.intimationMailDespatch,
        legal.intimationMailDeliver,
        legal.chequeReturnMemo,
        legal.criminalComplaintNo,
        legal.remarkWithCaseDetails,
        legal.updatedBy,
        addressRecords
      ];
    });

    return [headers, ...dataRows];
  };

  const handleExport = async (type) => { 
    try {
      if (type !== 'excel') return;

      setExporting(true);
      setError(null);

      const response = await legalService.exportLegalCases({
        search: searchTerm
      });

      if (!response?.success) {
        throw new Error(response?.message || "Failed to export data");
      }

      if (!Array.isArray(response.data) || response.data.length === 0) {
        throw new Error("No legal cases available for export");
      }

      const exportData = buildExportData(response.data);

      exportToExcel(exportData, `legal-cases_${new Date().toISOString().split('T')[0]}`);
    } catch (err) {
      console.error("Error exporting data:", err);
      setError(err.message || "Failed to export data");
    } finally {
      setExporting(false);
    }
  };

  const handleEdit = (legal) => {
    const medium = legal.medium?.toLowerCase() || '';
    
    if (medium.includes('emandate') || medium.includes('e-mandate')) {
      router.push(`/crm/e-mandate-management/manage-e-mandate?id=${legal.id}`);
    } else {
      router.push(`/crm/cheque-management/manage-cheque-deposit?id=${legal.id}`);
    }
  };

  const handleCreateNotice = (legal) => {
    setSelectedLegal(legal);
    setIsCreateNoticeModalOpen(true);
  };

  const handleCreatePASSANotice = (legal) => {
    setSelectedLegal(legal);
    setIsCreatePASSAModalOpen(true);
  };

  const handleCriminalCase = (legal) => {
    setSelectedLegal(legal);
    setIsCriminalCaseModalOpen(true);
  };

  const handleCriminalPASSA = (legal) => {
  setSelectedLegal(legal);
  setIsCriminalPASSAModalOpen(true);
};

  const handleArbitrationNotice = (legal) => {
    setSelectedLegal(legal);
    setIsArbitrationNoticeModalOpen(true);
  };

  const handleArbitrationCriminal = (legal) => {
    setSelectedLegal(legal);
    setIsArbitrationCriminalModalOpen(true);
  };

  const handleShowAddress = (legal) => {
    setSelectedLegal(legal);
    setIsAddressModalOpen(true);
  };

  const handlePageChange = (page) => {
    setIsLoading(true);
    setCurrentPage(page);
  };

  const handleSearchChange = (term) => {
    setIsLoading(true);
    setSearchTerm(term);
    setCurrentPage(1); 
  };

  const handleShowCriminalStatus = (legal) => {
    setSelectedLegal(legal);
    setIsCriminalStatusModalOpen(true);
  };

  // case status handler
const handleCaseStatus = (legal) => {
  setSelectedLegal(legal);
  setIsCaseStatusModalOpen(true);
};

  // Generate unique key for each legal item
  const generateUniqueKey = (legal, index) => {
    if (legal.id) {
      return `${legal.id}-${index}`;
    }
    return `${legal.customerName}-${legal.mobileNo}-${legal.loanId}-${index}`;
  };

  // Filter legals based on search term
  const filteredLegals = legals.filter(legal => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      (legal.customerName?.toLowerCase() || '').includes(searchLower) ||
      (legal.mobileNo || '').includes(searchTerm) ||
      (legal.loanId?.toLowerCase() || '').includes(searchLower) ||
      (legal.crnNo?.toLowerCase() || '').includes(searchLower) ||
      (legal.ifsc?.toLowerCase() || '').includes(searchLower) ||
      (legal.bankName?.toLowerCase() || '').includes(searchLower)
    );
  });

  // The API already returns paginated data for the selected page,
  // so we should not slice the current page again on the client.
  const totalPages = pagination.total_pages || Math.ceil(filteredLegals.length / itemsPerPage);
  const pageBaseIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLegals = filteredLegals.map((legal, idx) => ({
    ...legal,
    displaySNo: pageBaseIndex + idx + 1,
    uniqueKey: generateUniqueKey(legal, pageBaseIndex + idx)
  }));

  // Filter summary component
  const renderFilterSummary = () => {
    return (
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-600"}`}>
          Showing:
        </span>
        <span className={`px-3 py-1 rounded-full text-sm ${
          isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"
        }`}>
          {itemsPerPage} per page
        </span>
        {searchTerm && (
          <span className={`px-3 py-1 rounded-full text-sm ${
            isDark ? "bg-blue-900/30 text-blue-300" : "bg-blue-100 text-blue-700"
          }`}>
            Search: "{searchTerm}"
          </span>
        )}
        {pagination.total > 0 && (
          <span className={`ml-auto text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
            Total Records: <span className="font-bold">{pagination.total}</span>
          </span>
        )}
      </div>
    );
  };

  if (isLoading && legals.length === 0) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDark ? "bg-gray-900" : "bg-blue-50/30"
      }`}>
        <div className={`p-8 rounded-xl ${
          isDark ? "bg-gray-800" : "bg-white"
        }`}>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto"></div>
          <p className={`mt-4 ${isDark ? "text-gray-300" : "text-gray-600"}`}>
            Loading legal cases...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark ? "bg-gray-900" : "bg-neutral-300"
    }`}>
      <div className="p-0 md:p-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => router.back()}
                className={`p-3 rounded-xl transition-all duration-200 hover:scale-105 ${
                  isDark
                    ? "hover:bg-gray-800 bg-gray-800/50 border border-blue-600/30"
                    : "hover:bg-blue-50 bg-blue-50/50 border border-blue-200"
                }`}
              >
                <ArrowLeft className={`w-5 h-5 ${
                  isDark ? "text-emerald-400" : "text-emerald-600"
                }`} />
              </button>
              <div className="flex items-center space-x-3">
                <h1 className={`text-xl md:text-3xl font-bold bg-gradient-to-r ${
                  isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
                } bg-clip-text text-transparent`}>
                  Legal Cases Management
                </h1>
              </div>
            </div>
            
            {/* Export Button */}
            <div className="flex space-x-2">
              <button
                onClick={() => handleExport('excel')}
                disabled={exporting}
                className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center space-x-2 ${
                  isDark
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-green-500 hover:bg-green-600 text-white"
                } ${exporting ? "opacity-60 cursor-not-allowed" : ""}`}
              >
                <Download size={16} className={exporting ? "animate-spin" : ""} />
                <span>{exporting ? "Exporting..." : "Export"}</span>
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className={`mb-4 p-4 rounded-xl border ${
              isDark 
                ? "bg-red-900/20 border-red-700 text-red-300" 
                : "bg-red-50 border-red-200 text-red-700"
            }`}>
              <div className="flex items-center space-x-2">
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            </div>
          )}

          {/* Search Bar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="md:col-span-2">
              <SearchBar
                searchTerm={searchTerm}
                onSearchChange={handleSearchChange}
                placeholder="Search by Customer Name, Mobile No, Loan ID, CRN No, IFSC..."
                isDark={isDark}
              />
            </div>
          </div>

          {/* Filter Summary */}
          {renderFilterSummary()}

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {/* ... keep your existing statistics cards ... */}
          </div>
        </div> 
        
        {/* Medium Color Indicators */}
        <div className={`flex justify-start md:justify-end items-center gap-3 md:gap-6 mb-4 px-3 py-2 md:py-0 ${
          isDark ? "bg-gray-900/50" : "bg-gray-50/80"
        } rounded-lg`}>
          {/* ... keep your existing indicators ... */}
        </div>

        {/* Legal Table */}
        <LegalTable
          paginatedLegals={paginatedLegals}
          filteredLegals={filteredLegals}
          totalItems={pagination.total || filteredLegals.length}
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          isDark={isDark}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange} 
          pageSizeOptions={pageSizeOptions}
          onCreateNotice={handleCreateNotice}    
          onCreatePASSANotice={handleCreatePASSANotice}
          onCriminalCase={handleCriminalCase}
          onCreatePASSACriminal={handleCriminalPASSA}
          onShowAddress={handleShowAddress}
          onShowCriminalStatus={handleShowCriminalStatus}
          onArbitrationNotice={handleArbitrationNotice}
          onArbitrationCriminal={handleArbitrationCriminal}
          onShowCaseStatus={handleCaseStatus}
          onEdit={handleEdit} 
          isLoading={isLoading}
        />
      </div>

      {/* Modals - Rendered at root level */}
<CreateNoticeModal
  isOpen={isCreateNoticeModalOpen}
  onClose={() => setIsCreateNoticeModalOpen(false)}
  legal={selectedLegal}
  isDark={isDark}
  onSuccess={() => fetchLegalCases(currentPage, searchTerm)}
/>
      <CreatePASSAModal
        isOpen={isCreatePASSAModalOpen}
        onClose={() => setIsCreatePASSAModalOpen(false)}
        legal={selectedLegal}
        isDark={isDark}
        onSuccess={() => fetchLegalCases(currentPage, searchTerm)}
      />
      <CreateCriminalCaseModal
        isOpen={isCriminalCaseModalOpen}
        onClose={() => setIsCriminalCaseModalOpen(false)}
        legal={selectedLegal}
        isDark={isDark}
        onSuccess={() => fetchLegalCases(currentPage, searchTerm)}
      />
      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        legal={selectedLegal} 
        isDark={isDark}
        onSuccess={() => fetchLegalCases(currentPage, searchTerm)}
      />
      
      <CriminalStatusModal
  isOpen={isCriminalStatusModalOpen}
  onClose={() => setIsCriminalStatusModalOpen(false)}
  legal={selectedLegal}
  isDark={isDark}
  onSuccess={() => fetchLegalCases(currentPage, searchTerm)}
/>

<CreateCriminalPASSAModal
  isOpen={isCriminalPASSAModalOpen}
  onClose={() => setIsCriminalPASSAModalOpen(false)}
  legal={selectedLegal}
  isDark={isDark}
  onSuccess={() => fetchLegalCases(currentPage, searchTerm)}
/>

<CreateArbitrationNoticeModal
  isOpen={isArbitrationNoticeModalOpen}
  onClose={() => setIsArbitrationNoticeModalOpen(false)}
  legal={selectedLegal}
  isDark={isDark}
  onSuccess={() => fetchLegalCases(currentPage, searchTerm)}
/>

<CreateArbitrationCriminalModal
  isOpen={isArbitrationCriminalModalOpen}
  onClose={() => setIsArbitrationCriminalModalOpen(false)}
  legal={selectedLegal}
  isDark={isDark}
  onSuccess={() => fetchLegalCases(currentPage, searchTerm)}
/>


<CaseStatusModal
  isOpen={isCaseStatusModalOpen}
  onClose={() => setIsCaseStatusModalOpen(false)}
  legal={selectedLegal}
  isDark={isDark}
  onSuccess={() => fetchLegalCases(currentPage, searchTerm)}
/>
    </div>
  );
};

export default LegalPage;
