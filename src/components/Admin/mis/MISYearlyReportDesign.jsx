"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronDown, ChevronUp, LoaderCircle, Table2 } from "lucide-react";
import { MISService } from "@/lib/services/MISService";

const groups = [
  ["MONTH", 1, "slate"], ["Total Disbursed", 2, "blue"], ["Total Collection", 2, "teal"],
  ["Partial Collection", 2, "violet"], ["Partial Pending", 5, "amber"], ["Balance O/S", 5, "rose"], ["Total Pending O/S", 6, "indigo"]
];
const headers = ["Month", "No. of Customer", "Amount", "No. of Customer", "Amount", "No. of Customer", "Amount", "No. of Customer", "Amount", "Normal Interest", "Penal Interest", "Penalty", "No. of Customer", "Amount", "Normal Interest", "Penal Interest", "Penalty", "No. of Customer", "Amount", "Normal Interest", "Penal Interest", "Penalty", "Total O/S"];
const tones = { slate: ["bg-slate-300 text-slate-950", "bg-slate-200 text-slate-900", "bg-slate-50"], blue: ["bg-blue-300 text-blue-950", "bg-blue-200 text-blue-950", "bg-blue-50"], teal: ["bg-teal-300 text-teal-950", "bg-teal-200 text-teal-950", "bg-teal-50"], violet: ["bg-violet-300 text-violet-950", "bg-violet-200 text-violet-950", "bg-violet-50"], amber: ["bg-amber-300 text-amber-950", "bg-amber-200 text-amber-950", "bg-amber-50"], rose: ["bg-rose-300 text-rose-950", "bg-rose-200 text-rose-950", "bg-rose-50"], indigo: ["bg-indigo-300 text-indigo-950", "bg-indigo-200 text-indigo-950", "bg-indigo-50"] };
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const asNumber = (value) => Number(value) || 0;
const display = (value) => value === undefined || value === null || value === "" ? "—" : Number(value).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const displayCustomerCount = (value) => value === undefined || value === null || value === "" ? "—" : Number(value).toLocaleString("en-IN", { maximumFractionDigits: 0 });
const customerCountColumns = new Set([0, 2, 4, 6, 11, 16]);

