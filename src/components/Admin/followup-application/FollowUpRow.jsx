// components/followup/FollowUpRow.jsx
import React from "react";
import { Ban, UserCheck, UserX } from "lucide-react";
import PhotoDocument from "../documents/PhotoDocument";
import PanCardDocument from "../documents/PanCardDocument";
import AddressProofDocument from "../documents/AddressProofDocument";
import IdProofDocument from "../documents/IdProofDocument";
import SalaryProofDocument from "../documents/SalaryProofDocument";
import BankStatementDocument from "../documents/BankStatementDocument";
import BankVerificationDocument from "../documents/BankVerificationDocument";
import SocialScoreDocument from "../documents/SocialScoreDocument";
import CibilScoreDocument from "../documents/CibilScoreDocument";
import ActionButton from "../action-buttons/ActionButton";
import AppraisalReportButton from "../action-buttons/AppraisalReportButton";
import EligibilityButton from "../action-buttons/EligibilityButton";
import AAFilesButton from "../action-buttons/AAFilesButton";
import BankStatementFetchButton from "../completed-appliaction/BankStatementFetchButton";
import CRNLink from "../CRNLink";
import CallButton from "../call/CallButton";
import toast from "react-hot-toast";
import BlacklistButton from "../action-buttons/BlacklistButton";
import ReplaceKYCButton from "../action-buttons/ReplaceKYCButton";
import SecondBankStatementDocument from "../documents/SecondBankStatementDocument";
import BankFraudReportDocument from "../documents/BankFraudReportDocument";

