"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import { smsAPI } from "@/lib/services/SmsServices";
import { APPLICATION_STATUS } from "@/utils/applicationStatus";

const statusOptions = Object.values(APPLICATION_STATUS);

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value.replace(" ", "T"));
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-IN", { dateStyle: "medium" });
};

export default function SmsFilterModal({ sms, isDark, onClose, onFiltered }) {
  const [application, setApplication] = useState(1);
  const [count, setCount] = useState(200);
  const [order, setOrder] = useState("asc");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!sms) return;
    setApplication(1);
    setCount(200);
    setOrder("asc");
    setResult(null);
  }, [sms]);

  useEffect(() => {
    if (!sms) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loading) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sms, loading, onClose]);

  if (!sms) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const filters = { count: Number(count), order };
    if (!Number.isInteger(filters.count) || filters.count < 1) {
      toast.error("Count must be at least 1.");
      return;
    }

    setLoading(true);
    try {
      const payload = { application: Number(application), filters };
      const response = await smsAPI.filterSms(sms.id, payload);
      if (response?.success === false) throw new Error(response?.message);
      const nextResult = {
        applicationName: response?.application,
        total: response?.total ?? 0,
        customers: Array.isArray(response?.data?.data) ? response.data.data : [],
      };
      setResult(nextResult);
      if (nextResult.total === 0) {
        toast.error("No customers match this filter.");
      } else {
        onFiltered(sms.id);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Failed to apply filter.");
    } finally {
      setLoading(false);
    }
  };

  const mutedText = isDark ? "text-gray-400" : "text-gray-500";
  const inputStyle = `w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${
    isDark ? "border-gray-600 bg-gray-900 text-gray-100" : "border-gray-300 bg-white text-gray-900"
  }`;
  const labelStyle = `mb-1 block text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-700"}`;
  const cell = `border-b px-2 py-1.5 text-left ${isDark ? "border-gray-700" : "border-gray-200"}`;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-2 sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget && !loading) onClose(); }}>
      <form onSubmit={handleSubmit} role="dialog" aria-modal="true" aria-labelledby="sms-filter-title" className={`flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${isDark ? "border-gray-700 bg-gray-800 text-gray-100" : "border-emerald-200 bg-white text-gray-900"}`}>
        <div className={`flex shrink-0 items-start justify-between gap-3 border-b px-4 py-3 sm:px-6 ${isDark ? "border-gray-700" : "border-gray-200"}`}>
          <div className="min-w-0">
            <h2 id="sms-filter-title" className="text-lg font-bold sm:text-xl">Filter customers</h2>
            <p className={`mt-1 break-words text-xs sm:text-sm ${mutedText}`}>{sms.subject}</p>
          </div>
          <button type="button" onClick={onClose} disabled={loading} aria-label="Close" className={`cursor-pointer rounded-lg p-2 disabled:opacity-50 ${isDark ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}><X size={20} /></button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="sms-filter-application" className={labelStyle}>Application status</label>
              <select id="sms-filter-application" value={application} onChange={(event) => setApplication(event.target.value)} className={inputStyle}>
                {statusOptions.map((status) => (
                  <option key={status.id} value={status.id}>{status.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sms-filter-count" className={labelStyle}>Count</label>
              <input id="sms-filter-count" type="number" min={1} value={count} onChange={(event) => setCount(event.target.value)} className={inputStyle} />
            </div>
            <div>
              <label htmlFor="sms-filter-order" className={labelStyle}>Order</label>
              <select id="sms-filter-order" value={order} onChange={(event) => setOrder(event.target.value)} className={inputStyle}>
                <option value="asc">Oldest first</option>
                <option value="desc">Newest first</option>
              </select>
            </div>
          </div>

          {result && (
            <section className={`rounded-xl border p-3 ${isDark ? "border-gray-700 bg-gray-900/60" : "border-gray-200 bg-gray-50"}`}>
              <p className="mb-2 text-sm font-semibold">
                {result.total} {result.applicationName || ""} customers found
              </p>
              {result.customers.length > 0 && (
                <div className="max-h-[40dvh] overflow-auto">
                  <table className="w-full min-w-[520px] text-xs sm:text-sm">
                    <thead className={`sticky top-0 ${isDark ? "bg-gray-900 text-gray-400" : "bg-gray-50 text-gray-500"}`}>
                      <tr>
                        {["#", "Name", "Phone", "Application ID", "Applied On"].map((label) => (
                          <th key={label} scope="col" className={`${cell} font-semibold`}>{label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.customers.map((customer, index) => (
                        <tr key={`${customer.application_id}-${index}`}>
                          <td className={cell}>{index + 1}</td>
                          <td className={cell}>{customer.name || "—"}</td>
                          <td className={cell}>{customer.phone || "—"}</td>
                          <td className={cell}>{customer.application_id ?? "—"}</td>
                          <td className={`${cell} whitespace-nowrap`}>{formatDate(customer.applied_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>

        <div className={`flex shrink-0 justify-end gap-2 border-t px-4 py-3 sm:px-6 ${isDark ? "border-gray-700" : "border-gray-200"}`}>
          <button type="button" onClick={onClose} disabled={loading} className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50 ${isDark ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}>
            {result?.total ? "Done" : "Cancel"}
          </button>
          <button type="submit" disabled={loading} className="cursor-pointer rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50">
            {loading ? "Applying..." : "Apply Filter"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
