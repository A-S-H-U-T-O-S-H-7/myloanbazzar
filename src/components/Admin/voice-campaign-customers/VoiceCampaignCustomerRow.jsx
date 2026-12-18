// components/voice-campaign-customers/VoiceCampaignCustomerRow.jsx
"use client";
import React from "react";
import { Calendar, Phone, User, CreditCard, Clock, Eye, Tag } from "lucide-react";

const VoiceCampaignCustomerRow = ({
  customer,
  index,
  isDark,
  onView,
}) => {
  // Common cell styles
  const cellBase = "px-2 py-4 text-center border-r";
  const cellBorder = isDark ? "border-gray-600/80" : "border-gray-400/60";
  const cellStyle = `${cellBase} ${cellBorder}`;
  
  // Text styles
  const textPrimary = isDark ? "text-gray-100" : "text-black";
  const textSecondary = isDark ? "text-gray-200" : "text-gray-800";
  const textAccent = isDark ? "text-emerald-400" : "text-emerald-700";

  const getPaymentStatusBadge = (status) => {
    const statusConfig = {
      bounced: {
        bg: isDark ? "bg-red-900/50" : "bg-red-100",
        text: isDark ? "text-red-300" : "text-red-700",
        icon: "❌"
      },
      pending: {
        bg: isDark ? "bg-yellow-900/50" : "bg-yellow-100",
        text: isDark ? "text-yellow-300" : "text-yellow-700",
        icon: "⏳"
      },
      partial: {
        bg: isDark ? "bg-blue-900/50" : "bg-blue-100",
        text: isDark ? "text-blue-300" : "text-blue-700",
        icon: "🔄"
      },
      paid: {
        bg: isDark ? "bg-green-900/50" : "bg-green-100",
        text: isDark ? "text-green-300" : "text-green-700",
        icon: "✅"
      },
      received: {
        bg: isDark ? "bg-purple-900/50" : "bg-purple-100",
        text: isDark ? "text-purple-300" : "text-purple-700",
        icon: "📥"
      }
    };

    const config = statusConfig[status?.toLowerCase()] || statusConfig.pending;
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
        <span>{config.icon}</span>
        {status || 'Pending'}
      </span>
    );
  };

  return (
    <tr
      className={`border-b transition-all duration-200 hover:shadow-lg ${
        isDark
          ? "border-emerald-700 hover:bg-gray-700/50"
          : "border-emerald-300 hover:bg-neutral-300/70"
      } ${
        index % 2 === 0
          ? (isDark ? "bg-gray-700/30" : "bg-neutral-200")
          : (isDark ? "bg-gray-800/30" : "bg-neutral-200/60")
      }`}
    >
      {/* SR No */}
      <td className={cellStyle}>
        <span className={`font-medium ${textPrimary}`}>
          {index + 1}
        </span>
      </td>

      {/* Customer Name */}
      <td className={cellStyle}>
        <div className="flex flex-col items-center">
          <span className={`font-medium text-sm ${textPrimary}`}>
            {customer.fullName}
          </span>
          <span className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            ID: {customer.id}
          </span>
        </div>
      </td>

      {/* Phone */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-2">
          <Phone className={`w-3.5 h-3.5 ${textAccent}`} />
          <span className={`text-sm font-medium ${textSecondary}`}>
            {customer.phoneNumber}
          </span>
        </div>
      </td>

      {/* Loan ID */}
      <td className={cellStyle}>
        <span className={`text-sm font-medium ${textSecondary}`}>
          {customer.loanId || 'N/A'}
        </span>
      </td>

      {/* Campaign ID */}
      <td className={cellStyle}>
        <span className={`text-sm font-medium ${textSecondary}`}>
          {customer.campaignId || 'N/A'}
        </span>
      </td>

      {/* Language */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-2">
          <Tag className={`w-3.5 h-3.5 ${textAccent}`} />
          <span className={`text-sm ${textSecondary}`}>
            {customer.language}
          </span>
        </div>
      </td>

      {/* Loan Amount */}
      <td className={cellStyle}>
        <span className={`text-sm font-semibold ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
          {customer.formattedLoanAmount}
        </span>
      </td>

      {/* EMI Amount */}
      <td className={cellStyle}>
        <span className={`text-sm font-semibold ${isDark ? "text-blue-400" : "text-blue-700"}`}>
          {customer.formattedEmiAmount}
        </span>
      </td>

      {/* EMI Due Date */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-2">
          <Calendar className={`w-3.5 h-3.5 ${textAccent}`} />
          <span className={`text-sm ${textSecondary}`}>
            {customer.formattedEmiDueDate}
          </span>
        </div>
      </td>

      {/* Total Overdue */}
      <td className={cellStyle}>
        <span className={`text-sm font-semibold ${isDark ? "text-red-400" : "text-red-700"}`}>
          {customer.formattedTotalOverdue}
        </span>
      </td>

      {/* Payment Status */}
      <td className={cellStyle}>
        {getPaymentStatusBadge(customer.paymentStatus)}
      </td>

      {/* Created At */}
      <td className={cellStyle}>
        <div className="flex flex-col items-center">
          <div className="flex items-center space-x-2">
            <Clock className={`w-3.5 h-3.5 ${textAccent}`} />
            <span className={`text-sm ${textSecondary}`}>
              {customer.formattedCreatedAt}
            </span>
          </div>
        </div>
      </td>

      {/* Actions - Only View button */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center">
          <button
            onClick={() => onView(customer)}
            className={`p-2 rounded-lg transition-all duration-200 hover:scale-110 ${
              isDark
                ? "bg-blue-900/50 hover:bg-blue-800 text-blue-300"
                : "bg-blue-100 hover:bg-blue-200 text-blue-700"
            }`}
            title="View Customer"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default VoiceCampaignCustomerRow;
