// components/overdue-messages/OverdueMessagesRow.jsx
"use client";
import React from "react";
import { Calendar, Phone, User, CreditCard, AlertCircle, CheckCircle, Clock } from "lucide-react";
import CallButton from "../call/CallButton";

const OverdueMessagesRow = ({
    message,
    index,
    isDark
}) => {
    const cellBase = "px-2 py-4 text-center border-r";
    const cellBorder = isDark ? "border-gray-600/80" : "border-gray-400/60";
    const cellStyle = `${cellBase} ${cellBorder}`;

    const textPrimary = isDark ? "text-gray-100" : "text-black";
    const textSecondary = isDark ? "text-gray-200" : "text-gray-800";
    const textAccent = isDark ? "text-emerald-400" : "text-emerald-700";

    const getOverdueBadge = (isOverdue, days) => {
        if (isOverdue) {
            return (
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                    isDark ? "bg-red-900/50 text-red-300" : "bg-red-100 text-red-700"
                }`}>
                    <AlertCircle className="w-3 h-3" />
                    {days > 0 ? `${days} days overdue` : 'Overdue'}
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
        name: message.userName,
        phoneNo: message.userPhone,
        crnNo: message.applicationId,
        userId: message.applicationId,
        id: message.id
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

            {/* Application ID */}
            <td className={cellStyle}>
                <span className={`font-semibold text-sm ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
                    #{message.applicationId}
                </span>
            </td>

            {/* Name */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center gap-2">
                    <User className={`w-3.5 h-3.5 flex-shrink-0 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
                    <span className={`font-medium text-sm ${textPrimary}`}>
                        {message.userName}
                    </span>
                </div>
            </td>

            {/* Phone */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center gap-2">
                    <Phone className={`w-3.5 h-3.5 flex-shrink-0 ${isDark ? "text-green-400" : "text-green-600"}`} />
                    <span className={`text-sm ${textSecondary}`}>
                        {message.userPhone}
                    </span>
                </div>
            </td>

            {/* Transaction Date */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center space-x-2">
                    <Calendar className={`w-3.5 h-3.5 ${textAccent}`} />
                    <span className={`text-sm font-medium ${textSecondary}`}>
                        {message.formattedTransactionDate}
                    </span>
                </div>
            </td>

            {/* Due Date */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center space-x-2">
                    <Calendar className={`w-3.5 h-3.5 ${textAccent}`} />
                    <span className={`text-sm font-medium ${textSecondary}`}>
                        {message.formattedDueDate}
                    </span>
                </div>
            </td>

            {/* Overdue Status */}
            <td className={cellStyle}>
                {getOverdueBadge(message.isOverdue, message.overdueDays)}
            </td>

            {/* Approved Amount */}
            <td className={cellStyle}>
                <span className={`text-sm font-bold ${isDark ? "text-blue-400" : "text-blue-700"}`}>
                    {message.formattedApprovedAmount}
                </span>
            </td>
        </tr>
    );
};

export default OverdueMessagesRow;