"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const display = (value) =>
  value === null || value === undefined || value === "" ? "N/A" : value;

const formatRupees = (value) => {
  if (value === null || value === undefined || value === "") return "N/A";
  const amount = Number(value);
  return Number.isFinite(amount) ? `₹${amount.toLocaleString("en-IN")}` : "N/A";
};

// API dates are UTC ISO strings; show them in IST.
const formatDate = (value, withTime = false) => {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(withTime && { hour: "2-digit", minute: "2-digit", hour12: true }),
  });
};

const LOAN_STATUS = { 11: "Disbursed", 12: "Overdue", 13: "Closed" };

// Legal entries have no fixed shape yet, so show every plain field.
const legalFields = (legal) =>
  Object.entries(legal || {}).filter(
    ([key, value]) => !["id", "application_id", "admin_id"].includes(key) && (value === null || typeof value !== "object")
  );

export default function LegalStatusModal({ isOpen, loading, error, data, title, isDark, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const charges = data?.enach_charge_history || [];
  const notices = data?.notices || [];
  const legals = data?.legals || [];

  const mutedText = isDark ? "text-gray-400" : "text-gray-600";
  const headCell = `px-2 py-2 text-left font-bold border-r ${isDark ? "border-emerald-600/30 text-gray-300" : "border-emerald-200 text-gray-700"}`;
  const bodyCell = `px-2 py-2 border-r break-words ${isDark ? "text-gray-200 border-emerald-900" : "text-gray-700 border-emerald-200"}`;
  const headRow = isDark ? "bg-gradient-to-r from-gray-800/80 to-gray-900/80" : "bg-gradient-to-r from-emerald-50/80 to-teal-50/80";
  const bodyRow = `border-t ${isDark ? "border-emerald-600/20 hover:bg-gray-800/30" : "border-emerald-200 hover:bg-emerald-50/30"}`;
  const tableBox = `overflow-x-auto rounded-xl border ${isDark ? "border-emerald-600/30" : "border-emerald-200"}`;

  const Section = ({ heading, count, children }) => (
    <section className="space-y-2">
      <h3 className="text-base font-semibold">
        {heading} <span className={`text-sm font-normal ${mutedText}`}>({count})</span>
      </h3>
      {count === 0 ? (
        <p className={`rounded-xl border p-3 text-sm ${isDark ? "border-gray-700 bg-gray-900/40 text-gray-400" : "border-gray-200 bg-gray-50 text-gray-500"}`}>
          No {heading.toLowerCase()} found.
        </p>
      ) : (
        children
      )}
    </section>
  );

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-2 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-status-title"
        className={`flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${isDark ? "border-gray-700 bg-gray-800 text-gray-100" : "border-emerald-200 bg-white text-gray-900"}`}
      >
        <div className={`flex shrink-0 items-start justify-between gap-3 border-b px-4 py-3 sm:px-6 ${isDark ? "border-gray-700 bg-gray-800" : "border-sky-200 bg-sky-50"}`}>
          <div className="min-w-0">
            <h2 id="legal-status-title" className="text-lg font-bold sm:text-xl">Legal Status Details</h2>
            <p className={`mt-1 break-words text-xs sm:text-sm ${mutedText}`}>{title}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close legal status details" className={`shrink-0 cursor-pointer rounded-lg p-2 ${isDark ? "hover:bg-gray-700" : "hover:bg-sky-100"}`}>
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          {loading && (
            <div role="status" className={`flex flex-col items-center justify-center gap-3 rounded-xl border py-10 ${isDark ? "border-emerald-600/30 bg-gray-700/40" : "border-emerald-200 bg-emerald-50/60"}`}>
              <div className={`h-10 w-10 animate-spin rounded-full border-4 ${isDark ? "border-emerald-900 border-t-emerald-400" : "border-emerald-100 border-t-emerald-600"}`} />
              <p className={`text-sm font-semibold ${isDark ? "text-emerald-300" : "text-emerald-700"}`}>Loading legal status...</p>
              <p className={`text-xs ${mutedText}`}>Please wait, fetching notices and legal history</p>
            </div>
          )}

          {!loading && error && (
            <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}

          {!loading && !error && data && (
            <>
              {/* Loan summary */}
              <dl className={`grid grid-cols-2 gap-x-6 gap-y-3 rounded-xl border p-4 text-sm sm:grid-cols-4 ${isDark ? "border-gray-700 bg-gray-900/40" : "border-gray-200 bg-gray-50"}`}>
                {[
                  ["Loan No", data.loan_no],
                  ["Approved Amount", formatRupees(data.approved_amount)],
                  ["ROI", data.roi ? `${data.roi}%` : null],
                  ["Tenure", data.tenure ? `${data.tenure} days` : null],
                  ["Process Fee", formatRupees(data.process_fee)],
                  ["GST", formatRupees(data.gst)],
                  ["Loan Status", LOAN_STATUS[data.loan_status] || data.loan_status],
                  ["Sanctioned By", data.admin?.name],
                ].map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className={`text-xs ${mutedText}`}>{label}</dt>
                    <dd className="mt-0.5 break-words font-semibold">{display(value)}</dd>
                  </div>
                ))}
              </dl>

              <Section heading="E-NACH Charge History" count={charges.length}>
                <div className={tableBox}>
                  <table className="w-full min-w-[640px] text-sm">
                    <thead className={headRow}>
                      <tr>
                        {["Scheduled At", "Charge Date", "Schedule By", "Transaction ID", "Amount"].map((label) => (
                          <th key={label} className={headCell}>{label}</th>
                        ))}
                        <th className={`px-2 py-2 text-left font-bold ${isDark ? "text-gray-300" : "text-gray-700"}`}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {charges.map((charge, index) => (
                        <tr key={charge.id || index} className={bodyRow}>
                          <td className={bodyCell}>{formatDate(charge.created_at, true)}</td>
                          <td className={`${bodyCell} font-medium`}>{formatDate(charge.chargedate)}</td>
                          <td className={bodyCell}>{display(charge.admin?.name)}</td>
                          <td className={`${bodyCell} font-mono font-semibold ${isDark ? "text-emerald-300" : "text-emerald-600"}`}>{display(charge.transactionid)}</td>
                          <td className={`${bodyCell} font-bold`}>{formatRupees(charge.amounts)}</td>
                          <td className="px-2 py-2">
                            <div className="flex flex-col space-y-1 text-xs">
                              <span className={`rounded-full border px-2 py-0.5 text-center ${
                                charge.status_code === "0000"
                                  ? (isDark ? "border-green-700/30 bg-green-900/40 text-green-300" : "border-green-200 bg-green-100 text-green-800")
                                  : !charge.status_code || charge.status_code === "0300" || charge.status_code === "0398"
                                    ? (isDark ? "border-yellow-700/30 bg-yellow-900/40 text-yellow-300" : "border-yellow-200 bg-yellow-100 text-yellow-800")
                                    : (isDark ? "border-red-700/30 bg-red-900/40 text-red-300" : "border-red-200 bg-red-100 text-red-800")
                              }`}>
                                Code: {display(charge.status_code)}
                              </span>
                              <span className={mutedText}>Message: <span className="font-medium">{display(charge.message)}</span></span>
                              <span className={mutedText}>Reason: <span className="font-medium">{display(charge.reason)}</span></span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Section>

              <Section heading="Notices" count={notices.length}>
                <div className={tableBox}>
                  <table className="w-full min-w-[640px] text-sm">
                    <thead className={headRow}>
                      <tr>
                        {["Type", "Medium", "Demand Amount", "Demand Date", "Sent At", "Sent By"].map((label) => (
                          <th key={label} className={headCell}>{label}</th>
                        ))}
                        <th className={`px-2 py-2 text-left font-bold ${isDark ? "text-gray-300" : "text-gray-700"}`}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {notices.map((notice, index) => (
                        <tr key={notice.id || index} className={bodyRow}>
                          <td className={`${bodyCell} font-medium`}>{display(notice.types)}</td>
                          <td className={bodyCell}>{display(notice.medium)}</td>
                          <td className={`${bodyCell} font-bold`}>{formatRupees(notice.demand_amount)}</td>
                          <td className={bodyCell}>{formatDate(notice.demand_date)}</td>
                          <td className={bodyCell}>{formatDate(notice.created_at, true)}</td>
                          <td className={bodyCell}>{notice.admin?.name || (notice.medium === "AUTO" ? "System" : "N/A")}</td>
                          <td className="px-2 py-2">
                            <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${
                              notice.status === "SUCCESS"
                                ? (isDark ? "border-green-700/30 bg-green-900/40 text-green-300" : "border-green-200 bg-green-100 text-green-800")
                                : (isDark ? "border-red-700/30 bg-red-900/40 text-red-300" : "border-red-200 bg-red-100 text-red-800")
                            }`}>
                              {display(notice.status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Section>

              <Section heading="Legal Actions" count={legals.length}>
                <div className="space-y-2">
                  {legals.map((legal, index) => (
                    <dl key={legal.id || index} className={`grid grid-cols-2 gap-x-6 gap-y-2 rounded-xl border p-3 text-sm sm:grid-cols-4 ${isDark ? "border-emerald-600/30" : "border-emerald-200"}`}>
                      {legalFields(legal).map(([key, value]) => (
                        <div key={key} className="min-w-0">
                          <dt className={`text-xs capitalize ${mutedText}`}>{key.replace(/_/g, " ")}</dt>
                          <dd className="mt-0.5 break-words font-semibold">
                            {key.endsWith("_at") || key.endsWith("date") ? formatDate(value, key.endsWith("_at")) : display(value)}
                          </dd>
                        </div>
                      ))}
                      {legal.admin?.name && (
                        <div className="min-w-0">
                          <dt className={`text-xs ${mutedText}`}>Created By</dt>
                          <dd className="mt-0.5 break-words font-semibold">{legal.admin.name}</dd>
                        </div>
                      )}
                    </dl>
                  ))}
                </div>
              </Section>

            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
