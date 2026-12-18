// app/crm/rcs-messages/RCSMessagesRow.jsx
"use client";
import React from "react";
import { Eye } from "lucide-react";
import { getStatusColor, getStatusIcon } from "@/lib/services/RCSServices";

const RCSMessagesRow = ({ item, index, isDark, onViewVariables }) => {
  const statusColor = getStatusColor(item.status, isDark);
  const statusIcon = getStatusIcon(item.status);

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
      }`}
    >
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

      {/* User Name */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <span
          className={`text-sm font-medium ${
            isDark ? "text-gray-200" : "text-gray-800"
          }`}
        >
          {item.userName}
        </span>
      </td>

      {/* User Phone */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <span
          className={`text-sm font-mono ${
            isDark ? "text-gray-200" : "text-gray-800"
          }`}
        >
          {item.userPhone}
        </span>
      </td>

      {/* Channel */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <span
          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
            isDark
              ? "bg-purple-900/50 text-purple-300 border border-purple-700"
              : "bg-purple-100 text-purple-800 border border-purple-200"
          }`}
        >
          {item.channel}
        </span>
      </td>

      {/* Message Type */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <span
          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
            isDark
              ? "bg-blue-900/50 text-blue-300 border border-blue-700"
              : "bg-blue-100 text-blue-800 border border-blue-200"
          }`}
        >
          {item.messageType}
        </span>
      </td>

      {/* Template Name */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <span
          className={`text-sm ${
            isDark ? "text-gray-300" : "text-gray-700"
          }`}
        >
          {item.templateName}
        </span>
      </td>

      {/* Variables - Click to View */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <button
          onClick={() => onViewVariables(item)}
          className={`inline-flex cursor-pointer items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
            isDark
              ? "bg-gray-700 hover:bg-gray-600 text-emerald-400 border border-gray-600"
              : "bg-gray-100 hover:bg-gray-200 text-emerald-600 border border-gray-300"
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          View Variables
        </button>
      </td>

      {/* Status */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <div className={`inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold border ${statusColor}`}>
          <span className="mr-1.5">{statusIcon}</span>
          <span className="capitalize">{item.status}</span>
        </div>
      </td>

      {/* Sent At */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
          {item.sentAt}
        </span>
      </td>

      {/* Delivered At */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
          {item.deliveredAt}
        </span>
      </td>

      {/* Read At */}
      <td
        className={`px-3 py-3 border-r ${
          isDark ? "border-gray-600/80" : "border-gray-300/90"
        }`}
      >
        <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
          {item.readAt}
        </span>
      </td>

      {/* Message Created At */}
      <td className={`px-3 py-3 ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
          {item.messageCreatedAt}
        </span>
      </td>
    </tr>
  );
};

export default RCSMessagesRow;