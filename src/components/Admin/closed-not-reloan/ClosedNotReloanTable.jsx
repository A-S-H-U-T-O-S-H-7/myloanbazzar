// components/closed-not-reloan/ClosedNotReloanTable.jsx
"use client";
import React from "react";
import { FileText, UserX } from "lucide-react";
import Pagination from "../Pagination";
import ClosedNotReloanRow from "./ClosedNotReloanRow";

const ClosedNotReloanTable = ({
    applications,
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    isDark,
    onPageChange,
    onPageSizeChange,
    pageSizeOptions,
    loading,
    onSendEmail,
    sendingEmailId,
    selectedIds = [],
    onSelect,
    onSelectAll
}) => {
    const headerStyle = `px-2 py-3 text-center text-sm font-bold border-r ${
        isDark ? "text-gray-100 border-gray-600/40" : "text-gray-700 border-gray-300/40"
    }`;

    const tableHeaders = [
        { label: "SR. No", width: "60px" },
        { label: "Call", width: "80px" },
        { label: "CRN No", width: "120px" },
        { label: "Total Loans Count", width: "100px" },
        { label: "Name", width: "180px" },
        { label: "Phone", width: "120px" },
        { label: "Email", width: "250px" },
        { label: "Current Address", width: "250px" },
        { label: "State", width: "130px" },
        { label: "City", width: "130px" },
        { label: "Transaction Date", width: "100px" },
        { label: "Closed Date", width: "100px" },
        { label: "Approved Amount", width: "100px" },
        { label: "ROI", width: "80px" },
        { label: "Tenure", width: "80px" },
        { label: "Status", width: "100px" },
        { label: "Send Email", width: "150px" },
    ];
    const selectableApplications = applications.filter((app) => app.userId != null && app.userId !== "");
    const allSelected = selectableApplications.length > 0 && selectableApplications.every((app) => selectedIds.includes(app.userId));

    return (
        <div className={`rounded-2xl shadow-2xl border-2 overflow-hidden ${
            isDark
                ? "bg-gray-800 border-emerald-600/50 shadow-emerald-900/20"
                : "bg-white border-emerald-300 shadow-emerald-500/10"
        }`}>
            <div className="overflow-x-auto">
                <table className="w-full min-w-max" style={{ minWidth: "2000px" }}>
                    <thead className={`border-b-2 ${
                        isDark
                            ? "bg-gradient-to-r from-gray-900 to-gray-800 border-emerald-600/50"
                            : "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300"
                    }`}>
                        <tr>
                            <th className={headerStyle} style={{ minWidth: "50px" }}>
                                <input
                                    type="checkbox"
                                    aria-label="Select all applications on this page"
                                    checked={allSelected}
                                    onChange={onSelectAll}
                                    className="h-4 w-4 cursor-pointer accent-emerald-600"
                                />
                            </th>
                            {tableHeaders.map((header, index) => (
                                <th 
                                    key={index}
                                    className={headerStyle}
                                    style={{ minWidth: header.width }}
                                >
                                    {header.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {applications.map((application, index) => (
                            <ClosedNotReloanRow
                                key={application.id || index}
                                application={application}
                                index={index}
                                isDark={isDark}
                                onSendEmail={onSendEmail}
                                sendingEmailId={sendingEmailId}
                                isSelected={selectedIds.includes(application.userId)}
                                onSelect={onSelect}
                            />
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Empty State */}
            {applications.length === 0 && !loading && (
                <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    <div className="flex flex-col items-center space-y-4">
                        <UserX className="w-16 h-16 opacity-50" />
                        <p className="text-lg font-medium">No closed applications found</p>
                        <p className="text-sm">Try adjusting your search criteria</p>
                    </div>
                </div>
            )}

            {loading && applications.length === 0 && (
                <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    <div className="flex flex-col items-center space-y-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto"></div>
                        <p className="text-lg font-medium">Loading applications...</p>
                    </div>
                </div>
            )}

            {totalPages > 0 && applications.length > 0 && (
                <div>
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={onPageChange}
                        totalItems={totalItems}
                        itemsPerPage={itemsPerPage}
                        onPageSizeChange={onPageSizeChange}
                        pageSizeOptions={pageSizeOptions}
                    />
                </div>
            )}
        </div>
    );
};

export default ClosedNotReloanTable;
