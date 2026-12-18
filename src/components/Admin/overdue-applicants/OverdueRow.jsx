// components/overdue-applicants/OverdueRow.jsx
"use client";
import React from "react";
import { Calendar, Phone, Mail, User, CreditCard, Clock, AlertCircle, CheckCircle, Eye } from "lucide-react";
import CallButton from "../call/CallButton";
import LegalStatusButton from "../overdue-applicants-list/LegalStatusButton";

const OverdueRow = ({
    applicant,
    index,
    isDark,
    onView
}) => {
    const cellBase = "px-2 py-4 text-center border-r";
    const cellBorder = isDark ? "border-gray-600/80" : "border-gray-400/60";
    const cellStyle = `${cellBase} ${cellBorder}`;

    const textPrimary = isDark ? "text-gray-100" : "text-black";
    const textSecondary = isDark ? "text-gray-200" : "text-gray-800";
    const textAccent = isDark ? "text-emerald-400" : "text-emerald-700";

    const getOverdueBadge = (days) => {
        if (days > 0) {
            return (
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                    isDark ? "bg-red-900/50 text-red-300" : "bg-red-100 text-red-700"
                }`}>
                    <AlertCircle className="w-3 h-3" />
                    {days} days overdue
                </span>
            );
        }
        return (
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                isDark ? "bg-green-900/50 text-green-300" : "bg-green-100 text-green-700"
            }`}>
                <CheckCircle className="w-3 h-3" />
                Upcoming
            </span>
        );
    };

    // Create applicant object for CallButton
    const applicantForCall = {
        name: applicant.fullName,
        phoneNo: applicant.phone,
        crnNo: applicant.loanNo,
        userId: applicant.userId,
        id: applicant.id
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

            {/* Loan No */}
            <td className={cellStyle}>
                <span className={`font-semibold text-sm ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
                    {applicant.loanNo}
                </span>
            </td>

            {/* Name */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center gap-2">
                    <User className={`w-3.5 h-3.5 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
                    <span className={`font-medium text-sm ${textPrimary}`}>
                        {applicant.fullName}
                    </span>
                </div>
            </td>

            {/* Phone */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center gap-2">
                    <Phone className={`w-3.5 h-3.5 ${isDark ? "text-green-400" : "text-green-600"}`} />
                    <span className={`text-sm ${textSecondary}`}>
                        {applicant.phone}
                    </span>
                </div>
            </td>

            {/* Email */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center gap-2">
                    <Mail className={`w-3.5 h-3.5 ${isDark ? "text-purple-400" : "text-purple-600"}`} />
                    <span className={`text-sm ${textSecondary} truncate max-w-[150px]`}>
                        {applicant.email}
                    </span>
                </div>
            </td>

            {/* Transaction Date */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center space-x-2">
                    <Calendar className={`w-3.5 h-3.5 ${textAccent}`} />
                    <span className={`text-sm font-medium ${textSecondary}`}>
                        {applicant.formattedTransactionDate}
                    </span>
                </div>
            </td>

            {/* Due Date */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center space-x-2">
                    <Calendar className={`w-3.5 h-3.5 ${textAccent}`} />
                    <span className={`text-sm font-medium ${textSecondary}`}>
                        {applicant.formattedDueDate}
                    </span>
                </div>
            </td>

            {/* Overdue Status */}
            <td className={cellStyle}>
                {getOverdueBadge(applicant.overdueDays)}
            </td>

            {/* Ledger Balance */}
            <td className={cellStyle}>
                <span className={`text-sm font-semibold ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
                    {applicant.formattedLedgerBalance}
                </span>
            </td>

            {/* Total Due */}
            <td className={cellStyle}>
                <span className={`text-sm font-bold ${isDark ? "text-red-400" : "text-red-700"}`}>
                    {applicant.formattedTotalDue}
                </span>
            </td>

            {/* Tenure */}
            <td className={cellStyle}>
                <span className={`text-sm ${textSecondary}`}>
                    {applicant.tenure} days
                </span>
            </td>

            {/* ROI */}
            <td className={cellStyle}>
                <span className={`text-sm ${textSecondary}`}>
                    {applicant.roi}%
                </span>
            </td>

            {/* Legal status */}
            <td className={cellStyle}>
                <div className="flex flex-col items-center gap-1">
                    <span className={`text-sm font-medium ${textSecondary}`}>
                        {applicant.legalStatus}
                    </span>
                    <LegalStatusButton
                        applicationId={applicant.id}
                        customerName={applicant.fullName}
                        loanNo={applicant.loanNo}
                        isDark={isDark}
                    />
                </div>
            </td>

            {/* View Button */}
            <td className={cellStyle}>
                <button
                    onClick={() => onView(applicant)}
                    className={`p-2 rounded-lg transition-all duration-200 hover:scale-110 ${
                        isDark
                            ? "bg-blue-900/50 hover:bg-blue-800 text-blue-300"
                            : "bg-blue-100 hover:bg-blue-200 text-blue-700"
                    }`}
                    title="View Details"
                >
                    <Eye className="w-4 h-4" />
                </button>
            </td>
        </tr>
    );
};

export default OverdueRow;