const FollowUpRow = ({
  application,
  index,
  isDark,
  onFileView,
  fileLoading,
  loadingFileName,
  onStatusUpdate,
  onActivateAccount,
  onCreateAALink,
  aaLinkLoadingId,
  onGenerateCibil,
  cibilLoadingIds,
  onOpenStatusModal,
  sourcePage = "followup",
  onBlacklist,
  isSelected,
  onSelect
}) => {
  // Check if user is blacklisted
  const isBlacklisted = application.blacklist === 1 || application.isBlacklisted === true;
  
  // Check if application is assigned to an agent
  const isAssigned = application.assignedAgentId !== null && application.assignedAgentId !== undefined;
const assignedAgentName = application.assignedAgentName || 'N/A';
  
  // Common cell styles
  const cellBase = "px-1 py-2 text-center border-r [overflow-wrap:anywhere]";
  const cellBorder = isDark ? "border-gray-600/80" : "border-gray-400/70";
  const cellStyle = `${cellBase} ${cellBorder}`;
  
  // Text styles
  const textPrimary = isDark ? "text-gray-100" : "text-black";
  const textSecondary = isDark ? "text-gray-200" : "text-gray-800";
  // Blacklisted row styles
  const blacklistedRowBg = isDark 
    ? "bg-red-950/20 border-l-4 border-l-red-500" 
    : "bg-red-300/80 border-l-4 border-l-red-500";
  
  const blacklistedHoverBg = isDark
    ? "hover:bg-red-900/30"
    : "hover:bg-red-400/90";

  const normalRowBg = index % 2 === 0
    ? (isDark
        ? "bg-gray-700/30"
        : "bg-neutral-200")
    : (isDark
        ? "bg-gray-800/30"
        : "bg-neutral-200/60")
    ;

  const normalHoverBg = isDark
    ? "hover:bg-gray-700/50"
    : "hover:bg-neutral-300/70";

  const formatCurrency = amount => {
    if (!amount && amount !== 0) return "0";
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount)) return "0";
    return `${numAmount.toLocaleString("en-IN", {
    })}`;
  };

  const handleActivateAccount = () => {
    if (onActivateAccount && application.id) {
      onActivateAccount(application.id);
    }
  };

  const handleOpenStatusModal = () => {
    if (onOpenStatusModal) {
      onOpenStatusModal(application);
    }
  };

  // Create application object with ALL required properties for button components
  const applicationForButtons = {
    ...application,
    id: application.id,
    name: application.name,
    showActionButton: application.showActionButton !== false,
    showAppraisalButton: application.showAppraisalButton !== false,
    showEligibilityButton: application.showEligibilityButton !== false,
    
    isFinalStage: application.isFinalStage || false,
    finalReportStatus: application.finalReportStatus || null,
    hasAppraisalReport: application.hasAppraisalReport || false,
    totl_final_report: application.finalReportStatus,
    
    verify: application.verifyStatus || 0,
    report_check: application.reportCheckStatus || 0,
    
    isVerified: application.isVerified || false,
    isReportChecked: application.isReportChecked || false,
    
    status: application.status || 'Follow Up',
    loanStatus: application.loanStatus || 'Follow Up'
  };

  return (
    <tr
      className={`border-b transition-all duration-200 hover:shadow-lg ${
        isBlacklisted 
          ? `${blacklistedRowBg} ${blacklistedHoverBg}`
          : `${normalRowBg} ${normalHoverBg}`
      } ${
        isDark
          ? "border-emerald-700"
          : "border-emerald-300"
      }`}
    >
      {/* Checkbox Column */}
      <td className={cellStyle}>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => onSelect(e.target.checked)}
          className="w-4 h-4 cursor-pointer"
        />
      </td>

      {/* SR No */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-1">
          {isBlacklisted && (
            <Ban className="w-4 h-4 flex-shrink-0 text-red-500" />
          )}
          <span className={`min-w-0 font-medium ${textPrimary}`}>
            {application.srNo}
          </span>
        </div>
      </td>

      {/* Assigned To - NEW COLUMN */}
<td className={cellStyle}>
  {isAssigned ? (
    <div className="flex items-center justify-center gap-2">
      <UserCheck className={`w-4 h-4 ${isDark ? "text-green-400" : "text-green-600"}`} />
      <span className={`min-w-0 text-sm font-medium ${isDark ? "text-green-300" : "text-green-700"}`}>
        {assignedAgentName}
      </span>
    </div>
  ) : (
    <div className="flex items-center justify-center gap-2">
      <UserX className={`w-4 h-4 ${isDark ? "text-gray-400" : "text-gray-500"}`} />
      <span className={`min-w-0 text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
        Unassigned
      </span>
    </div>
  )}
</td>

      {/* Call */}
      <td className={cellStyle}>
        <CallButton
          applicant={application}
          isDark={isDark}
          size="small"
          variant="default"
          className="!px-1.5 !py-1 !text-sm max-w-full"
        />
      </td>

      {/* Application Source */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.enquirySource || "N/A"}
        </span>
      </td>

      {/* Account Activation */}
      <td className={cellStyle}>
        <button
          onClick={handleActivateAccount}
          disabled={application.accountActivation}
          className={`max-w-full px-2 py-1 cursor-pointer rounded text-sm font-medium transition-colors duration-200 ${
            application.accountActivation
              ? "bg-green-100 text-green-800 cursor-not-allowed"
              : isDark
                ? "bg-orange-900/50 border hover:bg-orange-800 text-orange-300"
                : "bg-orange-100 border hover:bg-orange-200 text-orange-700"
          }`}
        >
          {application.accountActivation ? "Activated" : "Activate"}
        </button>
      </td>

      {/* Account Aggregator onboarding link */}
      <td className={cellStyle}>
        <button
          type="button"
          onClick={() => onCreateAALink(application)}
          disabled={!application.id || aaLinkLoadingId !== null}
          className={`max-w-full cursor-pointer rounded border px-2 py-1 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${isDark ? "border-amber-700 bg-amber-900/50 text-amber-200 hover:bg-amber-800" : "border-amber-300 bg-amber-100 text-amber-800 hover:bg-amber-200"}`}
        >
          {aaLinkLoadingId === application.id ? "Creating..." : "AA Link"}
        </button>
      </td>

      <td className={cellStyle}>
        <AAFilesButton applicationId={application.id} customerName={application.name} isDark={isDark} className="!text-sm !px-2" />
      </td>

      {/* Account Aggregator 6 month bank statement */}
      <td className={cellStyle}>
        <BankStatementFetchButton
          applicationId={application.id}
          userId={application.userId}
          customerName={application.name}
          isDark={isDark}
        />
      </td>

      {/* CRN No */}
      <td className={cellStyle}>
        <CRNLink 
          crnNo={application.crnNo} 
          userId={application.userId}
          className="max-w-full"
          onSuccess={(data) => {
            toast.success('Profile loaded');
          }}
          onError={(error) => {
            toast.error(error);
          }}
        />
      </td>

      {/* Enquiry Date */}
      <td className={cellStyle}>
        <span className={`text-sm font-medium ${textSecondary}`}>
          {application.enquiryDate}
        </span>
      </td>

      {/* Name */}
      <td className={cellStyle}>
        <span className={`font-medium text-sm ${textPrimary}`}>
          {application.name}
        </span>
      </td>

      {/* Current Address */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.currentAddress}
        </span>
      </td>

      {/* Current State */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.currentState}
        </span>
      </td>

      {/* Current City */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.currentCity}
        </span>
      </td>

      {/* Permanent Address */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.permanentAddress}
        </span>
      </td>

      {/* State */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.state}
        </span>
      </td>

      {/* City */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.city}
        </span>
      </td>

      {/* Phone No */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.phoneNo}
        </span>
      </td>

      {/* E-mail */}
      <td className={cellStyle}>
        <span className={`text-sm break-all ${textSecondary}`} title={application.email || undefined}>
          {application.email}
        </span>
      </td>

      {/* Applied Loan */}
      <td className={cellStyle}>
        <span className="text-sm font-semibold text-green-500 px-1 py-0.5 rounded">₹</span>
        <span className={`text-sm font-semibold ${isDark ? "text-green-500" : "text-green-700"}`}>
          {String(application.appliedLoan ?? "").trim().replace(/\.00$/, "")}
        </span>
      </td>

      {/* Net monthly salary */}
      <td className={cellStyle}>
        <span className={`text-sm whitespace-nowrap ${textSecondary}`}>
          {application.netMonthlySalary === null || application.netMonthlySalary === undefined || application.netMonthlySalary === "" || !Number.isFinite(Number(application.netMonthlySalary))
            ? "N/A"
            : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(application.netMonthlySalary))}
        </span>
      </td>

      {/* Approved Amount */}
      <td className={cellStyle}>
        <div className="flex max-w-full bg-orange-500 rounded-md p-1 items-center justify-center gap-1">
          <span className="text-xs text-white px-1 py-0.5 rounded">₹</span>
          <span className="min-w-0 text-sm font-medium text-gray-100">
            {formatCurrency(application.approvedAmount)}
          </span>
        </div>
      </td>

      {/* ROI */}
      <td className={cellStyle}>
        <span className={`text-sm whitespace-nowrap ${textSecondary}`}>
          {application.roi}%
        </span>
      </td>

      {/* Tenure */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.tenure} days
        </span>
      </td>

      {/* Photo */}
      <td className={cellStyle}>
        <PhotoDocument
          fileName={application.photoFileName}
          hasDoc={application.hasPhoto}
          onFileView={onFileView}
          fileLoading={fileLoading}
          loadingFileName={loadingFileName}
        />
      </td>

      {/* Pan Card */}
      <td className={cellStyle}>
        <PanCardDocument
          fileName={application.panCardFileName}
          hasDoc={application.hasPanCard}
          onFileView={onFileView}
          fileLoading={fileLoading}
          loadingFileName={loadingFileName}
        />
      </td>

      {/* Address Proof */}
      <td className={cellStyle}>
        <AddressProofDocument
          fileName={application.addressProofFileName}
          hasDoc={application.hasAddressProof}
          onFileView={onFileView}
          fileLoading={fileLoading}
          loadingFileName={loadingFileName}
        />
      </td>

      {/* ID Proof */}
      <td className={cellStyle}>
        <IdProofDocument
          fileName={application.idProofFileName}
          hasDoc={application.hasIdProof}
          onFileView={onFileView}
          fileLoading={fileLoading}
          loadingFileName={loadingFileName}
        />
      </td>

      {/* Salary Proof */}
      <td className={cellStyle}>
        <SalaryProofDocument
          size="small"
          className="!flex-wrap !gap-1 !space-x-0"
          fileName={application.salarySlip1}
          hasDoc={application.hasSalaryProof}
          secondFileName={application.salarySlip2}
          hasSecondDoc={application.hasSecondSalaryProof}
          thirdFileName={application.salarySlip3}
          hasThirdDoc={application.hasThirdSalaryProof}
          onFileView={onFileView}
          fileLoading={fileLoading}
          loadingFileName={loadingFileName}
        />
      </td>

      {/* Bank Statement */}
      <td className={cellStyle}>
        <BankStatementDocument
          fileName={application.bankStatementFileName}
          hasDoc={application.hasBankStatement}
          onFileView={onFileView}
          fileLoading={fileLoading}
          loadingFileName={loadingFileName}
        />
      </td>

      {/* second Bank Statement */}
      <td className={cellStyle}>
        <SecondBankStatementDocument
          fileName={application.secondBankStatementFileName}
          hasDoc={application.hasSecondBankStatement}
          onFileView={onFileView}
          fileLoading={fileLoading}
          loadingFileName={loadingFileName}
          isDark={isDark}
        />
      </td>

      {/* Bank Verification Report */}
      <td className={cellStyle}>
        <BankVerificationDocument
          fileName={application.bankVerificationFileName}
          hasDoc={application.hasBankVerificationReport}
          onFileView={onFileView}
          fileLoading={fileLoading}
          loadingFileName={loadingFileName}
        />
      </td>

      {/* Bank Fraud Report */}
      <td className={cellStyle}>
        <BankFraudReportDocument
          fileName={application.bankFraudReportFileName}
          hasDoc={application.hasBankFraudReport}
          onFileView={onFileView}
          fileLoading={fileLoading}
          loadingFileName={loadingFileName}
          isDark={isDark}
        />
      </td>

      {/* Social Score Report */}
      <td className={cellStyle}>
        <SocialScoreDocument
          fileName={application.socialScoreFileName}
          hasDoc={application.hasSocialScoreReport}
          onFileView={onFileView}
          fileLoading={fileLoading}
          loadingFileName={loadingFileName}
        />
      </td>

      {/* CIBIL Score Report */}
      <td className={cellStyle}>
        <CibilScoreDocument
          fileName={application.cibilScoreFileName}
          hasDoc={application.hasCibilScoreReport}
          isDark={isDark}
          applicationId={application.id}
          onFileView={onFileView}
          fileLoading={fileLoading}
          loadingFileName={loadingFileName}
        />
      </td>

      {/* Generate CIBIL report */}
      <td className={cellStyle}>
        <button
          type="button"
          onClick={() => onGenerateCibil(application.id)}
          disabled={!application.id || cibilLoadingIds.has(application.id)}
          className={`max-w-full cursor-pointer rounded border px-2 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            isDark
              ? 'border-amber-700 bg-amber-950 text-amber-100 hover:bg-amber-900'
              : 'border-amber-300 bg-amber-100 text-amber-950 hover:bg-amber-200'
          }`}
        >
          {cibilLoadingIds.has(application.id) ? 'Generating...' : 'Generate Cibil'}
        </button>
        <div className={`mt-2 text-xs ${textSecondary}`}>
          CIBIL Status: {application.cibilStatus === null || application.cibilStatus === undefined || application.cibilStatus === '' ? 'N/A' : application.cibilStatus}
        </div>
      </td>

      {/* Approval Note */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.approvalNote || "N/A"}
        </span>
      </td>

      {/* Status */}
      <td className={cellStyle}>
        <button
          onClick={handleOpenStatusModal}
          className={`max-w-full px-2 py-1 rounded text-sm font-medium transition-colors duration-200 cursor-pointer ${
            isDark
              ? "bg-gradient-to-r from-rose-100 via-rose-200 to-rose-300 border border-red-700 hover:bg-rose-800 text-rose-900"
              : "bg-gradient-to-r from-rose-100 via-rose-200 to-rose-300 border border-red-200 hover:bg-rose-200 text-rose-700"
          }`}
        >
          {application.loanStatus}
        </button>
      </td>

      {/* Action */}
      <td className={cellStyle}>
        {applicationForButtons.showActionButton ? (
          <ActionButton
            enquiry={applicationForButtons}
            isDark={isDark}
            sourcePage={sourcePage}
            className="!text-sm !px-1.5 max-w-full !whitespace-normal"
          />
        ) : (
          <span className="text-sm text-gray-500">N/A</span>
        )}
      </td>

      {/* Appraisal Report */}
      <td className={cellStyle}>
        {applicationForButtons.showAppraisalButton ? (
          <AppraisalReportButton
            enquiry={applicationForButtons}
            isDark={isDark}
            onFileView={onFileView}
            sourcePage={sourcePage}
            className="!text-sm !px-1.5 max-w-full !whitespace-normal"
          />
        ) : (
          <span className="text-sm text-gray-500">N/A</span>
        )}
      </td>

      {/* Eligibility */}
      <td className={cellStyle}>
        {applicationForButtons.showEligibilityButton ? (
          <EligibilityButton
            enquiry={applicationForButtons}
            isDark={isDark}
            sourcePage={sourcePage}
            className="!text-sm !px-1.5 max-w-full !whitespace-normal"
          />
        ) : (
          <span className="text-sm text-gray-500">N/A</span>
        )}
      </td>

      {/* Replace KYC */}
      <td className={cellStyle}>
        <ReplaceKYCButton
          application={application}
          isDark={isDark}
          sourcePage={sourcePage}
          className="!text-sm !px-1.5 max-w-full !whitespace-normal"
        />
      </td>

      {/* BlackList */}
      <td className={cellStyle}>
        <BlacklistButton
          userId={application.userId}  
          application={application}
          isDark={isDark}
          className="max-w-full !space-x-1 !px-1.5"
          onBlacklist={() => handleBlacklist(application)} 
        />
      </td>
    </tr>
  );
};

export default FollowUpRow;
