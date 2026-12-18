import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { overdueApplicantService } from "@/lib/services/OverdueApplicantServices";

const displayValue = (value) => {
  if (value === null || value === undefined || value === "") return "N/A";
  return typeof value === "object" ? JSON.stringify(value) : String(value);
};

const displayDate = (value) => {
  if (!value) return "N/A";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? displayValue(value)
    : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};

const displayAmount = (value) => {
  if (value === null || value === undefined || value === "") return "N/A";
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount)
    : displayValue(value);
};

const DemandNoticeDetailsModal = ({ applicant, onClose, isDark }) => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const loadNotices = async () => {
      setLoading(true);
      setError("");
      setNotices([]);
      try {
        const applicationId = applicant.application_id || applicant.id;
        if (!applicationId) throw new Error("Application ID is unavailable");
        const data = await overdueApplicantService.getDemandNotices(applicationId, controller.signal);
        if (!controller.signal.aborted) setNotices(data);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err?.response?.data?.message || err?.message || "Failed to load demand notices");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    loadNotices();
    return () => controller.abort();
  }, [applicant.application_id, applicant.id]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const fields = (notice) => [
    ["Notice ID", notice.id],
    ["Application ID", notice.application_id],
    ["Status", notice.status],
    ["Medium", notice.medium],
    ["Type", notice.types],
    ["Demand amount", displayAmount(notice.demand_amount)],
    ["Demand date", displayDate(notice.demand_date)],
    ["Errors", notice.errors],
    ["Admin ID", notice.admin_id],
    ["Created at", displayDate(notice.created_at)],
    ["Updated at", displayDate(notice.updated_at)],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="demand-notice-title"
        className={`w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-xl shadow-xl ${isDark ? "bg-gray-800 text-gray-100" : "bg-white text-gray-900"}`}
      >
        <div className={`sticky top-0 flex items-center justify-between gap-4 border-b p-5 ${isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}>
          <div>
            <h2 id="demand-notice-title" className="text-lg font-semibold">Demand notice details</h2>
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>{applicant.name} · {applicant.loanNo}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close demand notice details" className="cursor-pointer rounded-lg p-1 hover:bg-gray-500/20">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="space-y-4 p-5" aria-live="polite">
          {loading && <p>Loading demand notices...</p>}
          {!loading && error && <p role="alert" className="text-red-500">{error}</p>}
          {!loading && !error && notices.length === 0 && <p>No demand notices found for this applicant.</p>}
          {!loading && !error && notices.map((notice, index) => (
            <div key={notice.id ?? index} className={`rounded-lg border p-4 ${isDark ? "border-gray-700" : "border-gray-200"}`}>
              {notices.length > 1 && <h3 className="mb-3 font-semibold">Notice {index + 1}</h3>}
              <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                {fields(notice).map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>{label}</dt>
                    <dd className="break-words text-sm font-medium">{displayValue(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DemandNoticeDetailsModal;
