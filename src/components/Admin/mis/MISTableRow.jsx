"use client";
import React from "react";
import { Calendar, AlertCircle, CheckCircle } from "lucide-react";
import { formatCurrency, formatDate, getLoanStatusDisplay } from "@/lib/services/MISService";

const MISTableRow = ({ record, index, isDark }) => {
  const netProcessFee = (parseFloat(record.process_fee) || 0) - (parseFloat(record.gst) || 0);
  const disbursementAmount = (parseFloat(record.approved_amount) || 0) - (parseFloat(record.process_fee) || 0);
  const totalOverdueAmount = (parseFloat(record.approved_amount) || 0) + 
                             (parseFloat(record.normal_interest) || 0) + 
                             (parseFloat(record.penalty_amount) || 0) + 
                             (parseFloat(record.penal_interest) || 0);
  const dueAmount = (parseFloat(record.ledger_balance) || 0) - (parseFloat(record.total_collection) || 0);
  
  const status = getLoanStatusDisplay(record.loan_status, record.ovedays);
  const isClosed = record.loan_status === 13;
  const isOverdue = record.ovedays > 0 && !isClosed;
  
  const cellStyle = `px-2 py-2 text-center border-r ${isDark ? "border-gray-600/80" : "border-gray-400/60"}`;
  const textPrimary = isDark ? "text-gray-100" : "text-gray-900";
  const textSecondary = isDark ? "text-gray-300" : "text-gray-700";
  const textMuted = isDark ? "text-gray-400" : "text-gray-600";
  
  let rowBgColor = "";
  if (isClosed) {
    rowBgColor = isDark ? "bg-orange-950/20 hover:bg-orange-950/30" : "bg-orange-100 hover:bg-orange-200";
  } else if (isOverdue) {
    rowBgColor = isDark ? "bg-red-950/20 hover:bg-red-950/30" : "bg-red-100 hover:bg-red-200";
  } else if (index % 2 === 0) {
    rowBgColor = isDark ? "bg-gray-700/30 hover:bg-gray-700/50" : "bg-neutral-100 hover:bg-neutral-200";
  } else {
    rowBgColor = isDark ? "bg-gray-800/30 hover:bg-gray-800/50" : "bg-white hover:bg-neutral-100";
  }

  return (
    <tr className={`border-b transition-all duration-200 ${rowBgColor} ${isDark ? "border-emerald-700" : "border-emerald-300"}`}>
      {/* SR No */}
      <td className={cellStyle}>
        <span className={`font-medium ${textPrimary}`}>{index + 1}</span>
      </td>

      {/* Loan No */}
      <td className={cellStyle}>
        <span className={`text-sm font-mono font-semibold ${textPrimary}`}>{record.loan_no || "N/A"}</span>
      </td>

      {/* Customer Details */}
      <td className={cellStyle}>
        <div className="text-left">
          <p className={`font-medium text-sm ${textPrimary}`}>{record.fullname}</p>
          <p className={`text-xs ${textMuted}`}>{record.phone}</p>
          <p className={`text-xs ${textMuted} truncate max-w-[180px]`}>{record.email || "N/A"}</p>
        </div>
      </td>

      {/* Sanction Amount */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-1">
          <span className={`font-semibold ${textPrimary}`}>{formatCurrency(record.approved_amount)}</span>
        </div>
      </td>

      {/* Process Fee */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-1">
          <span className={`font-medium ${textPrimary}`}>{formatCurrency(netProcessFee)}</span>
        </div>
      </td>

      {/* Process % */}
      <td className={cellStyle}>
        <span className={`text-sm font-medium ${textPrimary}`}>{record.process_percent ? `${record.process_percent}%` : '0%'}</span>
      </td>

      {/* GST */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-1">
          <span className={`font-medium ${textPrimary}`}>{formatCurrency(record.gst)}</span>
        </div>
      </td>

      {/* Disbursement Amount */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-1">
          <span className={`font-semibold ${textPrimary}`}>{formatCurrency(disbursementAmount)}</span>
        </div>
      </td>

      

      {/* ROI & Tenure */}
      <td className={cellStyle}>
        <div className="space-y-1">
          <div className={`text-sm font-medium ${textPrimary}`}>{record.roi}%</div>
          <div className={`text-xs ${textMuted}`}>{record.tenure} days</div>
        </div>
      </td>

      {/* Due Date */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-1">
          <Calendar className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
          <span className={`text-sm ${textSecondary}`}>{formatDate(record.duedate)}</span>
        </div>
      </td>

      {/* Ledger Balance */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-1">
          <span className={`font-medium ${textPrimary}`}>{formatCurrency(record.ledger_balance)}</span>
        </div>
      </td>

      {/* Collection */}
      <td className={cellStyle}>
        <div className="space-y-1">
          <div className="flex items-center justify-center space-x-1">
            <CheckCircle className="w-3 h-3 text-green-600 dark:text-green-400" />
            <span className={`font-medium ${textPrimary}`}>{formatCurrency(record.total_collection)}</span>
          </div>
          {record.last_collection_date && (
            <div className={`text-xs ${textMuted}`}>{formatDate(record.last_collection_date)}</div>
          )}
        </div>
      </td>

      {/* Last Collection Date */}
      <td className={cellStyle}>
        <span className={`text-xs ${textSecondary}`}>{record.last_collection_date ? formatDate(record.last_collection_date) : "N/A"}</span>
      </td>

      {/* Overdue */}
      {/* <td className={cellStyle}>
        <div className="space-y-1 text-xs">
          <div className={textSecondary}>Days: {record.ovedays || "0"}</div>
          <div className="font-semibold text-red-600 dark:text-red-400">Due: {formatCurrency(dueAmount)}</div>
        </div>
      </td> */}

      {/* Principal Amount - NEW COLUMN */}
      <td className={cellStyle}>
        <div className={textPrimary}>{formatCurrency(record.principal_amount)}</div>
      </td>

      {/* Normal Interest */}
      <td className={cellStyle}>
        <div className={textPrimary}>{formatCurrency(record.normal_interest)}</div>
      </td>

      {/* Penalty */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-1">
          <AlertCircle className="w-3 h-3 text-red-600 dark:text-red-400" />
          <span className={textPrimary}>{formatCurrency(record.penalty_amount)}</span>
        </div>
      </td>

      {/* Penalty Interest */}
      <td className={cellStyle}>
        <span className={`font-medium ${textPrimary}`}>{formatCurrency(record.penal_interest)}</span>
      </td>

      {/* Total Amount */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-1">
          <span className={`font-semibold ${textPrimary}`}>{formatCurrency(record.total_amount)}</span>
        </div>
      </td>

      {/* Loan Status */}
      <td className={cellStyle}>
        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${status.bgColor} inline-block`}>
          {status.text}
        </span>
      </td>
    </tr>
  );
};

export default MISTableRow;