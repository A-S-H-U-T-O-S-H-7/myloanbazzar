// components/agent-reports/AgentReportRow.jsx
"use client";
import React from "react";
import { User, Phone, Mail, Calendar, CreditCard, UserCheck, Clock, Users } from "lucide-react";

const AgentReportRow = ({ report, index, isDark }) => {
  const cellBase = "px-2 py-4 text-center border-r";
  const cellBorder = isDark ? "border-gray-600/80" : "border-gray-400/60";
  const cellStyle = `${cellBase} ${cellBorder}`;
  
  const textPrimary = isDark ? "text-gray-100" : "text-black";
  const textSecondary = isDark ? "text-gray-200" : "text-gray-800";

  const getStatusBadge = (status, color) => {
    const colors = {
      yellow: { bg: isDark ? "bg-yellow-900/50" : "bg-yellow-100", text: isDark ? "text-yellow-300" : "text-yellow-700" },
      blue: { bg: isDark ? "bg-blue-900/50" : "bg-blue-100", text: isDark ? "text-blue-300" : "text-blue-700" },
      orange: { bg: isDark ? "bg-orange-900/50" : "bg-orange-100", text: isDark ? "text-orange-300" : "text-orange-700" },
      green: { bg: isDark ? "bg-green-900/50" : "bg-green-100", text: isDark ? "text-green-300" : "text-green-700" },
      red: { bg: isDark ? "bg-red-900/50" : "bg-red-100", text: isDark ? "text-red-300" : "text-red-700" },
      purple: { bg: isDark ? "bg-purple-900/50" : "bg-purple-100", text: isDark ? "text-purple-300" : "text-purple-700" },
      indigo: { bg: isDark ? "bg-indigo-900/50" : "bg-indigo-100", text: isDark ? "text-indigo-300" : "text-indigo-700" },
      pink: { bg: isDark ? "bg-pink-900/50" : "bg-pink-100", text: isDark ? "text-pink-300" : "text-pink-700" },
      gray: { bg: isDark ? "bg-gray-700/50" : "bg-gray-200", text: isDark ? "text-gray-300" : "text-gray-600" }
    };
    const style = colors[color] || colors.gray;
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${style.bg} ${style.text}`}>
        {status}
      </span>
    );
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

      {/* CRN No */}
      <td className={cellStyle}>
        <span className={`font-semibold text-sm ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
          {report.crnNo}
        </span>
      </td>

      {/* Name */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center gap-2">
          <User className={`w-3.5 h-3.5 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
          <span className={`font-medium text-sm ${textPrimary}`}>
            {report.name}
          </span>
        </div>
      </td>

      {/* Phone */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center gap-2">
          <Phone className={`w-3.5 h-3.5 ${isDark ? "text-green-400" : "text-green-600"}`} />
          <span className={`text-sm ${textSecondary}`}>
            {report.phone}
          </span>
        </div>
      </td>

      {/* Email */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center gap-2">
          <Mail className={`w-3.5 h-3.5 ${isDark ? "text-purple-400" : "text-purple-600"}`} />
          <span className={`text-sm ${textSecondary} `}>
            {report.email}
          </span>
        </div>
      </td>

      {/* Applied Amount */}
      <td className={cellStyle}>
        <span className={`text-sm font-bold ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
          {report.formattedAmount}
        </span>
      </td>

      {/* ROI */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {report.roi}%
        </span>
      </td>

      {/* Tenure */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {report.tenure} days
        </span>
      </td>

      {/* Status */}
      <td className={cellStyle}>
        {getStatusBadge(report.statusLabel, report.statusColor)}
      </td>

      {/* Agent */}
      <td className={cellStyle}>
        <div className="flex flex-col items-center">
          <span className={`text-sm font-medium ${textPrimary}`}>
            {report.agentName}
          </span>
          <span className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            ID: {report.agentId}
          </span>
        </div>
      </td>

      {/* Assigned By */}
      <td className={cellStyle}>
        <div className="flex flex-col items-center">
          <span className={`text-sm ${textSecondary}`}>
            {report.assignedByName}
          </span>
          <span className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            ID: {report.assignedById}
          </span>
        </div>
      </td>

      {/* Assigned Date */}
      <td className={cellStyle}>
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2">
            <Calendar className={`w-3.5 h-3.5 ${isDark ? "text-orange-400" : "text-orange-600"}`} />
            <span className={`text-sm ${textSecondary}`}>
              {formatDate(report.assignedDate)}
            </span>
          </div>
          {report.statusDate && report.statusDate !== 'N/A' && (
            <span className={`text-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}>
              Status: {report.statusDate} {report.statusTime}
            </span>
          )}
        </div>
      </td>
    </tr>
  );
};

export default AgentReportRow;