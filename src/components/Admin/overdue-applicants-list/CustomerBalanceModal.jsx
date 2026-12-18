"use client";

import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, X } from "lucide-react";

const display = (value) =>
  value === null || value === undefined || value === "" ? "—" : value;

const formatRupees = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : "—";
};

const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};

// The FI schema returns a single object instead of an array when there is one entry.
const toArray = (value) => (Array.isArray(value) ? value : value ? [value] : []);

// Flatten fi_details ({ "<FIP name>": [account, ...] }) into one entry per account.
export const getBalanceAccounts = (report) =>
  Object.entries(report?.fi_details || {}).flatMap(([fip, accounts]) =>
    toArray(accounts).map((entry) => {
      const account = entry?.decrypted_data?.Account || {};
      return {
        fip: fip.replace(/-FIP$/, ""),
        maskedAccount: entry?.masked_account || account.maskedAccNumber,
        summary: account.Summary || {},
        pendingAmount: toArray(account.Summary?.PendingTxns?.PendingTxn)
          .reduce((total, txn) => total + (Number(txn.amount) || 0), 0),
      };
    })
  );

export default function CustomerBalanceModal({ report, title, isDark, onClose }) {
  useEffect(() => {
    if (!report) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [report, onClose]);

  const accounts = useMemo(() => getBalanceAccounts(report), [report]);

  if (!report) return null;

  const skipped = toArray(report.skipped_accounts);
  const mutedText = isDark ? "text-gray-400" : "text-gray-600";
  const panelStyle = isDark ? "border-gray-700 bg-gray-900/60" : "border-gray-200 bg-gray-50";

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-2 sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="customer-balance-title" className={`flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${isDark ? "border-gray-700 bg-gray-800 text-gray-100" : "border-emerald-200 bg-white text-gray-900"}`}>
        <div className={`flex shrink-0 items-start justify-between gap-3 border-b px-4 py-3 sm:px-6 ${isDark ? "border-gray-700" : "border-gray-200"}`}>
          <div className="min-w-0">
            <h2 id="customer-balance-title" className="text-lg font-bold sm:text-xl">Customer bank balance</h2>
            <p className={`mt-1 break-words text-xs sm:text-sm ${mutedText}`}>
              {title} · Fetched {formatDateTime(report.report_fetch_time)}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close bank balance" className={`shrink-0 cursor-pointer rounded-lg p-2 ${isDark ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}><X size={20} /></button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          {accounts.length === 0 && (
            <p className={`rounded-xl border p-4 text-sm ${panelStyle}`}>No account balance was returned.</p>
          )}

          {accounts.map((account, index) => (
            <section key={`${account.fip}-${account.maskedAccount}-${index}`} className={`space-y-3 rounded-xl border p-3 sm:p-4 ${panelStyle}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold">{account.fip} · {display(account.maskedAccount)}</h3>
                <span className={`text-xs ${mutedText}`}>{display(account.summary.accountSubType)} · {display(account.summary.status)}</span>
              </div>

              <div className={`rounded-xl border p-3 ${isDark ? "border-emerald-700 bg-emerald-950/40" : "border-emerald-200 bg-emerald-50"}`}>
                <p className={`text-xs font-medium ${mutedText}`}>Current balance</p>
                <p className={`mt-1 text-2xl font-bold ${isDark ? "text-emerald-300" : "text-emerald-800"}`}>{formatRupees(account.summary.currentBalance)}</p>
                <p className={`mt-1 text-xs ${mutedText}`}>As of {formatDateTime(account.summary.balanceDateTime)}</p>
              </div>

              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
                {[
                  ["IFSC", account.summary.ifsc],
                  ["Branch", account.summary.branch],
                  ["Account type", account.summary.accountType],
                  ["Facility", account.summary.facility],
                  ["OD limit", formatRupees(account.summary.currentODLimit)],
                  ["Pending transactions", formatRupees(account.pendingAmount)],
                ].map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className={`text-xs ${mutedText}`}>{label}</dt>
                    <dd className="mt-0.5 break-words font-semibold">{display(value)}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}

          {skipped.length > 0 && (
            <section className={`rounded-xl border p-3 text-sm ${isDark ? "border-amber-700 bg-amber-950/30" : "border-amber-200 bg-amber-50"}`}>
              <p className="mb-1 font-semibold">Skipped accounts ({skipped.length})</p>
              <ul className={`space-y-1 text-xs ${mutedText}`}>
                {skipped.map((item, index) => (
                  <li key={index} className="break-all">
                    {typeof item === "object" ? [item.status, item.message, item.consent_id].filter(Boolean).join(" · ") || JSON.stringify(item) : String(item)}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {report.source_report && (
            <a href={report.source_report} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-sky-500 hover:underline">
              Source JSON <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
