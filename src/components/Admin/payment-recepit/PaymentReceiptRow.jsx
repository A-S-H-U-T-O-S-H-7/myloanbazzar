import React from "react";
import { Calendar, Phone, Mail, CreditCard, Smartphone, CheckCircle, Clock, XCircle } from "lucide-react";

const PaymentReceiptRow = ({ payment, index, isDark, onUpdateClick }) => {
  const getStatusBadge = (status) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED':
      case 'SUCCESS':
      case 'PAID':
        return {
          bg: isDark ? "bg-green-900/60" : "bg-green-100",
          text: isDark ? "text-green-300" : "text-green-700",
          border: isDark ? "border-green-700" : "border-green-300",
          icon: <CheckCircle className="w-3.5 h-3.5" />,
          label: status
        };
      case 'PENDING':
        return {
          bg: isDark ? "bg-yellow-900/60" : "bg-yellow-100",
          text: isDark ? "text-yellow-300" : "text-yellow-700",
          border: isDark ? "border-yellow-700" : "border-yellow-300",
          icon: <Clock className="w-3.5 h-3.5" />,
          label: status
        };
      case 'FAILED':
      case 'REJECTED':
        return {
          bg: isDark ? "bg-red-900/60" : "bg-red-100",
          text: isDark ? "text-red-300" : "text-red-700",
          border: isDark ? "border-red-700" : "border-red-300",
          icon: <XCircle className="w-3.5 h-3.5" />,
          label: status
        };
      default:
        return {
          bg: isDark ? "bg-gray-700" : "bg-gray-100",
          text: isDark ? "text-gray-300" : "text-gray-600",
          border: isDark ? "border-gray-600" : "border-gray-300",
          icon: <Clock className="w-3.5 h-3.5" />,
          label: status || 'UNKNOWN'
        };
    }
  };

  const rowBg = index % 2 === 0
    ? (isDark ? "bg-gray-700/30" : "bg-neutral-200")
    : (isDark ? "bg-gray-800/30" : "bg-neutral-200/60");

  const cellBorder = isDark ? "border-gray-600/80" : "border-gray-400/60";
  const textPrimary = isDark ? "text-gray-100" : "text-gray-900";
  const textSecondary = isDark ? "text-gray-300" : "text-gray-600";
  const textAccent = isDark ? "text-emerald-400" : "text-emerald-600";

  const statusBadge = getStatusBadge(payment.status);
  const isReceived = parseFloat(payment.receivedAmount) > 0;

  return (
    <tr className={`border-b transition-all duration-200 hover:shadow-lg ${
      isDark ? "border-emerald-700 hover:bg-gray-700/50" : "border-emerald-300 hover:bg-neutral-300/70"
    } ${rowBg}`}>
      
      {/* SN */}
      <td className={`px-4 py-4 border-r ${cellBorder}`}>
        <span className={`font-medium text-sm ${textPrimary}`}>{payment.srNo}</span>
      </td>

      {/* Date */}
      <td className={`px-4 py-4 border-r ${cellBorder}`}>
        <div className="flex items-center space-x-2">
          <Calendar className={`w-4 h-4 ${textAccent}`} />
          <span className={`text-sm ${textSecondary}`}>{payment.date || '-'}</span>
        </div>
      </td>

      {/* Loan No */}
      <td className={`px-4 py-4 border-r ${cellBorder}`}>
        <span className={`text-sm font-semibold ${textAccent}`}>{payment.loanNo}</span>
      </td>

      {/* Name */}
      <td className={`px-4 py-4 border-r ${cellBorder}`}>
        <p className={`font-medium text-sm ${textPrimary}`}>{payment.name}</p>
      </td>

      {/* Email */}
      <td className={`px-4 py-4 border-r ${cellBorder}`}>
        <div className="flex items-center space-x-2">
          <Mail className={`w-4 h-4 ${textAccent}`} />
          <span className={`text-xs ${textSecondary} truncate max-w-[180px] block`}>{payment.email}</span>
        </div>
      </td>

      {/* Phone */}
      <td className={`px-4 py-4 border-r ${cellBorder}`}>
        <div className="flex items-center space-x-2">
          <Phone className={`w-4 h-4 ${textAccent}`} />
          <span className={`text-xs font-medium ${textSecondary}`}>{payment.phone}</span>
        </div>
      </td>

      {/* Payment From */}
      <td className={`px-4 py-4 border-r ${cellBorder}`}>
        <div className="flex items-center space-x-2">
          <Smartphone className={`w-4 h-4 ${isDark ? "text-purple-400" : "text-purple-600"}`} />
          <span className={`text-xs ${textSecondary}`}>{payment.paymentFrom || 'N/A'}</span>
        </div>
      </td>

      {/* Outstanding Amount */}
      <td className={`px-4 py-4 border-r ${cellBorder} text-right`}>
        <span className={`text-sm font-semibold ${isDark ? "text-yellow-400" : "text-yellow-600"}`}>
          ₹{payment.outstandingAmount}
        </span>
      </td>

      {/* Payable Amount */}
      <td className={`px-4 py-4 border-r ${cellBorder} text-right`}>
        <span className={`text-sm font-semibold ${isDark ? "text-blue-400" : "text-blue-600"}`}>
          ₹{payment.payableAmount}
        </span>
      </td>

      {/* Received Amount */}
      <td className={`px-4 py-4 border-r ${cellBorder} text-right`}>
        <div className="flex items-center justify-end space-x-1.5">
          {isReceived && (
            <CheckCircle className={`w-4 h-4 ${isDark ? "text-green-400" : "text-green-600"}`} />
          )}
          <span className={`text-sm font-semibold ${
            isReceived
              ? isDark ? "text-green-400" : "text-green-600"
              : isDark ? "text-gray-500" : "text-gray-400"
          }`}>
            {isReceived ? `₹${payment.receivedAmount}` : "-"}
          </span>
        </div>
      </td>

      {/* Bank Reference */}
      <td className={`px-4 py-4 border-r ${cellBorder}`}>
        <div className="flex items-center space-x-2">
          <CreditCard className={`w-4 h-4 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
          <span className={`text-xs ${textSecondary}`}>{payment.bankReference || '-'}</span>
        </div>
      </td>

      {/* Status */}
      <td className={`px-4 py-4 border-r ${cellBorder}`}>
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${statusBadge.bg} ${statusBadge.text} ${statusBadge.border}`}>
          {statusBadge.icon}
          {statusBadge.label}
        </span>
      </td>

      {/* Commission */}
      <td className={`px-4 py-4 border-r ${cellBorder} text-right`}>
        <span className={`text-sm ${textSecondary}`}>
          {parseFloat(payment.commission) > 0 ? `₹${payment.commission}` : '-'}
        </span>
      </td>

      {/* Action */}
      <td className="px-4 py-4">
        <button
          onClick={() => onUpdateClick(payment)}
          className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all duration-200 hover:scale-105 ${
            isDark
              ? "bg-emerald-900/50 hover:bg-emerald-800 text-emerald-300 border border-emerald-600/50"
              : "bg-emerald-100 hover:bg-emerald-200 text-emerald-700 border border-emerald-300"
          }`}
        >
          Update
        </button>
      </td>
    </tr>
  );
};

export default PaymentReceiptRow;