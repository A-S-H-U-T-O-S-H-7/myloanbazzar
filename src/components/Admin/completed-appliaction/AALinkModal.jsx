"use client";

import { useEffect } from "react";
import { Copy, Share2, X } from "lucide-react";
import toast from "react-hot-toast";

export default function AALinkModal({ details, isDark, onClose }) {
  useEffect(() => {
    if (!details) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [details, onClose]);

  if (!details) return null;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(details.url);
      toast.success("AA link copied");
    } catch {
      toast.error("Could not copy the link. Please select and copy it manually.");
    }
  };

  const shareLink = async () => {
    const message = `Please complete your Account Aggregator consent: ${details.url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Account Aggregator link", text: "Please complete your Account Aggregator consent:", url: details.url });
      } catch (error) {
        if (error?.name !== "AbortError") toast.error("Could not open sharing. Please copy the link instead.");
      }
      return;
    }
    const digits = String(details.phone || "").replace(/\D/g, "");
    const whatsappPhone = digits.length === 10 ? `91${digits}` : digits.length === 12 && digits.startsWith("91") ? digits : "";
    window.open(`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="aa-link-title" className={`w-full max-w-xl rounded-2xl border p-6 shadow-2xl ${isDark ? "border-gray-700 bg-gray-800 text-gray-100" : "border-emerald-200 bg-white text-gray-800"}`}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="aa-link-title" className={`text-xl font-bold ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>AA Link</h2>
            <p className={`mt-1 text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}>{details.name || "Customer"} · Application {details.applicationId}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close AA link" className={`cursor-pointer rounded-lg p-2 ${isDark ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}><X size={20} /></button>
        </div>
        <label htmlFor="aa-onboarding-url" className="mb-2 block text-sm font-medium">Customer onboarding URL</label>
        <textarea id="aa-onboarding-url" readOnly value={details.url} onFocus={(event) => event.target.select()} rows={5} className={`w-full resize-none rounded-lg border p-3 text-sm break-all ${isDark ? "border-gray-600 bg-gray-900 text-gray-100" : "border-gray-300 bg-gray-50 text-gray-800"}`} />
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={copyLink} className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"><Copy size={16} />Copy Link</button>
          <button type="button" onClick={shareLink} className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"><Share2 size={16} />Share</button>
        </div>
      </div>
    </div>
  );
}
