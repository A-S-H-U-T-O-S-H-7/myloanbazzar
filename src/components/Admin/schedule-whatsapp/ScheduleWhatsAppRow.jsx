// app/crm/schedule-whatsapp/ScheduleWhatsAppRow.jsx
"use client";
import React from "react";

const ScheduleWhatsAppRow = ({ 
  item, 
  index, 
  isDark, 
  isSelected, 
  onSelect,
  onViewDetails 
}) => {
  return (
    <tr
      className={`border-b transition-all duration-200 hover:shadow-lg ${
        isDark
          ? "border-emerald-700 hover:bg-gray-700/50"
          : "border-emerald-300 hover:bg-neutral-300/70"
      } ${
        index % 2 === 0
          ? isDark
            ? "bg-gray-700/30"
            : "bg-neutral-200"
          : isDark
            ? "bg-gray-800/30"
            : "bg-neutral-200/60"
      } ${isSelected ? (isDark ? "bg-emerald-900/30" : "bg-emerald-100/50") : ""}`}
    >
      {/* Checkbox */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(item.id)}
          className={`w-4 h-4 rounded cursor-pointer ${
            isDark
              ? "bg-gray-700 border-gray-600 text-emerald-500 focus:ring-emerald-500"
              : "bg-white border-gray-300 text-emerald-600 focus:ring-emerald-500"
          }`}
        />
      </td>

      {/* SN */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
            isDark ? "text-white" : "text-black"
          }`}
        >
          {item.sn}
        </div>
      </td>

      {/* Application ID */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <span
          className={`text-sm font-mono font-semibold ${
            isDark ? "text-blue-400" : "text-blue-600"
          }`}
        >
          #{item.applicationId}
        </span>
      </td>

      {/* Transaction Date */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
          {item.transactionDate}
        </span>
      </td>

      {/* Due Date */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <span className={`text-sm font-medium ${isDark ? "text-yellow-400" : "text-yellow-600"}`}>
          {item.dueDate}
        </span>
      </td>

      {/* User Name */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <span className={`text-sm font-medium ${isDark ? "text-gray-200" : "text-gray-800"}`}>
          {item.userName}
        </span>
      </td>

      {/* User Phone */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <span className={`text-sm font-mono ${isDark ? "text-gray-200" : "text-gray-800"}`}>
          {item.userPhone}
        </span>
      </td>

      {/* Approved Amount */}
      <td className={`px-3 py-3 ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <span className={`text-sm font-bold ${isDark ? "text-green-400" : "text-green-600"}`}>
          {item.approvedAmountFormatted}
        </span>
      </td>
    </tr>
  );
};

export default ScheduleWhatsAppRow;