import React from "react";
import {
  Phone,
  Mail,
  CreditCard,
  Info
} from "lucide-react";
import CallButton from "../call/CallButton";
import CustomerBalanceButton from "./CustomerBalanceButton";
import LegalStatusButton from "./LegalStatusButton";
import { useRouter } from "next/navigation";

const OverdueApplicantListRow = ({
  applicant,
  index,
  isDark,
  onAdjustment,
  onRenew,
  onSendNotice,
  onNoticeInfo,
  onOverdueAmountClick,
  onView,
  onChargeICICI,
  onSREAssign
}) => {
  const router = useRouter();

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <tr
      className={`border-b transition-all duration-200 hover:shadow-lg ${isDark
        ? "border-emerald-700 hover:bg-gray-700/50"
        : "border-emerald-300 hover:bg-neutral-300/70"} 
        
        ${index % 2 === 0
    ? (isDark
        ? "bg-gray-700/30"
        : "bg-neutral-200")
    : (isDark
        ? "bg-gray-800/30"
        : "bg-neutral-200/60")
    }`}
    >
      {/* SN */}
      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        <span
          className={`font-medium ${isDark
            ? "text-gray-100"
            : "text-black"}`}
        >
          {applicant.srNo}
        </span>
      </td>

      {/* Call */}
      <td className={`text-md px-2 border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
  <CallButton
    applicant={applicant}
    isDark={isDark}
    size="small"
    variant="default"
    className="px-2 py-2 rounded-md text-sm font-semibold border transition-all duration-200 hover:scale-105"
  />
</td>

      {/* Loan No */}
      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
  <button
    onClick={() => {
      if (applicant.dueDate && applicant.dueDate !== 'N/A' && applicant.dueDate !== null ) {
        router.push(`/crm/statement-of-account?id=${applicant.application_id}`);
      }
    }}
    className={`flex items-center space-x-2 text-sm transition-colors duration-200 ${
      applicant.dueDate && applicant.dueDate !== 'N/A'
        ? 'underline cursor-pointer'
        : 'no-underline cursor-default'
    } ${
      applicant.dueDate && applicant.dueDate !== 'N/A'
        ? (isDark
            ? "text-emerald-400 hover:text-emerald-300"
            : "text-emerald-600 hover:text-emerald-800")
        : (isDark
            ? "text-gray-400"
            : "text-gray-500")
    }`}
    disabled={!(applicant.dueDate && applicant.dueDate !== 'N/A')}
  >
    <span className="font-semibold">
      {applicant.loanNo}
    </span>
  </button>
</td>



      {/* Total Applications */}
      <td className={`px-2 py-4 text-center border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        <span className={`text-base font-bold ${isDark ? "text-orange-400" : "text-orange-600"}`}>
          {applicant.total_applications}
        </span>
      </td>

      {/* Due Date */}
      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        <div className="flex items-center space-x-2">
          <span
            className={`text-sm font-medium ${isDark
              ? "text-gray-200"
              : "text-gray-800"}`}
          >
            {applicant.dueDate}
          </span>
        </div>
      </td>

      {/* Name */}
      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        <div className="flex items-center space-x-3">
          <p
            className={`font-medium text-sm ${isDark
              ? "text-gray-100"
              : "text-gray-900"}`}
          >
            {applicant.name}
          </p>
        </div>
      </td>

      {/* Phone No */}
      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        <div className="flex items-center space-x-2">
          <span
            className={`text-sm font-medium ${isDark
              ? "text-gray-200"
              : "text-gray-700"}`}
          >
            {applicant.phoneNo}
          </span>
        </div>
      </td>

      {/* E-mail */}
      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        <div className="flex items-center space-x-2">
          <Mail
            className={`w-4 h-4 ${isDark
              ? "text-emerald-400"
              : "text-emerald-600"}`}
          />
          <span
            className={`text-sm ${isDark
              ? "text-gray-300"
              : "text-gray-600"}`}
          >
            {applicant.email}
          </span>
        </div>
      </td>

      {/* Adjustment */}
      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        <button
          onClick={() => onAdjustment(applicant)}
          className={`px-3 py-1 cursor-pointer rounded-lg font-medium transition-all duration-200 text-sm ${
            isDark
              ? "bg-pink-900/50 hover:bg-pink-800 text-pink-300 border border-pink-700"
              : "bg-pink-100 hover:bg-pink-200 text-pink-700 border border-pink-200"
          }`}
        >
          Adjustment
        </button>
      </td>

      {/* Balance */}
      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        <div className="flex items-center space-x-2">
          <span
            className={`text-sm font-bold ${isDark
              ? "text-gray-100"
              : "text-gray-900"}`}
          >
            {formatCurrency(applicant.balance)}
          </span>
        </div>
      </td>

      {/* Overdue Amt */}
      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        {(() => {
          const today = new Date();
          
          const dateParts = applicant.dueDate.split('-');
          const formattedDate = `${dateParts[1]}/${dateParts[0]}/${dateParts[2]}`;
          const dueDate = new Date(formattedDate);
          
          const daysDiff = Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24));
          
          if (daysDiff >= 0 && daysDiff <= 3) {
            return (
              <button
                onClick={() => onRenew(applicant)}
                className={`px-3 py-1 rounded-lg font-bold transition-all duration-200 text-sm ${
                  isDark
                    ? " text-green-500 "
                    : " text-green-500"
                }`}
              >
                Renew
              </button>
            );
          }
          else {
            return (
              <button
                onClick={() => onOverdueAmountClick(applicant)}
                className={`px-2 py-1 rounded-md  text-sm font-bold cursor-pointer transition-all duration-200 hover:opacity-80 ${
                  applicant.overdueAmt > applicant.balance
                    ? isDark
                      ? "bg-red-900/50 text-red-300 hover:bg-red-800"
                      : "bg-gradient-to-br from-red-400 to-rose-600 text-red-50 hover:bg-gradient-to-br hover:from-red-500 hover:to-rose-700"
                    : isDark 
                    ? "bg-orange-900/50 text-orange-300 hover:bg-orange-800"
                      : "bg-gradient-to-br from-amber-400 to-orange-600 text-orange-50 hover:bg-gradient-to-br hover:from-amber-500 hover:to-orange-700"
                    }`}
              >
                {formatCurrency(applicant.overdueAmt)}
              </button>
            );
          }
        })()}
      </td>

      

      {/* View */}
      <td className={`px-2 py-4 text-center border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        <button
          onClick={() => onView(applicant)}
          className={`px-3 py-1 cursor-pointer rounded-md font-medium transition-all duration-200 text-sm ${
            isDark
              ? "bg-gradient-to-r from-purple-300 to-purple-400 hover:bg-purple-800 text-purple-900 border border-purple-700"
              : "bg-gradient-to-r from-purple-200 to-purple-300 hover:bg-purple-200 text-purple-700 border border-purple-200"
          }`}
        >
          View
        </button> 
      </td>

      {/* Charge Amount */}
      <td className={`px-2 py-4 text-center border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        <button
          onClick={() => onChargeICICI(applicant)}
          className={`px-3 py-1 cursor-pointer rounded-md font-medium transition-all duration-200 text-sm ${
            isDark
              ? "bg-gradient-to-r from-indigo-300 to-indigo-400 hover:bg-indigo-800 text-indigo-900 border border-indigo-700"
              : "bg-gradient-to-r from-indigo-200 to-indigo-300 hover:bg-indigo-200 text-indigo-700 border border-indigo-200"
          }`}
        >
          Schedule
        </button>
      </td>

      {/* Bank Balance */}
      <td className={`px-2 py-4 text-center border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        <CustomerBalanceButton
          applicationId={applicant.application_id}
          customerName={applicant.name}
          isDark={isDark}
        />
      </td>

      {/* SRE Assign */}
<td className={`px-2 text-center py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
  <button
    onClick={() => applicant.assign_status !== 1 && onSREAssign(applicant)}
    disabled={applicant.assign_status === 1}
    className={`px-3 py-1 rounded-lg font-medium transition-all duration-200 text-sm ${
      applicant.assign_status === 1
        ? isDark
          ? "bg-gray-300 text-gray-700 border border-gray-600 cursor-not-allowed opacity-60"
          : "bg-gray-700 text-gray-100 border border-gray-200 cursor-not-allowed opacity-60"
        : isDark
          ? "bg-teal-900/50 hover:bg-teal-800 text-teal-300 border border-teal-700 cursor-pointer"
          : "bg-teal-100 hover:bg-teal-200 text-teal-700 border border-teal-200 cursor-pointer"
    }`}
  >
    {applicant.assign_status === 1 ? "Assigned" : "Assign"}
  </button>
</td>


      {/* SRE Assign Date */}
     <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
  <div className="flex items-center justify-center  space-x-2">
    <span className={`text-sm font-medium ${isDark ? "text-gray-200" : "text-gray-700"}`}>
      {(() => {
        if (!applicant.assign_date) return "N/A";
        try {
          // assign_date format: "02/18/2026 06:11:45 PM"
          const [datePart, timePart, meridiem] = applicant.assign_date.split(" ");
          const [month, day, year] = datePart.split("/");
          const [hours, minutes] = timePart.split(":");
          return `${day}/${month}/${year} ${hours}:${minutes} ${meridiem}`;
        } catch {
          return applicant.assign_date || "N/A";
        }
      })()}
    </span>
  </div>
</td>

{/* Send Notice */}
      <td className={`px-2 py-4 text-center border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => onSendNotice && onSendNotice(applicant)}
            className={`px-3 py-1 cursor-pointer rounded-md font-medium transition-all duration-200 text-sm ${
              isDark
                ? "bg-gradient-to-r from-sky-300 to-cyan-400 hover:bg-cyan-800 text-cyan-900 border border-cyan-700"
                : "bg-gradient-to-r from-sky-200 to-cyan-300 hover:bg-cyan-200 text-cyan-700 border border-cyan-200"
            }`}
          >
            Send
          </button>
          <button
            type="button"
            onClick={() => onNoticeInfo(applicant)}
            aria-label={`View demand notice details for ${applicant.name}`}
            title="View demand notice details"
            className={`p-1 rounded-full cursor-pointer transition-colors ${isDark ? "text-sky-300 hover:bg-gray-700" : "text-sky-700 hover:bg-sky-100"}`}
          >
            <Info size={18} aria-hidden="true" />
          </button>
        </div>
      </td>

      {/* Legal status */}
      <td className={`px-2 py-4 text-center border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`}>
        <div className="flex flex-col items-center gap-1">
          <span className={`text-sm font-medium ${isDark ? "text-gray-200" : "text-gray-800"}`}>
            {applicant.status}
          </span>
          <LegalStatusButton
            applicationId={applicant.application_id}
            customerName={applicant.name}
            loanNo={applicant.loanNo}
            isDark={isDark}
          />
        </div>
      </td>

    </tr>
  );
};

export default OverdueApplicantListRow;
