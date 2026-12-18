"use client";
import React from "react";
import { Eye, Calendar, CreditCard, User, Phone, Mail, Clock } from "lucide-react";
import CallButton from "../call/CallButton";

const EmandateRow = ({ item, index, isDark, onViewDetails }) => {
  const cellBase = "px-2 py-4 text-center border-r";
  const cellBorder = isDark ? "border-gray-600/80" : "border-gray-400/60";
  const cellStyle = `${cellBase} ${cellBorder}`;
  
  const textPrimary = isDark ? "text-gray-100" : "text-black";
  const textSecondary = isDark ? "text-gray-200" : "text-gray-800";
  const textAccent = isDark ? "text-emerald-400" : "text-emerald-700";
  
  const iconAccent = `w-4 h-4 ${textAccent}`;

  const formatCurrency = (amount) => {
    const num = parseFloat(amount || 0);
    return `₹${num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    } catch {
      return dateString;
    }
  };

  const getStatusBadge = (status) => {
    const isClosed = status === 13;
    
    const colorClasses = isClosed 
      ? (isDark ? 'bg-red-900/50 text-red-300 border-red-700' : 'bg-red-100 text-red-800 border-red-200')
      : (isDark ? 'bg-green-900/50 text-green-300 border-green-700' : 'bg-green-100 text-green-800 border-green-200');

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${colorClasses}`}>
        {isClosed ? 'Closed' : 'Active'}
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
      {/* SN */}
      <td className={cellStyle}>
        <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mx-auto ${
          isDark
            ? "bg-emerald-900/50 text-emerald-300"
            : "bg-emerald-100 text-emerald-700"
        }`}>
          {item.sn}
        </span>
      </td>

      {/* Loan No */}
      <td className={cellStyle}>
        <span className={`text-sm font-semibold flex items-center justify-center gap-2 ${textPrimary}`}>
          <CreditCard className={iconAccent} />
          {item.loanNo}
        </span>
      </td>

      {/* Customer Name */}
      <td className={cellStyle}>
        <span className={`text-sm font-medium flex items-center justify-center gap-2 ${textPrimary}`}>
          <User className={iconAccent} />
          {item.name}
        </span>
      </td>

      {/* Phone with Call Button */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center gap-2">
          
          <CallButton
            applicant={item}
            isDark={isDark}
            size="small"
            variant="default"
            className="px-2 py-1 rounded-md text-xs font-semibold border transition-all duration-200 hover:scale-105"
          />
          <span className={`text-sm ${textSecondary}`}>
            {item.phone}
          </span>
        </div>
      </td>

      {/* Email */}
      <td className={cellStyle}>
        <span className={`text-sm flex items-center justify-center gap-2 ${textSecondary} break-all`}>
          <Mail className={iconAccent} />
          {item.email || 'N/A'}
        </span>
      </td>

      {/* Approved Amount */}
      <td className={cellStyle}>
        <span className={`text-sm font-semibold ${textAccent}`}>
          {formatCurrency(item.approvedAmount)}
        </span>
      </td>

      {/* ROI */}
      <td className={cellStyle}>
        <span className={`text-sm font-medium ${textSecondary}`}>
          {item.roi || 'N/A'}
        </span>
      </td>

      {/* Tenure in Days */}
      <td className={cellStyle}>
        <span className={`text-sm font-medium flex items-center justify-center gap-1 ${textSecondary}`}>
          <Clock className="w-3 h-3" />
          {item.tenure || 'N/A'} days
        </span>
      </td>

      {/* Disbursed Amount */}
      <td className={cellStyle}>
        <span className={`text-sm font-semibold ${isDark ? "text-green-400" : "text-green-700"}`}>
          {formatCurrency(item.disburseAmount)}
        </span>
      </td>

      {/* Transaction Date (Disburse Date) */}
      <td className={cellStyle}>
        <span className={`text-sm flex items-center justify-center gap-2 ${textSecondary}`}>
          <Calendar className={iconAccent} />
          {formatDate(item.transactionDate)}
        </span>
      </td>

      {/* Due Date - Highlighted */}
      <td className={cellStyle}>
        <span className={`text-sm font-medium flex items-center justify-center gap-2 px-2 py-1 rounded-md ${
          isDark 
            ? "bg-yellow-900/30 text-yellow-300 border border-yellow-700" 
            : "bg-yellow-100 text-yellow-700 border border-yellow-300"
        }`}>
          <Calendar className="w-3 h-3" />
          {formatDate(item.dueDate)}
        </span>
      </td>

      {/* Loan Status */}
      <td className={cellStyle}>
        {getStatusBadge(item.loanStatus)}
      </td>

      {/* Actions */}
      <td className="px-2 py-4 text-center">
        <button
          onClick={() => onViewDetails(item)}
          className={`p-2 cursor-pointer rounded-lg transition-all duration-200 hover:scale-105 ${
            isDark
              ? "bg-purple-900/50 text-purple-300 border border-purple-700 hover:bg-purple-800"
              : "bg-purple-100 text-purple-800 border border-purple-200 hover:bg-purple-200"
          }`}
          title="View Full Details"
        >
          <Eye className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );
};

export default EmandateRow;