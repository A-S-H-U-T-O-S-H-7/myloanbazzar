import React from "react";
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
import CallButton from "../call/CallButton";
import CRNLink from "../CRNLink";
import toast from "react-hot-toast";

const PendingRow = ({
  application,
  index,
  isDark,
  onLoanEligibilityClick,
  onCheckClick,
  onActionClick,
  onFileView,
  fileLoading,
  loadingFileName,
  onSendMail,
  onCreateAALink,
  aaLinkLoadingId,
  sourcePage = "pending"
}) => {

  // Common cell styles
  const cellBase = "px-1 py-2 text-center border-r break-words";
  const cellBorder = isDark ? "border-gray-600/80" : "border-gray-400/60";
  const cellStyle = `${cellBase} ${cellBorder}`;
  
  // Text styles
  const textPrimary = isDark ? "text-gray-100" : "text-black";
  const textSecondary = isDark ? "text-gray-200" : "text-gray-800";
  
  const formatCurrency = amount => {
  if (!amount && amount !== 0) return "0";
  const numAmount = parseFloat(amount);
  if (isNaN(numAmount)) return "0";
  return `${numAmount.toLocaleString("en-IN", {
  })}`;
};

  const to12HourDotFormat = (hour24, minute) => {
    const h = parseInt(hour24, 10);
    const period = h >= 12 ? "pm" : "am";
    const hour12 = h % 12 || 12;
    return `${String(hour12).padStart(2, "0")}.${String(minute).padStart(2, "0")} ${period}`;
  };

  const formatMailerDate = (dateValue) => {
    if (!dateValue) return "";
    const raw = String(dateValue).trim();

    // Handles values like: "23-02-2026 10:57:27 PM"
    const match = raw.match(
      /^(\d{2})-(\d{2})-(\d{4})\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i
    );

    if (match) {
      const [, dd, mm, yyyyRaw, hh, min, period] = match;
      const yy = String(yyyyRaw).slice(-2);
      let hour = parseInt(hh, 10);

      if (period) {
        const meridiem = period.toUpperCase();
        if (meridiem === "PM" && hour < 12) hour += 12;
        if (meridiem === "AM" && hour === 12) hour = 0;
      }

      return `${dd}-${mm}-${yy} ${to12HourDotFormat(hour, min)}`;
    }

    // Fallback for ISO or backend timestamps
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return raw;

    const dd = String(parsed.getDate()).padStart(2, "0");
    const mm = String(parsed.getMonth() + 1).padStart(2, "0");
    const yyyy = String(parsed.getFullYear()).slice(-2);
    const hh = String(parsed.getHours()).padStart(2, "0");
    const min = String(parsed.getMinutes()).padStart(2, "0");

    return `${dd}-${mm}-${yyyy} ${to12HourDotFormat(hh, min)}`;
  };

  
  // Create application object with proper props for buttons (IMPORTANT FIX)
  const applicationForButtons = {
    ...application,
    // Ensure all required properties exist for button components
    showActionButton: application.showActionButton !== false,
    showAppraisalButton: application.showAppraisalButton !== false,
    showEligibilityButton: application.showEligibilityButton !== false,
    isFinalStage: application.isFinalStage || false,
    finalReportStatus: application.finalReportStatus || null,
    hasAppraisalReport: application.hasAppraisalReport || false
  };

  return (
    <tr
      className={`border-b transition-all duration-200 hover:shadow-lg ${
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
    }`}
    >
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
    className="!px-1.5 !py-1 !text-sm"
  />
</td>

      {/* Application Source */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.enquirySource || "N/A"}
        </span>
      </td>

      {/* Send Mail */}
<td className={cellStyle}>
  <div className="flex flex-col items-center gap-1.5">
    <button
      onClick={() => onSendMail(application.userId || application.user_id)}
      disabled={fileLoading && loadingFileName === `mail_${application.id}`}
      className={`flex max-w-full items-center justify-center text-sm px-1.5 py-1 font-medium cursor-pointer rounded-md border transition-all duration-200 hover:scale-105 ${
        fileLoading && loadingFileName === `mail_${application.id}`
          ? "opacity-50 cursor-not-allowed"
          : ""
      } ${
        isDark
          ? "bg-cyan-900/50 border-cyan-700 text-cyan-300 hover:bg-cyan-800"
          : "bg-cyan-100 border-cyan-300 text-cyan-700 hover:bg-cyan-200"
      }`}
    >
      <span className="break-words text-center">
        {fileLoading && loadingFileName === `mail_${application.id}`
          ? "Sending..."
          : `Send Mail${application.mailCounter ? ` (${application.mailCounter})` : ""}`}
      </span>
    </button>

    {application.mailerDate && (
      <div className="flex flex-col items-center gap-1">
        <span
          className={`text-xs font-medium px-1 py-0.5 rounded-md break-words ${
            isDark ? "bg-gray-700 text-gray-200" : "bg-gray-100 text-gray-700"
          }`}
        >
          {formatMailerDate(application.mailerDate)}
        </span>
      </div>
    )}
  </div>
</td>

      {/* Account Aggregator onboarding link */}
      <td className={cellStyle}>
        <button
          type="button"
          onClick={() => onCreateAALink(application)}
          disabled={!application.id || aaLinkLoadingId !== null}
          className={`cursor-pointer rounded border px-2 py-1 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${isDark ? "border-amber-700 bg-amber-900/50 text-amber-200 hover:bg-amber-800" : "border-amber-300 bg-amber-100 text-amber-800 hover:bg-amber-200"}`}
        >
          {aaLinkLoadingId === application.id ? "Creating..." : "AA Link"}
        </button>
      </td>

      <td className={cellStyle}>
        <AAFilesButton applicationId={application.id} customerName={application.name} isDark={isDark} className="!text-sm !px-2" />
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

      {/* Account ID */}
      {/* <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.accountId}
        </span>
      </td> */}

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

      {/* Address */}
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

      {/* Approved Amount */}
      <td className={cellStyle}>
        <div className="flex bg-orange-500 rounded-md p-1 items-center space-x-1">
          <span className="text-xs text-white px-1 py-0.5 rounded">₹</span>
          <span className="text-sm font-medium text-gray-100">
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
          onFileView={onFileView}
          fileLoading={fileLoading}
          loadingFileName={loadingFileName}
        />
      </td>

      {/* Approval Note */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {application.approvalNote || "N/A"}
        </span>
      </td>

      {/* Status */}
      <td className={cellStyle}>
        <span
          className={`text-sm font-semibold ${
            isDark ? "text-orange-400" : "text-orange-600"
          }`}
        >
          {application.loanStatus}
        </span>
      </td>

      {/* Action - FIXED PROP NAMES */}
      <td className={cellStyle}>
        <ActionButton
          enquiry={applicationForButtons}      
          isDark={isDark}
          onVerifyClick={onActionClick}
          sourcePage={sourcePage}
          className="!text-sm whitespace-nowrap"
        />
      </td>

      {/* Appraisal Report -  */}
      <td className={cellStyle}>
        <AppraisalReportButton
          enquiry={applicationForButtons}
          isDark={isDark}
          onFileView={onFileView}
          onCheckClick={onCheckClick}
          sourcePage={sourcePage}
          className="!text-sm whitespace-nowrap"
        />
      </td> 

      {/* Eligibility  */}
      <td className={cellStyle}>
        <EligibilityButton
          enquiry={applicationForButtons}      
          isDark={isDark}
          sourcePage={sourcePage}
          className="!text-sm whitespace-nowrap"
        />
      </td>

      {/* Replace KYC */}
            {/* <td className={cellStyle}>
        <ReplaceKYCButton
          application={applicationForButtons}
          isDark={isDark}
          sourcePage={sourcePage}
        />
      </td> */}
    </tr>
  );
};

export default PendingRow;
