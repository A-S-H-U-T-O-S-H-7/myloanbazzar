"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import { smsAPI } from "@/lib/services/SmsServices";

const variables = ["customer_name", "company_name"];

// Create a new SMS, or edit `sms` when one is passed.
export default function SmsFormModal({ open, sms, isDark, onClose, onSaved }) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const messageRef = useRef(null);
  const isEdit = Boolean(sms);

  useEffect(() => {
    if (!open) return;
    setSubject(sms?.subject || "");
    setMessage(sms?.message || "");
  }, [open, sms]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  // Insert {{variable}} at the cursor position in the message box.
  const insertVariable = (name) => {
    const tag = `{{${name}}}`;
    const box = messageRef.current;
    const start = box?.selectionStart ?? message.length;
    const end = box?.selectionEnd ?? message.length;
    setMessage(message.slice(0, start) + tag + message.slice(end));
    requestAnimationFrame(() => {
      box?.focus();
      box?.setSelectionRange(start + tag.length, start + tag.length);
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = { subject: subject.trim(), message: message.trim() };
    if (!payload.subject || !payload.message) {
      toast.error("Subject and message are required.");
      return;
    }

    setSaving(true);
    try {
      const response = isEdit
        ? await smsAPI.updateSms(sms.id, payload)
        : await smsAPI.createSms(payload);
      if (response?.success === false) throw new Error(response?.message);
      toast.success(response?.message || (isEdit ? "SMS updated." : "SMS created."));
      onSaved();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Failed to save SMS.");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = `w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${
    isDark ? "border-gray-600 bg-gray-900 text-gray-100" : "border-gray-300 bg-white text-gray-900"
  }`;
  const labelStyle = `mb-1 block text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-700"}`;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-2 sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}>
      <form onSubmit={handleSubmit} role="dialog" aria-modal="true" aria-labelledby="sms-form-title" className={`flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${isDark ? "border-gray-700 bg-gray-800 text-gray-100" : "border-emerald-200 bg-white text-gray-900"}`}>
        <div className={`flex shrink-0 items-center justify-between gap-3 border-b px-4 py-3 sm:px-6 ${isDark ? "border-gray-700" : "border-gray-200"}`}>
          <h2 id="sms-form-title" className="text-lg font-bold sm:text-xl">{isEdit ? "Edit SMS" : "Create SMS"}</h2>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Close" className={`cursor-pointer rounded-lg p-2 disabled:opacity-50 ${isDark ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}><X size={20} /></button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
          <div>
            <label htmlFor="sms-subject" className={labelStyle}>Subject</label>
            <input id="sms-subject" value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={255} placeholder="e.g. Diwali Celebration" className={inputStyle} />
          </div>

          <div>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="sms-message" className={labelStyle}>Message</label>
              <div className="flex flex-wrap gap-1">
                {variables.map((name) => (
                  <button key={name} type="button" onClick={() => insertVariable(name)} className={`cursor-pointer rounded border px-2 py-0.5 text-xs font-medium ${isDark ? "border-emerald-700 bg-emerald-900/40 text-emerald-300 hover:bg-emerald-900/70" : "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}>
                    + {name}
                  </button>
                ))}
              </div>
            </div>
            <textarea id="sms-message" ref={messageRef} value={message} onChange={(event) => setMessage(event.target.value)} rows={9} placeholder="Dear *{{customer_name}}*, ..." className={`${inputStyle} resize-y font-mono`} />
            <p className={`mt-1 text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>{message.length} characters</p>
          </div>
        </div>

        <div className={`flex shrink-0 justify-end gap-2 border-t px-4 py-3 sm:px-6 ${isDark ? "border-gray-700" : "border-gray-200"}`}>
          <button type="button" onClick={onClose} disabled={saving} className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50 ${isDark ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}>Cancel</button>
          <button type="submit" disabled={saving} className="cursor-pointer rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50">
            {saving ? "Saving..." : isEdit ? "Update" : "Create"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
