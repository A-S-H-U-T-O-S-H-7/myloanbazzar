"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, X } from "lucide-react";

const formatRupees = (value) => {
  if (value === null || value === undefined || value === "") return "N/A";
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
    : "N/A";
};

const formatSalaryHistory = (detail) => String(detail || "")
  .split("|")
  .map((entry) => entry.trim())
  .filter(Boolean)
  .map((entry) => {
    const match = entry.match(/^(\d{4})-(\d{2})\s*:\s*(?:Rs\.?\s*)?([\d,]+(?:\.\d+)?)$/i);
    if (!match) return { period: entry, amount: "" };

    const month = Number(match[2]);
    const period = month >= 1 && month <= 12
      ? new Date(Number(match[1]), month - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
      : `${match[1]}-${match[2]}`;
    return { period, amount: formatRupees(match[3].replaceAll(",", "")) };
  });

export default function AAFilesModal({ details, isDark, onClose }) {
  useEffect(() => {
    if (!details) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [details, onClose]);

  if (!details) return null;

  const income = details.incomeAnalysis;
  const salaryHistory = formatSalaryHistory(income?.salary_months_detail);
  const mutedText = isDark ? "text-gray-400" : "text-gray-600";
  const panelStyle = isDark ? "border-gray-700 bg-gray-900/60" : "border-gray-200 bg-gray-50";

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-2 sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="aa-files-title" className={`flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${isDark ? "border-gray-700 bg-gray-800 text-gray-100" : "border-emerald-200 bg-white text-gray-900"}`}>
        <div className={`flex shrink-0 items-start justify-between gap-3 border-b px-4 py-3 sm:px-6 ${isDark ? "border-gray-700" : "border-gray-200"}`}>
          <div className="min-w-0">
            <h2 id="aa-files-title" className="text-lg font-bold sm:text-xl">Account Aggregator details</h2>
            <p className={`mt-1 break-words text-xs sm:text-sm ${mutedText}`}>{details.name || "Customer"} · Application {details.applicationId}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close AA details" className={`shrink-0 cursor-pointer rounded-lg p-2 ${isDark ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}><X size={20} /></button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          <section aria-labelledby="aa-income-title">
            <h3 id="aa-income-title" className="mb-2 text-base font-semibold">Salary summary</h3>
            {income ? (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <div className={`col-span-2 rounded-xl border p-3 sm:col-span-1 ${isDark ? "border-emerald-700 bg-emerald-950/40" : "border-emerald-200 bg-emerald-50"}`}>
                    <p className={`text-xs font-medium ${mutedText}`}>Effective monthly salary</p>
                    <p className={`mt-1 text-xl font-bold sm:text-2xl ${isDark ? "text-emerald-300" : "text-emerald-800"}`}>{formatRupees(income.salary_effective)}</p>
                    {income.monthly_cash_flow_label && <p className={`mt-1 text-xs ${mutedText}`}>{income.monthly_cash_flow_label}</p>}
                  </div>
                  {[
                    ["Monthly cash flow", income.monthly_cash_flow],
                    ["Average monthly income", income.average_monthly_income],
                  ].map(([label, value]) => (
                    <div key={label} className={`min-w-0 rounded-xl border p-3 ${panelStyle}`}>
                      <p className={`text-xs font-medium ${mutedText}`}>{label}</p>
                      <p className="mt-1 break-words text-base font-semibold sm:text-xl">{formatRupees(value)}</p>
                    </div>
                  ))}
                </div>

                {salaryHistory.length > 0 && (
                  <div className={`rounded-xl border p-3 ${panelStyle}`}>
                    <div className="mb-2 flex flex-wrap items-baseline justify-between gap-1">
                      <h4 className="text-sm font-semibold">Salary by month</h4>
                      {income.salary_months_used !== null && income.salary_months_used !== undefined && (
                        <span className={`text-xs ${mutedText}`}>{income.salary_months_used} months used</span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {salaryHistory.map(({ period, amount }, index) => (
                        <div key={`${period}-${index}`} className={`min-w-0 rounded-lg border px-2 py-1.5 ${isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}>
                          <span className={`text-xs ${mutedText}`}>{period}</span>
                          {amount && <span className="block text-sm font-semibold">{amount}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <details className={`rounded-xl border px-3 py-2 ${panelStyle}`}>
                  <summary className="cursor-pointer text-sm font-medium">More income details</summary>
                  <dl className="mt-3 grid gap-x-6 gap-y-3 border-t pt-3 sm:grid-cols-2">
                    {[
                      ["Salary period average", formatRupees(income.salary_avg_period)],
                      ...(salaryHistory.length === 0 ? [["Salary months used", income.salary_months_used ?? "N/A"]] : []),
                      ["Recurring average", formatRupees(income.recurring_avg)],
                      ["Income consistency", formatRupees(income.income_consistency)],
                      ["Total income", formatRupees(income.total_income)],
                      ["Income transactions", income.total_income_transactions ?? "N/A"],
                    ].map(([label, value]) => (
                      <div key={label} className="min-w-0">
                        <dt className={`text-xs ${mutedText}`}>{label}</dt>
                        <dd className="mt-0.5 break-words text-sm font-semibold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              </div>
            ) : (
              <div className={`rounded-xl border p-4 text-sm ${panelStyle}`}>{details.metricsError || "Salary details are unavailable."}</div>
            )}
          </section>

          <section aria-labelledby="aa-files-list-title">
            <h3 id="aa-files-list-title" className="mb-2 text-base font-semibold">Available files <span className={`text-sm font-normal ${mutedText}`}>({details.files.length})</span></h3>
            {details.files.length === 0 ? (
              <p className={`rounded-xl border p-4 text-sm ${panelStyle}`}>No files are available for this application.</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {details.files.map((file, index) => (
                  <div key={`${file.path || file.name || "file"}-${index}`} className={`flex min-w-0 flex-col justify-between gap-2 rounded-xl border p-3 ${panelStyle}`}>
                    <div className="min-w-0">
                      <p className="break-words text-sm font-medium">{file.name || file.path || `File ${index + 1}`}</p>
                      {file.folder && <p className={`mt-1 break-words text-xs ${mutedText}`}>{file.folder}</p>}
                    </div>
                    {file.url ? (
                      <a href={file.url} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-1 text-sm font-medium text-sky-500 hover:underline">
                        Open file <ExternalLink size={14} />
                      </a>
                    ) : (
                      <p className={`text-xs ${mutedText}`}>File link unavailable</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
}
