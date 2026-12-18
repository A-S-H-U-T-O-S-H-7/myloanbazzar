// components/calls/ManageCallsRow.jsx
"use client";
import React from "react";
import { Calendar, Clock, AlertCircle, CheckCircle, User } from "lucide-react";
import CRNLink from "../CRNLink";
import CallButton from "../call/CallButton";
import toast from "react-hot-toast";

const ManageCallsRow = ({
  call,
  index,
  isDark,
}) => {
  // Common cell styles
  const cellBase = "px-2 py-4 text-center border-r";
  const cellBorder = isDark ? "border-gray-600/80" : "border-gray-400/60";
  const cellStyle = `${cellBase} ${cellBorder}`;
  
  // Text styles
  const textPrimary = isDark ? "text-gray-100" : "text-black";
  const textSecondary = isDark ? "text-gray-200" : "text-gray-800";
  const textAccent = isDark ? "text-emerald-400" : "text-emerald-700";
  
  // Icon styles
  const iconAccent = `w-4 h-4 ${textAccent}`;

  const getStatusBadge = (isOverdue) => {
    if (isOverdue) {
      return (
        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
          isDark ? "bg-red-900/50 text-red-300" : "bg-red-100 text-red-700"
        }`}>
          <AlertCircle className="w-3 h-3" />
          Overdue
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
        isDark ? "bg-green-900/50 text-green-300" : "bg-green-100 text-green-700"
      }`}>
        <CheckCircle className="w-3 h-3" />
        Pending
      </span>
    );
  };

  // Create applicant object for CallButton
  const applicantForCall = {
    ...call,
    phoneNo: call.phone || call.phoneNo,
    name: call.name,
    crnNo: call.crnNo,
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

      {/* Call Button */}
      <td className={cellStyle}>
        <CallButton
          applicant={applicantForCall}
          isDark={isDark}
          size="small"
          variant="default"
          className="px-6 py-2 rounded-md text-sm font-semibold border transition-all duration-200 hover:scale-105"
        />
      </td>

      {/* CRN No */}
      <td className={cellStyle}>
        <CRNLink 
          crnNo={call.crnNo}
          userId={call.userId}
          onSuccess={() => {
            toast.success('Profile loaded');
          }}
          onError={(error) => {
            toast.error(error);
          }}
        />
      </td>

      {/* Name */}
      <td className={cellStyle}>
        <span className={`font-medium text-sm ${textPrimary}`}>
          {call.name}
        </span>
      </td>

      {/* Loan No */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {call.loanNo}
        </span>
      </td>

      {/* Created Date */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-2">
          <Calendar className={iconAccent} />
          <span className={`text-sm ${textSecondary}`}>
            {call.formattedDate}
          </span>
        </div>
      </td>

      {/* Remark */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>
          {call.remark}
        </span>
      </td>

      {/* Next Call */}
      <td className={cellStyle}>
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center space-x-2">
            <Clock className={iconAccent} />
            <span className={`text-sm font-medium ${textSecondary}`}>
              {call.formattedNextCall}
            </span>
          </div>
          {getStatusBadge(call.isOverdue)}
        </div>
      </td>

      {/* Added By - NEW COLUMN */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-2">
          <User className={`w-3.5 h-3.5 ${isDark ? "text-purple-400" : "text-purple-600"}`} />
          <span className={`text-sm font-medium ${isDark ? "text-purple-300" : "text-purple-700"}`}>
            {call.adminName}
          </span>
        </div>
      </td>
    </tr>
  );
};

export default ManageCallsRow;