"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import { smsAPI } from "@/lib/services/SmsServices";

// Split pasted text into unique 10 digit mobile numbers.
const parseMobiles = (text) => {
  const parts = text.split(/[\s,;]+/).map((value) => value.trim()).filter(Boolean);
  return {
    valid: [...new Set(parts.filter((value) => /^[6-9]\d{9}$/.test(value)))],
    invalid: parts.filter((value) => !/^[6-9]\d{9}$/.test(value)),
  };
};

export default function SmsTestModal({ sms, isDark, onClose, onTested }) {
  const [mobilesText, setMobilesText] = useState("");
  const [sending, setSending] = useState(false);
  const [gateway, setGateway] = useState(null);

  useEffect(() => {
    setMobilesText("");
    setGateway(null);
  }, [sms]);

  useEffect(() => {
    if (!sms) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !sending) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sms, sending, onClose]);

  if (!sms) return null;

  const { valid, invalid } = parseMobiles(mobilesText);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (invalid.length) {
      toast.error(`Invalid mobile number: ${invalid.join(", ")}`);
      return;
    }
    if (!valid.length) {
      toast.error("Enter at least one mobile number.");
      return;
    }

    setSending(true);
    try {
      const response = await smsAPI.testSms(sms.id, valid.map(Number));
      if (response?.success === false) throw new Error(response?.message);
      toast.success(response?.message || "Test SMS sent.");
      setGateway(response?.gateway || {});
      onTested(sms.id);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Failed to send test SMS.");
    } finally {
      setSending(false);
    }
  };

  const mutedText = isDark ? "text-gray-400" : "text-gray-500";

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-2 sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget && !sending) onClose(); }}>
      <form onSubmit={handleSubmit} role="dialog" aria-modal="true" aria-labelledby="sms-test-title" className={`flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border shadow-2xl ${isDark ? "border-gray-700 bg-gray-800 text-gray-100" : "border-emerald-200 bg-white text-gray-900"}`}>
        <div className={`flex shrink-0 items-start justify-between gap-3 border-b px-4 py-3 sm:px-6 ${isDark ? "border-gray-700" : "border-gray-200"}`}>
          <div className="min-w-0">
            <h2 id="sms-test-title" className="text-lg font-bold sm:text-xl">Test SMS</h2>
            <p className={`mt-1 break-words text-xs sm:text-sm ${mutedText}`}>{sms.subject}</p>
          </div>
          <button type="button" onClick={onClose} disabled={sending} aria-label="Close" className={`cursor-pointer rounded-lg p-2 disabled:opacity-50 ${isDark ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}><X size={20} /></button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
          <div>
            <label htmlFor="sms-test-mobiles" className={`mb-1 block text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-700"}`}>Mobile numbers</label>
            <textarea
              id="sms-test-mobiles"
              value={mobilesText}
              onChange={(event) => setMobilesText(event.target.value)}
              rows={3}
              placeholder="9569584126, 9999014298"
              className={`w-full resize-y rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${isDark ? "border-gray-600 bg-gray-900 text-gray-100" : "border-gray-300 bg-white text-gray-900"}`}
            />
            <p className={`mt-1 text-xs ${mutedText}`}>Separate numbers with commas, spaces or new lines · {valid.length} valid</p>
          </div>

          {gateway && (
            <div className={`rounded-xl border p-3 text-sm ${isDark ? "border-emerald-700 bg-emerald-950/40" : "border-emerald-200 bg-emerald-50"}`}>
              <p className="mb-2 font-semibold">Test SMS sent. You can now set the filter.</p>
              <ul className="space-y-1">
                {Object.entries(gateway).map(([mobile, reference]) => (
                  <li key={mobile} className="flex flex-wrap justify-between gap-2">
                    <span>{mobile}</span>
                    <span className={`break-all text-xs ${mutedText}`}>{reference}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className={`flex shrink-0 justify-end gap-2 border-t px-4 py-3 sm:px-6 ${isDark ? "border-gray-700" : "border-gray-200"}`}>
          <button type="button" onClick={onClose} disabled={sending} className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50 ${isDark ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}>
            {gateway ? "Done" : "Cancel"}
          </button>
          <button type="submit" disabled={sending} className="cursor-pointer rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50">
            {sending ? "Sending..." : gateway ? "Send Again" : "Send Test"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
