// components/overdue-applicants/OverdueViewModal.jsx
"use client";
import React, { useEffect } from "react";
import { X, User, Phone, Mail, Calendar, CreditCard, Clock, FileText, Eye, AlertCircle, CheckCircle, RefreshCw } from "lucide-react";

const OverdueViewModal = ({
    isOpen,
    onClose,
    applicant,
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

    const formatCurrency = (amount) => {
        if (!amount && amount !== 0) return "₹0";
        return `₹${Number(amount).toLocaleString('en-IN')}`;
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return isNaN(date.getTime()) ? dateString : date.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    const getStatusBadge = (overdueDays) => {
        if (overdueDays > 0) {
            return (
                <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${
                    isDark ? "bg-red-900/50 text-red-300" : "bg-red-100 text-red-700"
                }`}>
                    <AlertCircle className="w-4 h-4" />
                    {overdueDays} days overdue
                </span>
            );
        }
        return (
            <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${
                isDark ? "bg-green-900/50 text-green-300" : "bg-green-100 text-green-700"
            }`}>
                <CheckCircle className="w-4 h-4" />
                Upcoming
            </span>
        );
    };

    if (loading) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
                <div className="relative bg-white dark:bg-gray-800 rounded-xl p-8">
                    <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />
            
            {/* Modal */}
            <div 
                className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl border-2 z-10 ${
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
                            isDark ? "bg-blue-900/30" : "bg-blue-100"
                        }`}>
                            <FileText className={`w-5 h-5 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
                        </div>
                        <div>
                            <h3 className={`text-lg font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                Overdue Applicant Details
                            </h3>
                            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                {applicant?.fullName || 'Applicant Information'}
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
                {applicant ? (
                    <div className="p-6 space-y-6">
                        {/* Overdue Status Card */}
                        <div className={`rounded-lg border p-4 ${
                            isDark ? "border-gray-700 bg-gray-800/50" : "border-red-200 bg-red-50/50"
                        }`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <AlertCircle className={`w-5 h-5 ${applicant.overdueDays > 0 ? "text-red-500" : "text-green-500"}`} />
                                    <h4 className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}>
                                        Overdue Status
                                    </h4>
                                </div>
                                {getStatusBadge(applicant.overdueDays)}
                            </div>
                        </div>

                        {/* Customer Information */}
                        <div className={`rounded-lg border p-4 ${
                            isDark ? "border-gray-700 bg-gray-800/50" : "border-blue-200 bg-blue-50/50"
                        }`}>
                            <div className="flex items-center space-x-2 mb-4">
                                <User className={`w-4 h-4 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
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
                                        {applicant.fullName || 'N/A'}
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Phone Number
                                    </label>
                                    <p className={`text-sm font-semibold flex items-center gap-2 ${isDark ? "text-white" : "text-gray-900"}`}>
                                        <Phone className="w-3.5 h-3.5 text-emerald-500" />
                                        {applicant.phone || 'N/A'}
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Email
                                    </label>
                                    <p className={`text-sm font-semibold flex items-center gap-2 ${isDark ? "text-white" : "text-gray-900"}`}>
                                        <Mail className="w-3.5 h-3.5 text-blue-500" />
                                        {applicant.email || 'N/A'}
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        User ID
                                    </label>
                                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                        #{applicant.userId || 'N/A'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Loan Information */}
                        <div className={`rounded-lg border p-4 ${
                            isDark ? "border-gray-700 bg-gray-800/50" : "border-purple-200 bg-purple-50/50"
                        }`}>
                            <div className="flex items-center space-x-2 mb-4">
                                <CreditCard className={`w-4 h-4 ${isDark ? "text-purple-400" : "text-purple-600"}`} />
                                <h4 className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}>
                                    Loan Information
                                </h4>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Loan No
                                    </label>
                                    <p className={`text-sm font-bold ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
                                        {applicant.loanNo || 'N/A'}
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Approved Amount
                                    </label>
                                    <p className={`text-sm font-bold ${isDark ? "text-blue-400" : "text-blue-700"}`}>
                                        {formatCurrency(applicant.approvedAmount)}
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Principal Amount
                                    </label>
                                    <p className={`text-sm font-bold ${isDark ? "text-purple-400" : "text-purple-700"}`}>
                                        {formatCurrency(applicant.principalAmount)}
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        ROI
                                    </label>
                                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                        {applicant.roi}%
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Tenure
                                    </label>
                                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                        {applicant.tenure} days
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Disbursement ID
                                    </label>
                                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                        #{applicant.disbursementId || 'N/A'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Financial Details */}
                        <div className={`rounded-lg border p-4 ${
                            isDark ? "border-gray-700 bg-gray-800/50" : "border-green-200 bg-green-50/50"
                        }`}>
                            <div className="flex items-center space-x-2 mb-4">
                                <FileText className={`w-4 h-4 ${isDark ? "text-green-400" : "text-green-600"}`} />
                                <h4 className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}>
                                    Financial Details
                                </h4>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Ledger Balance
                                    </label>
                                    <p className={`text-sm font-bold ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
                                        {applicant.formattedLedgerBalance}
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Total Due
                                    </label>
                                    <p className={`text-sm font-bold ${isDark ? "text-red-400" : "text-red-700"}`}>
                                        {applicant.formattedTotalDue}
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        DW Collection
                                    </label>
                                    <p className={`text-sm font-bold ${isDark ? "text-blue-400" : "text-blue-700"}`}>
                                        {formatCurrency(applicant.dwCollection)}
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Total Collection
                                    </label>
                                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                        {formatCurrency(applicant.totalCollection)}
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Grace Period
                                    </label>
                                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                        {applicant.gracePeriod} days
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Process Fee
                                    </label>
                                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                        {formatCurrency(applicant.processFee)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Overdue Details */}
                        {applicant.overdueDetails && (
                            <div className={`rounded-lg border p-4 ${
                                isDark ? "border-gray-700 bg-gray-800/50" : "border-orange-200 bg-orange-50/50"
                            }`}>
                                <div className="flex items-center space-x-2 mb-4">
                                    <Clock className={`w-4 h-4 ${isDark ? "text-orange-400" : "text-orange-600"}`} />
                                    <h4 className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}>
                                        Overdue Details
                                    </h4>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {applicant.overdueDetails.overdue && (
                                        <>
                                            <div>
                                                <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                                    Days Passed
                                                </label>
                                                <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                                    {applicant.overdueDetails.overdue.no_days_passed || 'N/A'}
                                                </p>
                                            </div>
                                            <div>
                                                <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                                    Sanction Amount
                                                </label>
                                                <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                                    {formatCurrency(applicant.overdueDetails.overdue.sanction_amount)}
                                                </p>
                                            </div>
                                            <div>
                                                <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                                    Normal Interest (Before)
                                                </label>
                                                <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                                    {formatCurrency(applicant.overdueDetails.overdue.normal_interest_before)}
                                                </p>
                                            </div>
                                            <div>
                                                <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                                    Normal Interest (After)
                                                </label>
                                                <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                                    {formatCurrency(applicant.overdueDetails.overdue.normal_interest_after)}
                                                </p>
                                            </div>
                                            <div>
                                                <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                                    Penal Interest
                                                </label>
                                                <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                                    {formatCurrency(applicant.overdueDetails.overdue.penal_interest_before + applicant.overdueDetails.overdue.penal_interest_after)}
                                                </p>
                                            </div>
                                            <div>
                                                <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                                    Penalty
                                                </label>
                                                <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                                    {formatCurrency(applicant.overdueDetails.overdue.penalty_before + applicant.overdueDetails.overdue.penalty_after)}
                                                </p>
                                            </div>
                                            <div>
                                                <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                                    Bounce Amount
                                                </label>
                                                <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                                    {formatCurrency(applicant.overdueDetails.overdue.bounce_amount)}
                                                </p>
                                            </div>
                                            <div>
                                                <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                                    Collection
                                                </label>
                                                <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                                    {formatCurrency(applicant.overdueDetails.overdue.collection)}
                                                </p>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Renewal Details */}
                        {applicant.overdueDetails?.renewal && (
                            <div className={`rounded-lg border p-4 ${
                                isDark ? "border-gray-700 bg-gray-800/50" : "border-pink-200 bg-pink-50/50"
                            }`}>
                                <div className="flex items-center space-x-2 mb-4">
                                    <RefreshCw className={`w-4 h-4 ${isDark ? "text-pink-400" : "text-pink-600"}`} />
                                    <h4 className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}>
                                        Renewal Details
                                    </h4>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                            Process Fee
                                        </label>
                                        <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                            {formatCurrency(applicant.overdueDetails.renewal.process_fee)}
                                        </p>
                                    </div>
                                    <div>
                                        <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                            Interest
                                        </label>
                                        <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                            {formatCurrency(applicant.overdueDetails.renewal.interest)}
                                        </p>
                                    </div>
                                    <div>
                                        <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                            Penalty
                                        </label>
                                        <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                            {formatCurrency(applicant.overdueDetails.renewal.penality)}
                                        </p>
                                    </div>
                                    <div>
                                        <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                            Penal Interest
                                        </label>
                                        <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                            {formatCurrency(applicant.overdueDetails.renewal.penal_interest)}
                                        </p>
                                    </div>
                                    <div>
                                        <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                            Renewal Fee
                                        </label>
                                        <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                            {formatCurrency(applicant.overdueDetails.renewal.renewal_fee)}
                                        </p>
                                    </div>
                                    <div>
                                        <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                            Total Renewal Charges
                                        </label>
                                        <p className={`text-sm font-bold ${isDark ? "text-pink-400" : "text-pink-700"}`}>
                                            {formatCurrency(applicant.overdueDetails.renewal.total_renewal_charges)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Dates */}
                        <div className={`rounded-lg border p-4 ${
                            isDark ? "border-gray-700 bg-gray-800/50" : "border-indigo-200 bg-indigo-50/50"
                        }`}>
                            <div className="flex items-center space-x-2 mb-4">
                                <Calendar className={`w-4 h-4 ${isDark ? "text-indigo-400" : "text-indigo-600"}`} />
                                <h4 className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}>
                                    Important Dates
                                </h4>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Transaction Date
                                    </label>
                                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                        {formatDate(applicant.transactionDate)}
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Due Date
                                    </label>
                                    <p className={`text-sm font-bold ${isDark ? "text-red-400" : "text-red-700"}`}>
                                        {formatDate(applicant.dueDate)}
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        Last Collection Date
                                    </label>
                                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                        {applicant.lastCollectionDate ? formatDate(applicant.lastCollectionDate) : 'N/A'}
                                    </p>
                                </div>
                                <div>
                                    <label className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                        No Due Collection Days
                                    </label>
                                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                                        {applicant.noDueCollDays || 0} days
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                            No applicant data available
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

export default OverdueViewModal;