const MISYearlyReportDesign = ({ isDark }) => {
  const [year, setYear] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const years = useMemo(() => Array.from({ length: new Date().getFullYear() - 2017 }, (_, i) => new Date().getFullYear() - i), []);
  const columnTones = useMemo(() => groups.flatMap(([, count, tone]) => Array.from({ length: count }, () => tone)), []);

  useEffect(() => {
    if (!year) { setData({}); setError(""); return; }
    let active = true;
    const load = async () => {
      setLoading(true); setError("");
      const result = await MISService.getYearlyDisbursementData(year);
      if (!active) return;
      if (result.success) setData(result.data); else { setData({}); setError(result.message || "Failed to load yearly MIS data."); }
      setLoading(false);
    };
    load();
    return () => { active = false; };
  }, [year]);

  const rows = useMemo(() => year ? months.map((name, index) => {
    const report = data[`${year}-${String(index + 1).padStart(2, "0")}`] || {};
    const d = report.disbursment || {}, c = report.collection || {}, p = report.partial_collection || {}, b = report.balance || {}, t = report.total_pending_os || {};
    const outstanding = asNumber(t.total_amounts) + asNumber(t.normal_interest) + asNumber(t.penal_interest) + asNumber(t.penality);
    return { month: `${name}-${String(year).slice(-2)}`, values: [d.total_applications, d.total_amounts, c.total_applications, c.total_amounts, p.total_applications, p.total_amounts, p.total_applications, p.total_pending_amounts, p.total_pending_normal_interest, p.total_pending_penal_interest, p.total_pending_penalty, b.total_applications, b.total_amounts, b.total_normal_interest, b.total_penal_interest, b.total_penalty, t.total_applications, t.total_amounts, t.normal_interest, t.penal_interest, t.penality, outstanding] };
  }) : Array.from({ length: 3 }, () => ({ month: "", values: [] })), [data, year]);
  const totals = useMemo(() => Array.from({ length: 22 }, (_, columnIndex) => rows.reduce((sum, row) => sum + asNumber(row.values[columnIndex]), 0)), [rows]);

  const changeYear = (event) => { setYear(event.target.value); if (event.target.value) setExpanded(true); };
  const dark = isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white";

  return <section className={`overflow-hidden rounded-2xl border shadow-lg ${dark}`}>
    <div className={`flex flex-col gap-4 border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 ${isDark ? "border-gray-700" : "border-gray-100 bg-slate-50"}`}>
      <div><div className="flex items-center gap-2"><span className="rounded-lg bg-emerald-50 p-2"><Table2 className="h-5 w-5 text-emerald-600" /></span><h2 className={isDark ? "text-lg font-bold text-white" : "text-lg font-bold text-gray-900"}>Annual MIS Report</h2></div><p className={isDark ? "mt-1 text-sm text-gray-400" : "mt-1 text-sm text-gray-500"}>Select a year to view its monthly MIS summary.</p></div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center"><label className={isDark ? "flex items-center gap-2 text-sm font-semibold text-gray-200" : "flex items-center gap-2 text-sm font-semibold text-gray-700"}><CalendarDays className="h-4 w-4" />Year</label><select value={year} onChange={changeYear} className={`min-w-40 rounded-lg border px-3 py-2 text-sm font-medium ${isDark ? "border-gray-600 bg-gray-700 text-white" : "border-emerald-300 bg-white text-gray-900"}`}><option value="">Choose year</option>{years.map((item) => <option key={item} value={item}>{item}</option>)}</select><button type="button" onClick={() => setExpanded((value) => !value)} className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${isDark ? "border-gray-600 text-gray-100" : "border-gray-300 text-gray-700"}`}>{loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}{expanded ? "Collapse table" : "Expand table"}</button></div>
    </div>
    {expanded && <div className={isDark ? "bg-gray-900/20" : "bg-slate-50/70"}>
      {error && <p className="px-4 py-3 text-sm text-red-600">{error}</p>}
      <div className="relative">
        <div className="overflow-x-auto">
          <table className={`min-w-[2250px] border-separate border-spacing-0 border text-sm ${isDark ? "border-gray-600" : "border-slate-400"}`}>
            <thead>
              <tr>{groups.map(([label, count, tone]) => <th key={label} colSpan={count} className={`h-[52px] border-b border-r border-slate-400/80 px-3 text-center text-xs font-bold uppercase ${isDark ? "bg-gray-700 text-gray-100" : tones[tone][0]}`}>{label}</th>)}</tr>
              <tr>{headers.map((label, index) => <th key={`${label}-${index}`} className={`h-[66px] min-w-[105px] border-b border-r px-3 text-left text-xs font-semibold ${isDark ? "border-gray-600 bg-gray-700 text-gray-200" : `${tones[columnTones[index]][1]} border-slate-400/80`}`}>{label}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => <tr key={rowIndex} className="h-11">{columnTones.map((tone, index) => <td key={index} className={`border-b border-r px-3 text-right text-xs tabular-nums ${isDark ? "border-gray-700 bg-gray-800/40 text-gray-200" : `${tones[tone][2]} border-slate-300 text-slate-700`}`}>{year && index > 0 ? (customerCountColumns.has(index - 1) ? displayCustomerCount(row.values[index - 1]) : display(row.values[index - 1])) : ""}</td>)}</tr>)}
            </tbody>
            {year && <tfoot><tr className="h-12">{columnTones.map((tone, index) => <td key={index} className={`border-r border-t-2 px-3 text-right text-xs font-bold tabular-nums ${isDark ? "border-gray-500 bg-gray-700 text-white" : `${tones[tone][1]} border-slate-500 text-slate-900`}`}>{index > 0 ? (customerCountColumns.has(index - 1) ? displayCustomerCount(totals[index - 1]) : display(totals[index - 1])) : ""}</td>)}</tr></tfoot>}
          </table>
        </div>
        <div className="pointer-events-none absolute left-0 top-0 z-30">
          <table className={`w-[105px] border-separate border-spacing-0 border text-sm shadow-lg ${isDark ? "border-gray-600 bg-gray-800" : "border-slate-400 bg-white"}`}>
            <thead>
              <tr><th className={`h-[52px] border-b border-r border-slate-400/80 px-3 text-center text-xs font-bold uppercase ${isDark ? "bg-gray-700 text-gray-100" : tones.slate[0]}`}>MONTH</th></tr>
              <tr><th className={`h-[66px] border-b border-r border-slate-400/80 px-3 text-left text-xs font-semibold ${isDark ? "bg-gray-700 text-gray-200" : tones.slate[1]}`}>Month</th></tr>
            </thead>
            <tbody>{rows.map((row, index) => <tr key={index} className="h-11"><td className={`border-b border-r border-slate-300 px-3 text-xs font-semibold ${isDark ? "border-gray-700 bg-gray-800 text-gray-200" : `${tones.slate[2]} text-slate-700`}`}>{row.month}</td></tr>)}</tbody>
            {year && <tfoot><tr className="h-12"><td className={`border-r border-t-2 border-slate-500 px-3 text-left text-xs font-bold ${isDark ? "bg-gray-700 text-white" : `${tones.slate[1]} text-slate-900`}`}>TOTAL ({year})</td></tr></tfoot>}
          </table>
        </div>
      </div>
    </div>}
  </section>;
};

export default MISYearlyReportDesign;
