'use client';
import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Download, 
  RefreshCw, 
  Plus,
  Building2,
  DollarSign
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useThemeStore } from '@/lib/store/useThemeStore';
import { toast } from 'react-hot-toast';
import BankForm from './BankForm';
import BankTable from './BankTable';
import { bankService, formatBankForUI } from '@/lib/services/BankServices';

const ManageBankPage = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Create ref for form section
  const formSectionRef = useRef(null);
  
  // State Management
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFormExpanded, setIsFormExpanded] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedBank, setSelectedBank] = useState(null);
  
  // Page size states
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);
  
  const [banks, setBanks] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    current_page: 1,
    per_page: 10,
    total_pages: 0
  });

  const editId = searchParams.get('edit');

  // Handle page size change
  const handlePageSizeChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1);
  };

  // Scroll to form function
  const scrollToForm = () => {
    if (formSectionRef.current) {
      setTimeout(() => {
        formSectionRef.current.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }, 100);
    }
  };

  // Fetch banks
  const fetchBanks = async (page = 1, search = "") => {
    try {
      setIsLoading(true);
      const response = await bankService.getBanks({
        page,
        per_page: itemsPerPage,
        search
      });

      if (response.success) {
        const formattedBanks = response.banks.map(formatBankForUI);
        setBanks(formattedBanks);
        setPagination(response.pagination);
      } else {
        throw new Error(response.message || "Failed to fetch banks");
      }
    } catch (err) {
      console.error("Error fetching banks:", err);
      toast.error(err.message || "Failed to load banks");
      setBanks([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle edit mode from URL
  useEffect(() => {
    if (editId) {
      handleEdit(editId);
    }
  }, [editId]);

  // Fetch data on mount and when page/search/itemsPerPage changes
  useEffect(() => {
    fetchBanks(currentPage, searchTerm);
  }, [currentPage, searchTerm, itemsPerPage]);

  // Handle add/update bank
  const handleSubmitBank = async (values) => {
    try {
      if (isEditMode && selectedBank) {
        await bankService.updateBank(selectedBank.id, values);
        toast.success('Bank updated successfully!');
      } else {
        await bankService.addBank(values);
        toast.success('Bank added successfully!');
      }
      
      // Refresh the list
      await fetchBanks(currentPage, searchTerm);
      
      // Reset form
      setIsFormExpanded(false);
      setIsEditMode(false);
      setSelectedBank(null);
      
      // Clear edit param from URL
      if (editId) {
        router.replace('/crm/bank/manage');
      }
    } catch (err) {
      toast.error(err.message || "Failed to save bank");
      throw err;
    }
  };

  // Handle edit
  const handleEdit = async (bankOrId) => {
    try {
      let bankData;
      
      if (typeof bankOrId === 'string' || typeof bankOrId === 'number') {
        const response = await bankService.getBankById(bankOrId);
        if (response.success) {
          bankData = response.data;
        } else {
          throw new Error("Failed to fetch bank details");
        }
      } else {
        bankData = {
          bank: bankOrId.bank,
          branch_name: bankOrId.branchName,
          account_no: bankOrId.accountNo,
          ifsc_code: bankOrId.ifscCode,
          account_type: bankOrId.accountType,
          name: bankOrId.name,
          contact_person: bankOrId.contactPerson || '',
          phone: bankOrId.phone || '',
          email: bankOrId.email || '',
          amount: bankOrId.amount,
          apikey: bankOrId.apikey || '',
          passCode: bankOrId.passCode || '',
          bcID: bankOrId.bcID || '',
          uses_for: bankOrId.usesFor || 'collection'
        };
      }

      setSelectedBank({
        id: typeof bankOrId === 'object' ? bankOrId.id : bankOrId,
        ...bankData
      });
      setIsEditMode(true);
      setIsFormExpanded(true);
      // Scroll to form after setting state
      scrollToForm();
    } catch (err) {
      console.error("Error fetching bank:", err);
      toast.error("Failed to load bank details");
    }
  };

  // Handle status toggle
  const handleToggleStatus = async (id) => {
    try {
      await bankService.toggleStatus(id);
      await fetchBanks(currentPage, searchTerm);
      toast.success('Status updated successfully!');
    } catch (err) {
      toast.error(err.message || "Failed to update status");
    }
  };

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Toggle form expansion
  const toggleForm = () => {
    setIsFormExpanded(!isFormExpanded);
    if (isFormExpanded && isEditMode) {
      setIsEditMode(false);
      setSelectedBank(null);
      if (editId) {
        router.replace('/crm/bank/manage');
      }
    }
  };

  // Cancel edit
  const cancelEdit = () => {
    setIsEditMode(false);
    setSelectedBank(null);
    setIsFormExpanded(false);
    if (editId) {
      router.replace('/crm/bank/manage');
    }
  };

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

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark ? "bg-gray-900" : "bg-blue-50/30"
    }`}>
      <div className="p-0 md:p-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                onClick={() => router.back()}
                className={`p-2.5 sm:p-3 rounded-lg sm:rounded-xl transition-all duration-200 hover:scale-105 flex-shrink-0 ${
                  isDark
                    ? "hover:bg-gray-800 bg-gray-800/50 border border-blue-600/30"
                    : "hover:bg-blue-50 bg-blue-50/50 border border-blue-200"
                }`}
              >
                <ArrowLeft className={`w-4 h-4 sm:w-5 sm:h-5 ${
                  isDark ? "text-emerald-400" : "text-emerald-600"
                }`} />
              </button>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className={`p-2 sm:p-3 rounded-lg ${
                  isDark ? "bg-emerald-900/50" : "bg-emerald-100"
                }`}>
                  <Building2 className={`w-5 h-5 sm:w-6 sm:h-6 ${
                    isDark ? "text-emerald-400" : "text-emerald-600"
                  }`} />
                </div>
                <div>
                  <h1 className={`text-lg sm:text-xl md:text-3xl font-bold bg-gradient-to-r truncate ${
                    isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
                  } bg-clip-text text-transparent`}>
                    Manage Banks
                  </h1>
                  <p className={`text-xs sm:text-sm mt-1 ${
                    isDark ? "text-gray-400" : "text-gray-600"
                  }`}>
                    Total: {pagination.total} banks
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={() => {
                  if (isEditMode) cancelEdit();
                  setIsFormExpanded(true);
                  scrollToForm(); // Scroll when adding new bank
                }}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-blue-500 hover:bg-blue-600 text-white"
                }`}
              >
                <Plus size={14} className="sm:size-[16px]" />
                <span className="text-xs sm:text-sm">Add Bank</span>
              </button>
              
              <button
                onClick={() => fetchBanks(currentPage, searchTerm)}
                disabled={isLoading}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark
                    ? "bg-gray-700 hover:bg-gray-600 text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <RefreshCw size={14} className={`sm:size-[16px] ${isLoading ? 'animate-spin' : ''}`} />
                <span className="text-xs sm:text-sm">Refresh</span>
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-4">
            <input
              type="text"
              placeholder="Search by bank name, branch, account number, IFSC..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className={`w-full px-4 py-3 rounded-xl border transition-all duration-200 ${
                isDark
                  ? 'bg-gray-800 border-emerald-600/50 text-white placeholder-gray-400 focus:border-emerald-500'
                  : 'bg-white border-emerald-300 text-gray-900 placeholder-gray-500 focus:border-emerald-500'
              } focus:ring-2 focus:ring-emerald-500/20 focus:outline-none`}
            />
          </div>

          {/* Filter Summary */}
          {renderFilterSummary()}
        </div>

        {/* Bank Form - Add ref here */}
        <div ref={formSectionRef} className="mb-8">
          <BankForm
            isDark={isDark}
            onSubmit={handleSubmitBank}
            initialData={selectedBank}
            isEditMode={isEditMode}
            isExpanded={isFormExpanded}
            onToggleExpand={toggleForm}
          />
        </div>

        {/* Bank Table */}
        <BankTable
          paginatedBanks={banks}
          filteredBanks={banks}
          currentPage={currentPage}
          totalPages={pagination.total_pages}
          itemsPerPage={itemsPerPage}
          isDark={isDark}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          pageSizeOptions={pageSizeOptions}
          onEdit={handleEdit}
          onToggleStatus={handleToggleStatus}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};

export default ManageBankPage;