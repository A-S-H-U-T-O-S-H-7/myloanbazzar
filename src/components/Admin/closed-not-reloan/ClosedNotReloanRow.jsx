// components/closed-not-reloan/ClosedNotReloanRow.jsx
"use client";
import React from "react";
import { Calendar, Phone, Mail, User, CreditCard, MapPin, CheckCircle, Send } from "lucide-react";
import CallButton from "../call/CallButton";
import CRNLink from "../CRNLink";
import toast from "react-hot-toast";

const ClosedNotReloanRow = ({
    application,
    index,
    isDark,
    onSendEmail,
    sendingEmailId,
    isSelected,
    onSelect
}) => {
    const cellBase = "px-2 py-4 text-center border-r";
    const cellBorder = isDark ? "border-gray-600/80" : "border-gray-400/60";
    const cellStyle = `${cellBase} ${cellBorder}`;

    const textPrimary = isDark ? "text-gray-100" : "text-black";
    const textSecondary = isDark ? "text-gray-200" : "text-gray-800";
    const textAccent = isDark ? "text-emerald-400" : "text-emerald-700";

    // Create applicant object for CallButton
    const applicantForCall = {
        name: application.name,
        phoneNo: application.phone,
        crnNo: application.crnNo,
        // The closed applications payload may omit user_id; use application_id as fallback.
        userId: application.userId || application.applicationId,
        id: application.id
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
            <td className={cellStyle}>
                <input
                    type="checkbox"
                    aria-label={`Select application ${application.applicationId}`}
                    checked={isSelected}
                    disabled={application.userId == null || application.userId === ""}
                    onChange={() => onSelect(application.userId)}
                    className="h-4 w-4 cursor-pointer accent-emerald-600 disabled:cursor-not-allowed"
                />
            </td>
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
                    crnNo={application.crnNo} 
                    userId={application.applicationId}
                    onSuccess={(data) => {
                        toast.success('Profile loaded');
                    }}
                    onError={(error) => {
                        toast.error(error);
                    }}
                />
            </td>

            {/* Total Loans Count */}
            <td className={cellStyle}>
                <span className={`text-sm font-medium ${textSecondary}`}>
                    {application.totalLoansCount}
                </span>
            </td>

            {/* Name */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center gap-2">
                    <User className={`w-3.5 h-3.5 flex-shrink-0 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
                    <span className={`font-medium text-sm ${textPrimary}`}>
                        {application.name}
                    </span>
                </div>
            </td>

            {/* Phone */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center gap-2">
                    <Phone className={`w-3.5 h-3.5 flex-shrink-0 ${isDark ? "text-green-400" : "text-green-600"}`} />
                    <span className={`text-sm ${textSecondary}`}>
                        {application.phone}
                    </span>
                </div>
            </td>

            {/* Email */}
            <td className={cellStyle}>
                <div className="flex items-start justify-center gap-2 max-w-[250px] mx-auto">
                    <Mail className={`w-3.5 h-3.5 flex-shrink-0 mt-0.5 ${isDark ? "text-purple-400" : "text-purple-600"}`} />
                    <span className={`text-sm ${textSecondary} break-all whitespace-normal text-left`}>
                        {application.email}
                    </span>
                </div>
            </td>

            {/* Current Address */}
            <td className={cellStyle}>
                <div className="flex items-start justify-center gap-2 max-w-[250px] mx-auto">
                    <MapPin className={`w-3.5 h-3.5 flex-shrink-0 mt-0.5 ${isDark ? "text-orange-400" : "text-orange-600"}`} />
                    <span className={`text-xs ${textSecondary} break-words whitespace-normal text-left`}>
                        {application.currentAddress}
                    </span>
                </div>
            </td>

            {/* Current State */}
            <td className={cellStyle}>
                <span className={`text-sm ${textSecondary}`}>
                    {application.currentState}
                </span>
            </td>

            {/* Current City */}
            <td className={cellStyle}>
                <span className={`text-sm ${textSecondary}`}>
                    {application.currentCity}
                </span>
            </td>

            {/* Transaction Date */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center space-x-2">
                    <Calendar className={`w-3.5 h-3.5 ${textAccent}`} />
                    <span className={`text-sm font-medium ${textSecondary}`}>
                        {application.formattedTransactionDate}
                    </span>
                </div>
            </td>

            {/* Closed Date */}
            <td className={cellStyle}>
                <div className="flex items-center justify-center space-x-2">
                    <Calendar className={`w-3.5 h-3.5 ${isDark ? "text-red-400" : "text-red-600"}`} />
                    <span className={`text-sm font-medium ${isDark ? "text-red-300" : "text-red-700"}`}>
                        {application.formattedClosedDate}
                    </span>
                </div>
            </td>

            {/* Approved Amount */}
            <td className={cellStyle}>
                <span className={`text-sm font-bold ${isDark ? "text-blue-400" : "text-blue-700"}`}>
                    {application.formattedApprovedAmount}
                </span>
            </td>

            {/* ROI */}
            <td className={cellStyle}>
                <span className={`text-sm ${textSecondary}`}>
                    {application.roi}%
                </span>
            </td>

            {/* Tenure */}
            <td className={cellStyle}>
                <span className={`text-sm ${textSecondary}`}>
                    {application.tenure} days
                </span>
            </td>

            {/* Status */}
            <td className={cellStyle}>
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                    isDark ? "bg-gray-700 text-gray-300" : "bg-gray-200 text-gray-700"
                }`}>
                    <CheckCircle className="w-3 h-3" />
                    {application.statusLabel}
                </span>
            </td>

            {/* Send Email */}
            <td className={cellStyle}>
                <button
                    type="button"
                    onClick={() => onSendEmail(application)}
                    disabled={sendingEmailId === application.id}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                        isDark ? "bg-emerald-700 hover:bg-emerald-600" : "bg-emerald-600 hover:bg-emerald-700"
                    }`}
                >
                    <Send className="h-4 w-4" />
                    {sendingEmailId === application.id ? "Sending..." : "Send Email"}
                </button>
            </td>
        </tr>
    );
};

export default ClosedNotReloanRow;
