import React from "react";
import { Calendar, Mail, Edit, CheckCircle, X, Edit2, FileText } from "lucide-react";
import { useAdminAuthStore } from '@/lib/store/authAdminStore';

import CallButton from "../call/CallButton";
import AAFilesButton from "../action-buttons/AAFilesButton";
import CRNLink from "../CRNLink";
import toast from "react-hot-toast";

const DisburseRow = ({
  application,
  index,
  isDark,
   onBankVerification,
  onDisburseApproval,
  onStatusClick,
  
}) => {
  
  const { hasPermission } = useAdminAuthStore();

  const formatCurrency = amount => {
  if (!amount && amount !== 0) return "0";
  const numAmount = parseFloat(amount);
  if (isNaN(numAmount)) return "0";
  return `${numAmount.toLocaleString("en-IN", {
  })}`;
};  

  // Bank verification handler
  const handleBankVerificationClick = () => {
    if (application.bankVerification === "not_verified" && onBankVerification) {
      onBankVerification(application);
    }
  };

  // Disburse approval handler
  const handleDisburseApprovalClick = () => {
    if (application.disburseApproval === "not_approved" && onDisburseApproval) {
      onDisburseApproval(application);
    }
  };

  // Common cell styles
  const cellBase = "px-2 py-3 border-r";
  const cellBorder = isDark ? "border-gray-600/80" : "border-gray-300/90";
  const cellStyle = `${cellBase} ${cellBorder}`;
  
  // Text styles
  const textPrimary = isDark ? "text-gray-100" : "text-black";
  const textSecondary = isDark ? "text-gray-200" : "text-gray-800";
  const textAccent = isDark ? "text-emerald-400" : "text-emerald-700";
  
  // Icon styles
  const iconAccent = `w-4 h-4 ${textAccent}`;
  const isRenewalLoan = application.renewStatus === 18;

  const getRowClasses = () => {
    const baseClasses = "border-b transition-all duration-200 hover:shadow-lg";

    if (isRenewalLoan) {
      if (isDark) {
        return `${baseClasses} bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 border-blue-700 hover:bg-gradient-to-r hover:from-blue-700 hover:via-blue-600 hover:to-blue-700 shadow-blue-600`;
      }
      return `${baseClasses} bg-gradient-to-r from-blue-400 via-blue-300 to-blue-400 border-blue-500 hover:bg-gradient-to-r hover:from-blue-500 hover:via-blue-300 hover:to-blue-500 shadow-blue-500`;
    }

    return `${baseClasses} ${
      isDark
        ? "border-emerald-700 hover:bg-gray-700/50"
        : "border-emerald-300 hover:bg-neutral-300/70"
    } ${
      index % 2 === 0
    ? (isDark
        ? "bg-gray-700/30"
        : "bg-neutral-200")
    : (isDark
        ? "bg-gray-800/30"
        : "bg-neutral-200/60")
    }`;
  };


  return (
    <tr className={getRowClasses()}>
      {/* SR No */}
      <td className={cellStyle}>
        <span className={`font-medium ${textPrimary}`}>
          {application.srNo}
        </span>
      </td>

      {/* Call */}
      <td className={cellStyle}>
  <CallButton
    applicant={application}
    isDark={isDark}
    size="small"
    variant="default"
    className="px-6 py-2 rounded-md text-sm font-semibold border transition-all duration-200 hover:scale-105"
  />
</td>

      {/* AA Details */}
      <td className={cellStyle}>
        <AAFilesButton applicationId={application.id} customerName={application.name} isDark={isDark} />
      </td>

      {/* Loan No. */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.loanNo}
        </span>
      </td>

      {/* CRN No */}
      <td className={cellStyle}>
      <CRNLink 
        crnNo={application.crnNo} 
        userId={application.userId}
        onSuccess={(data) => {
          toast.success('Profile loaded');
        }}
        onError={(error) => {
          toast.error(error);
        }}
      />
      </td>

      {/* Approved Date */}
      <td className={cellStyle}>
        <div className="flex items-center space-x-2">
          <Calendar className={iconAccent} />
          <span className={`text-sm font-medium ${textSecondary}`}>
            {application.approvedDate}
          </span>
        </div>
      </td>

      {/* Disburse Date */}
      <td className={cellStyle}>
        <div className="flex items-center space-x-2">
          <Calendar className={iconAccent} />
          <span className={`text-sm font-medium ${textSecondary}`}>
            {application.disburseDate}
          </span>
        </div>
      </td>

      {/* Due Date */}
      <td className={cellStyle}>
        <div className="flex items-center space-x-2">
          <Calendar className={iconAccent} />
          <span className={`text-sm font-medium ${textSecondary}`}>
            {application.dueDate}
          </span>
        </div>
      </td>

      {/* Name */}
      <td className={cellStyle}>
        <span className={`font-medium text-sm ${textPrimary}`}>
          {application.name}
        </span>
      </td>

      
      {/* Applied Amount */}
      <td className={cellStyle}>
        <div className="bg-gradient-to-r px-2 rounded-md from-blue-100 to-blue-200 text-blue-800 border border-blue-300">
          <span className={`text-sm font-semibold`}>
            {formatCurrency(application.appliedAmount)}
          </span>
        </div>
      </td>

      {/* Approved Amount */}
      <td className={cellStyle}>
        <div className="bg-gradient-to-r px-2 rounded-md from-orange-100 to-orange-200 text-orange-800 border border-orange-300">
          <span className={`text-sm font-semibold`}>
            {formatCurrency(application.approvedAmount)}
          </span>
        </div>
      </td>

      {/* Admin Fee */}
      <td className={cellStyle}>
  <div className="flex flex-col">
    <span className={`text-sm font-semibold ${textSecondary}`}>
      {formatCurrency(application.adminFee)}
    </span>
    <span className={`text-xs ${isDark ? "text-emerald-300" : "text-emerald-600 font-semibold "}`}>
      ({application.processPercent || 0}%)
    </span>
  </div>
</td>

      {/* ROI */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.roi}%
        </span>
      </td>

      {/* Tenure */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.tenure} days
        </span>
      </td>

      

      {/* Customer A/c Verified */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center">
          {application.customerAcVerified === "Yes" ? (
            <span className="px-3 py-1 rounded-2xl text-xs font-semibold bg-gradient-to-r from-green-500 to-emerald-600 text-white flex items-center space-x-1">
              <CheckCircle className="w-3 h-3" />
              <span>Yes</span>
            </span>
          ) : (
            <button className="px-3 py-1 rounded-2xl text-xs font-medium transition-all duration-200 bg-gradient-to-r from-red-400 to-red-600 text-white shadow-lg transform flex items-center space-x-1">
              <X className="w-3 h-3" />
              <span>No</span>
            </button>
          )}
        </div>
      </td>   

      {/* ICICI Emandate Status */}
      <td className={cellStyle}>
        {(() => {
          let enachAccount = null;
          let customerAccount = null;

          if (application.enachDetails?.details) {
            const enachMatch = application.enachDetails.details.match(/enach_ac_no:\s*(\d+)/);
            if (enachMatch) {
              enachAccount = enachMatch[1];
            }

            const customerMatch = application.enachDetails.details.match(/customer_ac_no:\s*(\d+)/);
            if (customerMatch) {
              customerAccount = customerMatch[1];
            }
          }

          const accountsMatch = enachAccount && customerAccount && enachAccount === customerAccount;
          const status = application.enachDetails?.status || "Pending";
          const isPending = status === "Pending";
          const isSuccess = status === "Success";

          return (
            <div className={`flex flex-col p-2.5 rounded-lg min-w-[200px] space-y-1.5 ${
              isDark
                ? "bg-gray-800/50 border border-gray-700/50"
                : "bg-gray-50 border border-gray-200"
            }`}>
              <div className="flex items-center space-x-1.5">
                <div className={`flex items-center justify-center w-4 h-4 rounded-full ${
                  status === "Success"
                    ? "bg-green-500 text-white"
                    : status === "Failed"
                    ? "bg-red-500 text-white"
                    : "bg-yellow-500 text-white"
                }`}>
                  {status === "Success" ? (
                    <CheckCircle className="w-3 h-3" />
                  ) : status === "Failed" ? (
                    <X className="w-3 h-3" />
                  ) : (
                    <span className="text-[10px] font-bold">...</span>
                  )}
                </div>
                <span className={`text-sm font-semibold ${
                  status === "Success"
                    ? isDark ? "text-green-400" : "text-green-700"
                    : status === "Failed"
                    ? isDark ? "text-red-400" : "text-red-700"
                    : isDark ? "text-yellow-400" : "text-yellow-700"
                }`}>
                  {status}
                </span>
              </div>

              {application.enachDetails?.date && (
                <div className={`text-xs ${isDark ? "text-gray-300" : "text-gray-600"}`}>
                  <div className="font-medium">{application.enachDetails.date}</div>
                  {application.enachDetails?.time && (
                    <div className={isDark ? "text-gray-400" : "text-gray-500"}>
                      {application.enachDetails.time}
                    </div>
                  )}
                </div>
              )}

              {!isPending && isSuccess && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}>E-Nach Ac.:</span>
                    <span className={`text-xs font-mono font-semibold ${
                      isDark ? "text-blue-300" : "text-blue-600"
                    }`}>
                      {enachAccount || "N/A"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}>Cust. Ac.:</span>
                    <div className="flex items-center space-x-1.5">
                      <span className={`text-xs font-mono font-semibold ${
                        isDark ? "text-amber-300" : "text-amber-600"
                      }`}>
                        {customerAccount || "N/A"}
                      </span>
                      {enachAccount && customerAccount && (
                        <div className={`flex items-center justify-center w-4 h-4 rounded-full flex-shrink-0 ${
                          accountsMatch ? "bg-green-500" : "bg-red-500"
                        }`}>
                          {accountsMatch ? (
                            <CheckCircle className="w-3 h-3 text-white" />
                          ) : (
                            <X className="w-3 h-3 text-white" />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {!isPending && (
                <div className={`text-sm ${isDark ? "text-gray-200" : "text-gray-800"}`}>
                  <span className="font-medium">{application.name || "N/A"}</span>
                </div>
              )}
            </div>
          );
        })()}
      </td>

      {/* Bank A/c Verification */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center">
          <button
            onClick={handleBankVerificationClick}
            disabled={application.bankVerification === "verified"}
            className={`px-3 py-1 border rounded-md text-xs font-medium flex items-center justify-center space-x-1 transition-colors duration-200 ${
              application.bankVerification === "not_verified"
                ? "bg-red-100 text-red-600 hover:bg-red-200 cursor-pointer"
                : "bg-green-100 text-green-600 cursor-default"
            }`}
          >
            {application.bankVerification === "not_verified" ? (
              <span>Not Verified</span>
            ) : (
              <>
                <CheckCircle size={14} />
                <span>Verified</span>
              </>
            )}
          </button>
        </div>
      </td>

      {/* Disburse Approval */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center">
          <button
            onClick={handleDisburseApprovalClick}
            disabled={application.disburseApproval === "approved"}
            className={`px-3 py-1 border rounded-md text-xs font-medium flex items-center justify-center space-x-1 transition-colors duration-200 ${
              application.disburseApproval === "not_approved"
                ? "bg-red-100 text-red-600 hover:bg-red-200 cursor-pointer"
                : "bg-green-100 text-green-600 cursor-default"
            }`}
          >
            {application.disburseApproval === "not_approved" ? (
              <span>Not Approved</span>
            ) : (
              <>
                <CheckCircle size={14} />
                <span>Approved</span>
              </>
            )}
          </button>
        </div>
      </td>

      {/* Loan Status */}
<td className={cellStyle}>
  <div className="relative group">
    {!hasPermission('disburse_status') ? (
      <div className="opacity-50 cursor-not-allowed pointer-events-none">
        <button
          className={`px-3 py-1 rounded-md text-sm font-semibold transition-all duration-200 ${
            isDark 
              ? "bg-gray-900/50 text-gray-300 border border-gray-700" 
              : "bg-gray-100 text-gray-600 border border-gray-200"
          }`}
        >
          Disburse
        </button>
      </div>
    ) : (
      <button
        onClick={() => onStatusClick(application)}
        className={`px-3 py-1 rounded-md text-sm font-semibold transition-all duration-200 hover:scale-105 cursor-pointer ${
          isDark 
            ? "bg-gradient-to-r from-cyan-100 to-cyan-300 text-cyan-800 border border-cyan-700 hover:bg-cyan-800" 
            : "bg-gradient-to-r from-cyan-200 to-cyan-300 text-cyan-800 border border-cyan-400 hover:bg-cyan-200"
        }`}
        title="Click to update loan status"
      >
        Disburse
      </button>
    )}
    
    {!hasPermission('disburse_status') && (
      <div className="absolute z-50 hidden group-hover:block bottom-full left-1/2 transform -translate-x-1/2 mb-2">
        <div className="bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
          No permission to disburse
        </div>
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
      </div>
    )}
  </div>
</td>

      
    </tr>
  );
};

export default DisburseRow;
