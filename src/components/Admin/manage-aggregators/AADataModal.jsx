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
    ? `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
    : "—";
};

const formatDate = (value, withTime = false) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-IN", withTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" });
};

// The FI schema returns a single object instead of an array when there is one entry.
const toArray = (value) => (Array.isArray(value) ? value : value ? [value] : []);

// Flatten fi_details ({ "<FIP name>": [account, ...] }) into a list of accounts.
const getAccounts = (report) =>
  Object.entries(report?.fi_details || {}).flatMap(([fip, accounts]) =>
    toArray(accounts).map((entry) => {
      const account = entry?.decrypted_data?.Account || {};
      const transactions = toArray(account.Transactions?.Transaction);
      const sum = (type) => transactions
        .filter((txn) => String(txn.type).toUpperCase() === type)
        .reduce((total, txn) => total + (Number(txn.amount) || 0), 0);

      return {
        fip,
        maskedAccount: entry?.masked_account || account.maskedAccNumber,
        holder: toArray(account.Profile?.Holders?.Holder)[0] || {},
        summary: account.Summary || {},
        transactions,
        totalCredit: sum("CREDIT"),
        totalDebit: sum("DEBIT"),
      };
    })
  );

export default function AADataModal({ data, title, isDark, onClose }) {
  useEffect(() => {
    if (!data) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [data, onClose]);

  const accounts = useMemo(() => getAccounts(data), [data]);

  if (!data) return null;

  const mutedText = isDark ? "text-gray-400" : "text-gray-600";
  const panelStyle = isDark ? "border-gray-700 bg-gray-900/60" : "border-gray-200 bg-gray-50";
  const cell = `border-b px-2 py-1.5 text-left ${isDark ? "border-gray-700" : "border-gray-200"}`;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-2 sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="aa-data-title" className={`flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${isDark ? "border-gray-700 bg-gray-800 text-gray-100" : "border-emerald-200 bg-white text-gray-900"}`}>
        <div className={`flex shrink-0 items-start justify-between gap-3 border-b px-4 py-3 sm:px-6 ${isDark ? "border-gray-700" : "border-gray-200"}`}>
          <div className="min-w-0">
            <h2 id="aa-data-title" className="text-lg font-bold sm:text-xl">Bank statement data</h2>
            <p className={`mt-1 break-words text-xs sm:text-sm ${mutedText}`}>
              {title} · {formatDate(data.statement_start_date || data.start_date)} – {formatDate(data.statement_end_date || data.end_date)}
              {" · "}Fetched {formatDate(data.report_fetch_time, true)}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close bank statement data" className={`shrink-0 cursor-pointer rounded-lg p-2 ${isDark ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}><X size={20} /></button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          <div className="flex flex-wrap gap-3 text-sm">
            {[["PDF statement", data.pdf_report], ["Source JSON", data.source_report]].map(([label, url]) => url && (
              <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-sky-500 hover:underline">
                {label} <ExternalLink size={14} />
              </a>
            ))}
            <span className={mutedText}>Download links expire about 30 minutes after fetching.</span>
          </div>

          {accounts.length === 0 && (
            <p className={`rounded-xl border p-4 text-sm ${panelStyle}`}>No account data was returned for this consent.</p>
          )}

          {accounts.map((account, index) => (
            <section key={`${account.fip}-${account.maskedAccount}-${index}`} className={`space-y-3 rounded-xl border p-3 sm:p-4 ${panelStyle}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold">{account.fip.replace(/-FIP$/, "")} · {display(account.maskedAccount)}</h3>
                <span className={`text-xs ${mutedText}`}>{display(account.summary.accountSubType)} · {display(account.summary.status)}</span>
              </div>

              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Holder", account.holder.name],
                  ["PAN", account.holder.pan],
                  ["Mobile", account.holder.mobile],
                  ["Email", account.holder.email],
                  ["IFSC", account.summary.ifsc],
                  ["Branch", account.summary.branch],
                  ["Current balance", formatRupees(account.summary.currentBalance)],
                  ["Opened on", formatDate(account.summary.openingDate)],
                  ["Total credits", formatRupees(account.totalCredit)],
                  ["Total debits", formatRupees(account.totalDebit)],
                  ["Transactions", account.transactions.length],
                ].map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className={`text-xs ${mutedText}`}>{label}</dt>
                    <dd className="mt-0.5 break-words font-semibold">{display(value)}</dd>
                  </div>
                ))}
              </dl>

              {account.transactions.length > 0 && (
                <details>
                  <summary className="cursor-pointer text-sm font-medium">Transactions ({account.transactions.length})</summary>
                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full min-w-[720px] text-xs sm:text-sm">
                      <thead className={mutedText}>
                        <tr>
                          {["Date", "Narration", "Mode", "Debit", "Credit", "Balance"].map((label) => (
                            <th key={label} scope="col" className={`${cell} font-semibold`}>{label}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {account.transactions.map((txn, txnIndex) => {
                          const isCredit = String(txn.type).toUpperCase() === "CREDIT";
                          return (
                            <tr key={txn.txnId || txnIndex}>
                              <td className={`${cell} whitespace-nowrap`}>{formatDate(txn.transactionTimestamp || txn.valueDate, true)}</td>
                              <td className={`${cell} break-all`}>{display(txn.narration)}</td>
                              <td className={cell}>{display(txn.mode)}</td>
                              <td className={`${cell} text-red-500`}>{isCredit ? "" : formatRupees(txn.amount)}</td>
                              <td className={`${cell} text-emerald-500`}>{isCredit ? formatRupees(txn.amount) : ""}</td>
                              <td className={cell}>{formatRupees(txn.transactionalBalance)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
