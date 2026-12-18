// components/demand-notices/DemandNoticeRow.jsx
"use client";
import React from "react";
import { Calendar, Phone, Mail, User, CheckCircle, XCircle, AlertCircle, Zap, UserCheck } from "lucide-react";
import CallButton from "../call/CallButton";

const DemandNoticeRow = ({
    notice,
    index,
    isDark
}) => {
    const cellBase = "px-2 py-4 text-center border-r";
    const cellBorder = isDark ? "border-gray-600/80" : "border-gray-400/60";
    const cellStyle = `${cellBase} ${cellBorder}`;

    const textPrimary = isDark ? "text-gray-100" : "text-black";
    const textSecondary = isDark ? "text-gray-200" : "text-gray-800";
    const textAccent = isDark ? "text-emerald-400" : "text-emerald-700";

    const getStatusBadge = (status) => {
        const statusConfig = {
            'SUCCESS': {
                bg: isDark ? "bg-green-900/50" : "bg-green-100",
                text: isDark ? "text-green-300" : "text-green-700",
                icon: <CheckCircle className="w-3 h-3" />
            },
            'FAILED': {
                bg: isDark ? "bg-red-900/50" : "bg-red-100",
                text: isDark ? "text-red-300" : "text-red-700",
                icon: <XCircle className="w-3 h-3" />
            },
            'PENDING': {
                bg: isDark ? "bg-yellow-900/50" : "bg-yellow-100",
                text: isDark ? "text-yellow-300" : "text-yellow-700",
                icon: <AlertCircle className="w-3 h-3" />
            }
        };
        const config = statusConfig[status] || statusConfig['PENDING'];
        return (
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
                {config.icon}
                {status}
            </span>
        );
    };

    const getMediumBadge = (medium) => {
        if (medium === 'AUTO') {
            return (
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${
                    isDark ? "bg-blue-900/50 text-blue-300" : "bg-blue-100 text-blue-700"
                }`}>
                    <Zap className="w-3 h-3" />
                    AUTO
                </span>
            );
        }
        return (
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${
                isDark ? "bg-purple-900/50 text-purple-300" : "bg-purple-100 text-purple-700"
            }`}>
                <UserCheck className="w-3 h-3" />
                MANUAL
            </span>
        );
    };

    // Create applicant object for CallButton
    const applicantForCall = {
        name: notice.userName,
        phoneNo: notice.userPhone,
        crnNo: notice.loanNo,
        userId: notice.applicationId,
        id: notice.id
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
                    {notice.loanNo}
                </span>
            </td>

            {/* Name */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center gap-2">
                    <User className={`w-3.5 h-3.5 flex-shrink-0 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
                    <span className={`font-medium text-sm ${textPrimary}`}>
                        {notice.userName}
                    </span>
                </div>
            </td>

            {/* Phone */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center gap-2">
                    <Phone className={`w-3.5 h-3.5 flex-shrink-0 ${isDark ? "text-green-400" : "text-green-600"}`} />
                    <span className={`text-sm ${textSecondary}`}>
                        {notice.userPhone}
                    </span>
                </div>
            </td>

            {/* Email - Full display with wrap */}
            <td className={cellStyle}>
                <div className="flex items-start justify-center gap-2 max-w-[250px] mx-auto">
                    <Mail className={`w-3.5 h-3.5 flex-shrink-0 mt-0.5 ${isDark ? "text-purple-400" : "text-purple-600"}`} />
                    <span className={`text-sm ${textSecondary} break-all whitespace-normal text-left`}>
                        {notice.userEmail}
                    </span>
                </div>
            </td>

            {/* Demand Date */}
            <td className={cellStyle}>
                <div className="flex flex-col items-center">
                    <div className="flex items-center space-x-2">
                        <Calendar className={`w-3.5 h-3.5 ${textAccent}`} />
                        <span className={`text-sm font-medium ${textSecondary}`}>
                            {notice.formattedDemandDate}
                        </span>
                    </div>
                    <span className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                        {notice.formattedDemandTime}
                    </span>
                </div>
            </td>

            {/* Approved Amount */}
            <td className={cellStyle}>
                <span className={`text-sm font-semibold ${isDark ? "text-blue-400" : "text-blue-700"}`}>
                    {notice.formattedApprovedAmount}
                </span>
            </td>

            {/* Demand Amount */}
            <td className={cellStyle}>
                <span className={`text-sm font-bold ${isDark ? "text-red-400" : "text-red-700"}`}>
                    {notice.formattedDemandAmount}
                </span>
            </td>

            {/* ROI - Raw value from API */}
            <td className={cellStyle}>
                <span className={`text-sm ${textSecondary}`}>
                    {notice.roi}%
                </span>
            </td>

            {/* Tenure */}
            <td className={cellStyle}>
                <span className={`text-sm ${textSecondary}`}>
                    {notice.tenure} days
                </span>
            </td>

            {/* Medium */}
            <td className={cellStyle}>
                {getMediumBadge(notice.medium)}
            </td>

            {/* Status */}
            <td className={cellStyle}>
                {getStatusBadge(notice.status)}
            </td>
        </tr>
    );
};

export default DemandNoticeRow;