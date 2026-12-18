// components/voice-campaign-customers/VoiceCustomerViewModal.jsx
"use client";
import React, { useEffect } from "react";
import { X, User, Phone, CreditCard, Calendar, Clock, Tag, Users, Wallet, CheckCircle, Clock as ClockIcon, AlertCircle } from "lucide-react";

const VoiceCustomerViewModal = ({
  isOpen,
  onClose,
  customer,
  isDark,
  loading
}) => {
  // Close on Escape key
  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscKey);
    }

    return () => {
      document.removeEventListener("keydown", handleEscKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getPaymentStatusBadge = (status) => {
    const statusConfig = {
      pending: {
        bg: isDark ? "bg-yellow-900/50" : "bg-yellow-100",
        text: isDark ? "text-yellow-300" : "text-yellow-700",
        icon: <ClockIcon className="w-4 h-4" />
      },
      partial: {
        bg: isDark ? "bg-blue-900/50" : "bg-blue-100",
        text: isDark ? "text-blue-300" : "text-blue-700",
        icon: <AlertCircle className="w-4 h-4" />
      },
      completed: {
        bg: isDark ? "bg-green-900/50" : "bg-green-100",
        text: isDark ? "text-green-300" : "text-green-700",
        icon: <CheckCircle className="w-4 h-4" />
      }
    };

    const config = statusConfig[status?.toLowerCase()] || statusConfig.pending;
    return (
      <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${config.bg} ${config.text}`}>
        {config.icon}
        {status || 'Pending'}
      </span>
    );
  };

  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return "₹0";
    return `₹${Number(amount).toLocaleString('en-IN')}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return "N/A";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop - Click to close */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div 
        className={`relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl border-2 z-10 ${
          isDark
            ? "bg-gray-900 border-emerald-600/50"
            : "bg-white border-emerald-200"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`sticky top-0 z-10 flex items-center justify-between p-4 border-b ${
          isDark ? "border-gray-700 bg-gray-900" : "border-emerald-200 bg-white"
        }`}>
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${
              isDark ? "bg-emerald-900/30" : "bg-emerald-100"
            }`}>
              <User className={`w-5 h-5 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
            </div>
            <div>
              <h3 className={`text-lg font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                Customer Details
              </h3>
              <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                {customer?.fullName || 'Customer Information'}
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className={`p-2 rounded-full transition-all duration-200 ${
              isDark
                ? "hover:bg-gray-700 text-gray-400 hover:text-white"
                : "hover:bg-red-100 text-gray-500 hover:text-red-600"
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
              <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                Loading customer details...
              </p>
            </div>
          </div>
        ) : customer ? (
          <div className="p-6 space-y-6">
            {/* Customer Information Card */}
            <div className={`rounded-lg border p-4 ${
              isDark ? "border-gray-700 bg-gray-800/50" : "border-emerald-200 bg-emerald-50/50"
            }`}>
              <div className="flex items-center space-x-2 mb-4">
                <User className={`w-4 h-4 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
                <h4 className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}>
                  Customer Information
                </h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    Full Name
                  </label>
                  <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                    {customer.fullName || 'N/A'}
                  </p>
                </div>
                <div>
                  <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    Loan ID
                  </label>
                  <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                    {customer.loanId || 'N/A'}
                  </p>
                </div>
                <div>
                  <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    Phone Number
                  </label>
                  <p className={`text-sm font-semibold flex items-center gap-2 ${isDark ? "text-white" : "text-gray-900"}`}>
                    <Phone className="w-3.5 h-3.5 text-emerald-500" />
                    {customer.phoneNumber || 'N/A'}
                  </p>
                </div>
                <div>
                  <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    Language
                  </label>
                  <p className={`text-sm font-semibold flex items-center gap-2 ${isDark ? "text-white" : "text-gray-900"}`}>
                    <Tag className="w-3.5 h-3.5 text-blue-500" />
                    {customer.language || 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            {/* Loan Information Card */}
            <div className={`rounded-lg border p-4 ${
              isDark ? "border-gray-700 bg-gray-800/50" : "border-blue-200 bg-blue-50/50"
            }`}>
              <div className="flex items-center space-x-2 mb-4">
                <CreditCard className={`w-4 h-4 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
                <h4 className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}>
                  Loan Details
                </h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    Loan Amount
                  </label>
                  <p className={`text-sm font-bold ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
                    {customer.formattedLoanAmount || '₹0'}
                  </p>
                </div>
                <div>
                  <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    EMI Amount
                  </label>
                  <p className={`text-sm font-bold ${isDark ? "text-blue-400" : "text-blue-700"}`}>
                    {customer.formattedEmiAmount || '₹0'}
                  </p>
                </div>
                <div>
                  <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    Loan Period
                  </label>
                  <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                    {customer.loanPeriod || 0} months
                  </p>
                </div>
                <div>
                  <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    Current EMI
                  </label>
                  <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                    {customer.currentEmi ? formatCurrency(customer.currentEmi) : '₹0'}
                  </p>
                </div>
                <div>
                  <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    EMI Due Date
                  </label>
                  <p className={`text-sm font-semibold flex items-center gap-2 ${isDark ? "text-white" : "text-gray-900"}`}>
                    <Calendar className="w-3.5 h-3.5 text-red-500" />
                    {customer.formattedEmiDueDate || 'N/A'}
                  </p>
                </div>
                <div>
                  <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    Loan ID Last Four
                  </label>
                  <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                    {customer.loanIdLastFour || 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            {/* Payment Information Card */}
            <div className={`rounded-lg border p-4 ${
              isDark ? "border-gray-700 bg-gray-800/50" : "border-purple-200 bg-purple-50/50"
            }`}>
              <div className="flex items-center space-x-2 mb-4">
                <Wallet className={`w-4 h-4 ${isDark ? "text-purple-400" : "text-purple-600"}`} />
                <h4 className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}>
                  Payment Information
                </h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    Total Overdue Amount
                  </label>
                  <p className={`text-sm font-bold ${isDark ? "text-red-400" : "text-red-700"}`}>
                    {customer.formattedTotalOverdue || '₹0'}
                  </p>
                </div>
                <div>
                  <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    Payment Status
                  </label>
                  <div className="mt-1">
                    {getPaymentStatusBadge(customer.paymentStatus)}
                  </div>
                </div>
              </div>
            </div>

            {/* Campaign Information Card */}
            {customer.campaign && (
              <div className={`rounded-lg border p-4 ${
                isDark ? "border-gray-700 bg-gray-800/50" : "border-orange-200 bg-orange-50/50"
              }`}>
                <div className="flex items-center space-x-2 mb-4">
                  <Users className={`w-4 h-4 ${isDark ? "text-orange-400" : "text-orange-600"}`} />
                  <h4 className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}>
                    Campaign Information
                  </h4>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                      Campaign Name
                    </label>
                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                      {customer.campaignName || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                      Campaign Type
                    </label>
                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                      {customer.campaignType || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Timestamps */}
            <div className={`text-xs ${isDark ? "text-gray-500" : "text-gray-400"} flex justify-between border-t pt-4 ${
              isDark ? "border-gray-700" : "border-gray-200"
            }`}>
              <div>
                <span className="font-medium">Created:</span> {customer.formattedCreatedAt || 'N/A'}
              </div>
              {customer.updatedAt && (
                <div>
                  <span className="font-medium">Updated:</span> {new Date(customer.updatedAt).toLocaleDateString('en-GB')}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
              No customer data available
            </p>
          </div>
        )}

        {/* Footer */}
        <div className={`sticky bottom-0 flex justify-end p-4 border-t ${
          isDark ? "border-gray-700 bg-gray-900" : "border-emerald-200 bg-white"
        }`}>
          <button
            onClick={onClose}
            className={`px-6 py-2.5 rounded-lg font-medium transition-all ${
              isDark
                ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                : "bg-gray-200 hover:bg-gray-300 text-gray-700"
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceCustomerViewModal;