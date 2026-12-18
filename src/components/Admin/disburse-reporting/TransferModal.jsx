import React, { useState, useEffect } from "react";
import { X, Building, CreditCard, Calendar, Lock } from "lucide-react";
import disbursementService from "@/lib/services/disbursementService";
import toast from 'react-hot-toast';
import Swal from "sweetalert2";

const TransferModal = ({ isOpen, onClose, onSubmit, isDark, disbursementData }) => {
  const [formData, setFormData] = useState({
    disbursementAmount: "",
    bankName: "",
    accountNo: "",
    ifscNo: "",
    accountType: "SAVING",
    transactionDate: "",
    dueDate: "",
    atdBankId: "",
    atdBankName: "",
    atdBranchName: ""
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [tenure, setTenure] = useState(0);
  const amountValue = parseFloat(formData.disbursementAmount || "0") || 0;

  // Format date to YYYY-MM-DD
  const formatLocalDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getTodayLocalDate = () => formatLocalDate(new Date());

  // Fetch transaction details when modal opens
  useEffect(() => {
    const loadTransactionDetails = async () => {
      if (isOpen && disbursementData?.disburse_id) {
        try {
          setIsLoading(true);
          
          // Fetch fresh data from API
          const freshData = await disbursementService.getICICITransactionDetails(
            disbursementData.disburse_id
          );
          
          
          // Set tenure from API data (business rule: tenure - 1 day)
          const adjustedApiTenure = Math.max((parseInt(freshData.tenure) || 0) - 1, 0);
          setTenure(adjustedApiTenure);

          const currentDate = getTodayLocalDate();

          // Calculate due date based on current date and tenure
          let dueDate = "";
          if (adjustedApiTenure > 0) {
            const transactionDate = new Date(currentDate);
            const calculatedDueDate = new Date(transactionDate);
            calculatedDueDate.setDate(calculatedDueDate.getDate() + adjustedApiTenure);
            dueDate = formatLocalDate(calculatedDueDate);
          }

          // Set form data with values from API
          setFormData({
            // Customer details from API
            disbursementAmount: freshData.disburse_amount || "",
            bankName: freshData.customer_bank || "",
            accountNo: freshData.customer_ac || "",
            ifscNo: freshData.customer_ifsc || "",
            accountType: "SAVING",
            
            // Transaction details
            transactionDate: currentDate,
            dueDate: dueDate,
            
            // ATD Bank details from API
            atdBankName: freshData.bank_name || "",
            atdBankId: freshData.bank_id || "",
            atdBranchName: freshData.branch_name || ""
          });

        } catch (error) {
          console.error('Error loading transaction details:', error);
          toast.error('Failed to load transaction details.');
          
          if (disbursementData) {
            const loanTenure = Math.max((parseInt(disbursementData.tenure) || 0) - 1, 0);
            setTenure(loanTenure);
            const currentDate = getTodayLocalDate();

            let dueDate = "";
            if (loanTenure > 0) {
              const transactionDate = new Date(currentDate);
              const calculatedDueDate = new Date(transactionDate);
              calculatedDueDate.setDate(calculatedDueDate.getDate() + loanTenure);
              dueDate = formatLocalDate(calculatedDueDate);
            }

            setFormData({
              disbursementAmount: disbursementData.disbursedAmount || "",
              bankName: disbursementData.beneficiaryBankIFSC?.includes("FDRL") ? "THE FEDERAL BANK LTD" : "",
              accountNo: disbursementData.beneficiaryAcNo || "",
              ifscNo: disbursementData.beneficiaryBankIFSC || "",
              accountType: disbursementData.beneficiaryAcType || "SAVING",
              transactionDate: currentDate,
              dueDate: dueDate,
              atdBankName: disbursementData.senderAcNo?.split('-')[0] || "",
              atdBankId: disbursementData.atdBankId || disbursementData.bank_id || "",
              atdBranchName: ""
            });
          }
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadTransactionDetails();
  }, [isOpen, disbursementData?.disburse_id]);

  const handleSubmit = async () => {
    // Validate required fields
    if (!formData.atdBankId) {
      toast.error('ATD Bank could not be identified');
      return;
    }

    if (!formData.disbursementAmount || parseFloat(formData.disbursementAmount) <= 0) {
      toast.error('Valid disbursement amount is required');
      return;
    }

    if (!formData.transactionDate) {
      toast.error('Transaction date is required');
      return;
    }

    if (!formData.dueDate) {
      toast.error('Due date is required');
      return;
    }

    // CRITICAL: Show warning for real transaction
    const customerName = disbursementData?.beneficiaryAcName || "this customer";
    const result = await Swal.fire({
      title: "Confirm Transfer",
      html: `Are you sure to transfer <strong style="color:#dc2626;">Rs ${amountValue.toLocaleString('en-IN')}</strong> to <strong style="color:#2563eb;">${customerName}</strong>?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, process transfer',
      cancelButtonText: 'Cancel',
      background: isDark ? '#1f2937' : '#ffffff',
      color: isDark ? '#f9fafb' : '#111827',
      width: '600px',
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Prepare ONLY the data needed for the API
      const response = await disbursementService.processTransfer({
        disbursementAmount: formData.disbursementAmount,
        transactionDate: formData.transactionDate,
        dueDate: formData.dueDate,
        atdBankId: formData.atdBankId,
        atdBranchName: formData.atdBranchName
      }, {
        ...disbursementData,
        disburse_id: disbursementData?.disburse_id
      });
      
      if (response.success) {
        toast.success(`Amount successfully transferred: Rs ${amountValue.toLocaleString('en-IN')}`);
        
        // Call parent onSubmit callback if provided
        if (onSubmit) {
          await onSubmit({
            ...disbursementData,
            ...formData,
            transactionId: response.transactionId,
            transferStatus: 'completed'
          });
        }
        
        // Close the modal
        onClose();
      }
    } catch (error) {
      console.error('Transfer error:', error);
      
      // Show detailed error message
      let errorMessage = 'Failed to process ICICI transfer';
      let errorDetails = '';
      
      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else {
          // Prefer server "error" as primary message (most specific)
          if (error.response.data.error) {
            errorMessage = error.response.data.error;
          } else if (error.response.data.message) {
            errorMessage = error.response.data.message;
          } else if (error.message) {
            errorMessage = error.message;
          }

          // Keep "message" as additional detail when "error" is primary
          if (error.response.data.error && error.response.data.message) {
            errorDetails = error.response.data.message;
          }
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      await Swal.fire({
        title: 'Transfer Failed!',
        html: `
          <div style="text-align: left;">
            <div style="background: #fee2e2; padding: 15px; border-radius: 8px; margin: 10px 0;">
              <p style="color: #dc2626; font-weight: bold; margin-bottom: 10px;">
                Error Details:
              </p>
              <p style="color: #4b5563;">${errorMessage}</p>
              ${errorDetails ? `<p style="color: #6b7280; font-size: 0.9em; margin-top: 10px;">${errorDetails}</p>` : ''}
            </div>
          </div>
        `,
        icon: 'error',
        confirmButtonColor: '#ef4444',
        background: isDark ? '#1f2937' : '#ffffff',
        color: isDark ? '#f9fafb' : '#111827',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  // Compact static display component for non-editable fields (from the second code)
  const StaticField = ({ label, value, icon: Icon }) => (
    <div className="space-y-1">
      <label className={`block text-xs font-medium ${
        isDark ? "text-gray-300" : "text-gray-600"
      }`}>
        {label}
      </label>
      <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg border ${
        isDark 
          ? "bg-gray-700/50 border-gray-600 text-gray-100" 
          : "bg-gray-50 border-gray-200 text-gray-800"
      }`}>
        {Icon && <Icon className={`w-3 h-3 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />}
        <span className="text-sm font-medium">{value || "Not specified"}</span>
      </div>
    </div>
  );

  // Non-editable input field component (from the second code)
  const NonEditableField = ({ label, value, icon: Icon, type = "text" }) => (
    <div className="space-y-1">
      <label className={`block text-xs font-medium ${
        isDark ? "text-gray-300" : "text-gray-600"
      }`}>
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className={`
            absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4
            ${isDark ? "text-gray-400" : "text-gray-500"}
          `} />
        )}
        <input
          type={type}
          value={value}
          readOnly
          className={`
            w-full ${Icon ? 'pl-10' : 'pl-3'} pr-3 py-2 rounded-lg border transition-all duration-200 text-sm
            ${isDark
              ? "bg-gray-700/50 border-gray-600 text-gray-300 cursor-not-allowed"
              : "bg-gray-100 border-gray-300 text-gray-600 cursor-not-allowed"
            }
          `}
        />
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={() => {
        if (!isSubmitting && !isLoading) onClose();
      }}
    >
      <div
        className={`relative rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-y-auto border ${
        isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
      }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10 rounded-2xl">
            <div className={`p-4 rounded-lg shadow-lg flex items-center space-x-3 ${
              isDark ? "bg-gray-800" : "bg-white"
            }`}>
              <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
              <span className={isDark ? "text-white" : "text-gray-800"}>
                Loading transaction details...
              </span>
            </div>
          </div>
        )}

        {/* Header - using the gradient style from second code but with red/orange for warning */}
        <div className={`px-4 py-3 border-b ${
          isDark 
            ? "bg-gray-900 border-gray-700" 
            : "bg-gradient-to-r from-red-50 to-orange-50 border-gray-200"
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className={`p-1.5 rounded-lg ${
                isDark ? "bg-red-600/20" : "bg-red-100"
              }`}>
                <Building className={`w-4 h-4 ${
                  isDark ? "text-red-400" : "text-red-600"
                }`} />
              </div>
              <div>
                <h2 className={`text-lg font-bold ${
                  isDark ? "text-red-400" : "text-red-600"
                }`}>
                  ICICI Bank Transfer 
                </h2>
                <p className={`text-xs ${
                  isDark ? "text-gray-300" : "text-gray-600"
                }`}>
                  {disbursementData?.beneficiaryAcName || 'Customer'} - {disbursementData?.loanNo || 'N/A'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isSubmitting || isLoading}
              className={`p-2 rounded-lg hover:bg-opacity-80 transition-all duration-200 ${
                isDark ? "hover:bg-gray-700" : "hover:bg-gray-100"
              } ${isSubmitting || isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <X className={`w-5 h-5 ${isDark ? "text-gray-400" : "text-gray-600"}`} />
            </button>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left Column - Customer Details */}
            <div className="space-y-4">
              {/* Disbursement Amount - styled like second code */}
              <div className="space-y-1">
                <label className={`block text-xs font-medium ${
                  isDark ? "text-gray-300" : "text-gray-600"
                }`}>
                  Disbursement Amount
                </label>
                <div className={`relative overflow-hidden rounded-lg border ${
                  isDark 
                    ? "bg-gray-700 border-gray-600" 
                    : "bg-emerald-50 border-emerald-200"
                }`}>
                  <div className="flex items-center px-3 py-2">
                    <CreditCard className={`w-4 h-4 mr-2 ${
                      isDark ? "text-emerald-400" : "text-emerald-600"
                    }`} />
                    <span className={`text-lg font-bold ${
                      isDark ? "text-emerald-400" : "text-emerald-600"
                    }`}>
                      Rs {amountValue.toLocaleString('en-IN', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </span>
                    <Lock className={`w-3 h-3 ml-auto ${
                      isDark ? "text-gray-400" : "text-gray-500"
                    }`} />
                  </div>
                </div>
              </div>

              {/* Customer's Bank Details */}
              <div className={`p-3 rounded-lg border ${
                isDark 
                  ? "bg-gray-700/30 border-gray-600" 
                  : "bg-blue-50 border-blue-200"
              }`}>
                <div className="flex items-center space-x-1 mb-2">
                  <Building className={`w-4 h-4 ${
                    isDark ? "text-blue-400" : "text-blue-600"
                  }`} />
                  <h3 className={`text-sm font-semibold ${
                    isDark ? "text-blue-400" : "text-blue-600"
                  }`}>
                    Customer's Bank Details
                  </h3>
                </div>
                
                <div className="space-y-2">
                  <StaticField 
                    label="Bank Name" 
                    value={formData.bankName}
                    icon={Building}
                  />
                  <StaticField 
                    label="Account Number" 
                    value={formData.accountNo}
                    icon={CreditCard}
                  />
                  <StaticField 
                    label="IFSC Code" 
                    value={formData.ifscNo}
                  />
                </div>
              </div>

              {/* Account Type */}
              <NonEditableField 
                label="Account Type"
                value={formData.accountType}
                icon={CreditCard}
              />
            </div>

            {/* Right Column - Transfer Details */}
            <div className="space-y-4">
              {/* Date Fields - NON EDITABLE */}
              <div className="space-y-3">
                <NonEditableField 
                  label="Transaction Date"
                  value={formData.transactionDate}
                  icon={Calendar}
                  type="date"
                />

                <NonEditableField 
                  label="Due Date"
                  value={formData.dueDate}
                  icon={Calendar}
                  type="date"
                />
                <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                  Auto-calculated (Transaction Date + {tenure} days)
                </p>
              </div>

              {/* ATD Bank Details - NON EDITABLE */}
              <div className={`p-3 rounded-lg border ${
                isDark 
                  ? "bg-gray-700/30 border-gray-600" 
                  : "bg-purple-50 border-purple-200"
              }`}>
                <div className="flex items-center space-x-1 mb-2">
                  <Building className={`w-4 h-4 ${
                    isDark ? "text-purple-400" : "text-purple-600"
                  }`} />
                  <h3 className={`text-sm font-semibold ${
                    isDark ? "text-purple-400" : "text-purple-600"
                  }`}>
                    ATD Bank Details
                  </h3>
                </div>

                <div className="space-y-2">
                  <NonEditableField 
                    label="Bank Name"
                    value={formData.atdBankName}
                    icon={Building}
                  />

                  <NonEditableField 
                    label="Branch Name"
                    value={formData.atdBranchName}
                    icon={Building}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button - styled like second code but with warning colors */}
          <div className="flex justify-end mt-4">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || isLoading || !formData.atdBankId}
              className={`px-6 py-2 rounded-lg font-semibold text-sm transition-all duration-200 flex items-center space-x-2 shadow-lg transform hover:scale-105 ${
                isSubmitting || isLoading || !formData.atdBankId
                  ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                  : isDark
                    ? "bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white shadow-red-500/25"
                    : "bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white shadow-red-500/25"
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Processing Transfer...</span>
                </>
              ) : (
                <>
                  <span>Process Transfer</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransferModal;
