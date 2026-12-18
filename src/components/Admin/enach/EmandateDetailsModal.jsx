"use client";
import React, { useEffect, useState } from "react";
import { X, Calendar, CreditCard, User, Phone, Mail, Clock, TrendingUp } from "lucide-react";
import CallButton from "../call/CallButton";
import { overdueApplicantAPI } from "@/lib/services/OverdueApplicantServices";

const EmandateDetailsModal = ({ isOpen, onClose, data, isDark }) => {
  const [records, setRecords] = useState([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState("");

  // Load the ICICI E-Mandate history (same API as Overdue Applicants) each time the modal opens.
  useEffect(() => {
    if (!isOpen || !data?.id) return;
    let ignore = false;
    setRecords([]);
    setRecordsError("");
    setRecordsLoading(true);

    overdueApplicantAPI.getEmandateDetails(data.id)
      .then((response) => {
        if (ignore) return;
        if (response?.success === false) throw new Error(response?.message);
        setRecords(Array.isArray(response?.data) ? response.data : []);
      })
      .catch((error) => {
        if (ignore) return;
        setRecordsError(error?.response?.data?.message || error?.message || "Failed to load E-Mandate records.");
      })
      .finally(() => {
        if (!ignore) setRecordsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [isOpen, data?.id]);

  if (!isOpen || !data) return null;

  const formatCurrency = (amount) => {
    const num = parseFloat(amount || 0);
    return `₹${num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    } catch {
      return dateString;
    }
  };

  const getStatusBadge = (status) => {
    const isClosed = status === 13;
    const colorClasses = isClosed 
      ? (isDark ? 'bg-red-900/50 text-red-300 border-red-700' : 'bg-red-100 text-red-800 border-red-200')
      : (isDark ? 'bg-green-900/50 text-green-300 border-green-700' : 'bg-green-100 text-green-800 border-green-200');

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${colorClasses}`}>
        {isClosed ? 'Closed' : 'Active'}
      </span>
    );
  };

  const hasEnachRecords = records.length > 0;

  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl ${
        isDark ? "bg-gray-800" : "bg-white"
      }`}>
        {/* Header */}
        <div className={`sticky top-0 z-10 flex items-center justify-between p-4 border-b rounded-t-2xl ${
          isDark ? "bg-gray-800 border-gray-700" : "bg-sky-50 border-sky-200"
        }`}>
          <div>
            <h2 className={`text-xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
              E-Mandate Details
            </h2>
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
              Loan: {data.loanNo}
            </p>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${
              isDark ? "hover:bg-gray-700" : "hover:bg-gray-100"
            }`}
          >
            <X className={`w-5 h-5 ${isDark ? "text-gray-400" : "text-gray-600"}`} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Customer Information */}
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 rounded-lg ${
            isDark ? "bg-gray-700/50" : "bg-gray-50"
          }`}>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <User className={`w-4 h-4 flex-shrink-0 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
                <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                  <span className="font-semibold">Name:</span> {data.name}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className={`w-4 h-4 flex-shrink-0 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
                <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                  <span className="font-semibold">Phone:</span> {data.phone}
                </span>
                {data.phone && (
                  <CallButton
                    applicant={data}
                    isDark={isDark}
                    size="small"
                    variant="default"
                    className="px-2 py-1 rounded-md text-xs font-semibold border transition-all duration-200 hover:scale-105"
                  />
                )}
              </div>
              <div className="flex items-center gap-2">
                <Mail className={`w-4 h-4 flex-shrink-0 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
                <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                  <span className="font-semibold">Email:</span> {data.email || 'N/A'}
                </span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <CreditCard className={`w-4 h-4 flex-shrink-0 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
                <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                  <span className="font-semibold">Loan No:</span> {data.loanNo}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className={`w-4 h-4 flex-shrink-0 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
                <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                  <span className="font-semibold">Transaction Date:</span> {formatDate(data.transactionDate)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className={`w-4 h-4 flex-shrink-0 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
                <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                  <span className="font-semibold">Due Date:</span> {formatDate(data.dueDate)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className={`w-4 h-4 flex-shrink-0 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
                <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                  <span className="font-semibold">Tenure:</span> {data.tenure || 'N/A'} days
                </span>
              </div>
            </div>
          </div>

          {/* Loan Details Cards */}
          <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6`}>
            <div className={`p-3 rounded-lg text-center ${
              isDark ? "bg-blue-900/30 border border-blue-700" : "bg-blue-50 border border-blue-200"
            }`}>
              <div className={`text-xs font-semibold uppercase mb-1 ${isDark ? "text-blue-400" : "text-blue-600"}`}>
                Approved Amount
              </div>
              <div className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                {formatCurrency(data.approvedAmount)}
              </div>
            </div>
            <div className={`p-3 rounded-lg text-center ${
              isDark ? "bg-green-900/30 border border-green-700" : "bg-green-50 border border-green-200"
            }`}>
              <div className={`text-xs font-semibold uppercase mb-1 ${isDark ? "text-green-400" : "text-green-600"}`}>
                Disbursed Amount
              </div>
              <div className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                {formatCurrency(data.disburseAmount)}
              </div>
            </div>
            <div className={`p-3 rounded-lg text-center ${
              isDark ? "bg-purple-900/30 border border-purple-700" : "bg-purple-50 border border-purple-200"
            }`}>
              <div className={`text-xs font-semibold uppercase mb-1 ${isDark ? "text-purple-400" : "text-purple-600"}`}>
                ROI
              </div>
              <div className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                {data.roi || 'N/A'}
              </div>
            </div>
            <div className={`p-3 rounded-lg text-center ${
              isDark ? "bg-orange-900/30 border border-orange-700" : "bg-orange-50 border border-orange-200"
            }`}>
              <div className={`text-xs font-semibold uppercase mb-1 ${isDark ? "text-orange-400" : "text-orange-600"}`}>
                Tenure
              </div>
              <div className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                {data.tenure || 'N/A'} days
              </div>
            </div>
          </div>

          {/* Status and Last Updated */}
          <div className={`mb-6 p-4 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
            isDark ? "bg-gray-700/50" : "bg-gray-50"
          }`}>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                Loan Status:
              </span>
              {getStatusBadge(data.loanStatus)}
            </div>
            <div className="flex items-center gap-2">
              <Clock className={`w-4 h-4 ${isDark ? "text-gray-400" : "text-gray-600"}`} />
              <span className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                Last Updated: {data.updatedAt ? formatDate(data.updatedAt) : 'N/A'}
              </span>
            </div>
          </div>

          {recordsLoading && (
            <div
              role="status"
              className={`flex flex-col items-center justify-center gap-3 py-10 rounded-xl border ${
                isDark ? "bg-gray-700/40 border-emerald-600/30" : "bg-emerald-50/60 border-emerald-200"
              }`}
            >
              <div className={`h-10 w-10 animate-spin rounded-full border-4 ${
                isDark ? "border-emerald-900 border-t-emerald-400" : "border-emerald-100 border-t-emerald-600"
              }`} />
              <p className={`text-sm font-semibold ${isDark ? "text-emerald-300" : "text-emerald-700"}`}>
                Loading E-Mandate records...
              </p>
              <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                Please wait, fetching ICICI charge history
              </p>
            </div>
          )}

          {!recordsLoading && recordsError && (
            <div role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
              {recordsError}
            </div>
          )}

          {/* E-Mandate Records Table */}
          {!recordsLoading && hasEnachRecords && (
            <div>
              <h3 className={`text-lg font-semibold mb-3 flex items-center gap-2 ${
                isDark ? "text-white" : "text-gray-900"
              }`}>
                <CreditCard className={`w-5 h-5 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
                E-Mandate Records ({records.length})
              </h3>
              {/* Same layout as the ICICI charge history on Overdue Applicants */}
              <div className={`rounded-xl overflow-x-auto border ${
                isDark ? "border-emerald-600/30" : "border-emerald-200"
              }`}>
                <table className="w-full table-fixed text-sm">
                  <colgroup>
                    {["18%", "13%", "15%", "18%", "11%", "25%"].map((width, i) => (
                      <col key={i} style={{ width }} />
                    ))}
                  </colgroup>
                  <thead className={isDark ? "bg-gradient-to-r from-gray-800/80 to-gray-900/80" : "bg-gradient-to-r from-emerald-50/80 to-teal-50/80"}>
                    <tr>
                      {["Charge Date", "Schedule Date", "Schedule By", "Transaction ID", "Amount"].map((label) => (
                        <th key={label} className={`px-2 py-2 break-words text-left font-bold border-r ${isDark ? "border-emerald-600/30 text-gray-300" : "border-emerald-200 text-gray-700"}`}>
                          {label}
                        </th>
                      ))}
                      <th className={`px-2 py-2 break-words text-left font-bold ${isDark ? "text-gray-300" : "text-gray-700"}`}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((record, idx) => (
                      <tr
                        key={record.transaction_id || idx}
                        className={`border-t transition-colors duration-200 ${isDark ? "border-emerald-600/20 hover:bg-gray-800/30" : "border-emerald-200 hover:bg-emerald-50/30"}`}
                      >
                        {/* API already sends DD-MM-YYYY dates, so show them as is */}
                        <td className={`px-2 py-2 break-words border-r ${isDark ? "text-gray-300 border-emerald-900" : "text-gray-600 border-emerald-200"}`}>
                          {record.created_at || "N/A"}
                        </td>
                        <td className={`px-2 py-2 break-words border-r font-medium ${isDark ? "text-gray-200 border-emerald-900" : "text-gray-700 border-emerald-200"}`}>
                          {record.charge_date || "N/A"}
                        </td>
                        <td className={`px-2 py-2 break-words border-r font-medium ${isDark ? "text-gray-200 border-emerald-900" : "text-gray-700 border-emerald-200"}`}>
                          {record.processed_by || "N/A"}
                        </td>
                        <td className={`px-2 py-2 break-words border-r font-mono font-semibold ${isDark ? "text-emerald-300 border-emerald-900" : "text-emerald-600 border-emerald-200"}`}>
                          {record.transaction_id || "N/A"}
                        </td>
                        <td className={`px-2 py-2 break-words border-r font-bold ${isDark ? "text-gray-100 border-emerald-900" : "text-gray-900 border-emerald-200"}`}>
                          ₹{parseFloat(record.amount || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="px-2 py-2 break-words">
                          <div className="flex flex-col space-y-1">
                            <span className={`text-xs px-2 py-1 rounded-full text-center ${
                              record.status_code === "0300" || record.status_code === "0398"
                                ? (isDark ? "bg-yellow-900/40 text-yellow-300 border border-yellow-700/30" : "bg-yellow-100 text-yellow-800 border border-yellow-200")
                                : record.status_code === "0000"
                                  ? (isDark ? "bg-green-900/40 text-green-300 border border-green-700/30" : "bg-green-100 text-green-800 border border-green-200")
                                  : (isDark ? "bg-red-900/40 text-red-300 border border-red-700/30" : "bg-red-100 text-red-800 border border-red-200")
                            }`}>
                              Code: {record.status_code || "N/A"}
                            </span>
                            <span className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                              Message: <span className="font-medium">{record.status_message || "N/A"}</span>
                            </span>
                            <span className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                              Reason: <span className="font-medium">{record.status_reason || "N/A"}</span>
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {!recordsLoading && !recordsError && !hasEnachRecords && (
            <div className={`text-center py-8 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
              <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No E-Mandate records found for this loan.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmandateDetailsModal;