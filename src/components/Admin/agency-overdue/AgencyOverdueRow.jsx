import React from "react";
import { DivideIcon, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import CallButton from "../call/CallButton";

const AgencyOverdueRow = ({ applicant, index, isDark, onOverdueAmountClick, onView }) => {
  const router = useRouter();

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(amount || 0);
  };

  return (
    <tr
      className={`border-b transition-all duration-200 hover:shadow-lg ${
        isDark ? "border-emerald-700 hover:bg-gray-700/50" : "border-emerald-300 hover:bg-emerald-50/50"
      } ${index % 2 === 0 ? (isDark ? "bg-gray-700/30" : "bg-gray-50") : ""}`}
    >
      <td className={`px-2 py-4 border-r text-center ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <span className={`font-medium ${isDark ? "text-gray-100" : "text-gray-900"}`}>{applicant.srNo}</span>
      </td>

      <td className={`text-md px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <CallButton
          applicant={applicant}
          isDark={isDark}
          size="small"
          variant="default"
          className="px-2 py-2 rounded-md text-sm font-semibold border transition-all duration-200 hover:scale-105"
        />
      </td>

      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <div
          
          
        >
          <span className="flex items-center space-x-2 text-sm transition-colors font-semibold">{applicant.loanNo}</span>
        </div>
      </td>

      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <span className={`text-sm font-medium ${isDark ? "text-gray-200" : "text-gray-800"}`}>
          {applicant.dueDate}
        </span>
      </td>

      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <p className={`font-medium text-sm ${isDark ? "text-gray-100" : "text-gray-900"}`}>{applicant.name}</p>
      </td>

      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <span className={`text-sm font-medium ${isDark ? "text-gray-200" : "text-gray-700"}`}>
          {applicant.phoneNo}
        </span>
      </td>

      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <div className="flex items-center space-x-2">
          <Mail className={`w-4 h-4 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
          <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}>{applicant.email}</span>
        </div>
      </td>

      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <span className={`text-sm font-bold ${isDark ? "text-gray-100" : "text-gray-900"}`}>
          {formatCurrency(applicant.balance)}
        </span>
      </td>

      <td className={`px-2 py-4 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <button
          onClick={() => onOverdueAmountClick(applicant)}
          className={`px-2 py-1 rounded-md text-sm font-bold cursor-pointer transition-all duration-200 hover:opacity-80 ${
            applicant.overdueAmt > applicant.balance
              ? isDark
                ? "bg-red-900/50 text-red-300 hover:bg-red-800"
                : "bg-gradient-to-br from-red-400 to-rose-600 text-red-50 hover:from-red-500 hover:to-rose-700"
              : isDark
                ? "bg-orange-900/50 text-orange-300 hover:bg-orange-800"
                : "bg-gradient-to-br from-amber-400 to-orange-600 text-orange-50 hover:from-amber-500 hover:to-orange-700"
          }`}
        >
          {formatCurrency(applicant.overdueAmt)}
        </button>
      </td>

      <td className={`px-2 py-4 text-center ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <button
          onClick={() => onView(applicant)}
          className={`px-3 py-1 cursor-pointer rounded-md font-medium transition-all duration-200 text-sm ${
            isDark
              ? "bg-gradient-to-r from-purple-300 to-purple-400 text-purple-900 border border-purple-700"
              : "bg-gradient-to-r from-purple-200 to-purple-300 text-purple-700 border border-purple-200"
          }`}
        >
          View
        </button>
      </td>
    </tr>
  );
};

export default AgencyOverdueRow;
