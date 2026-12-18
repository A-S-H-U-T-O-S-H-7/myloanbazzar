"use client";

import { useCallback, useRef, useState } from "react";
import { overdueApplicantAPI } from "@/lib/services/OverdueApplicantServices";
import LegalStatusModal from "./LegalStatusModal";

export default function LegalStatusButton({ applicationId, customerName, loanNo, isDark }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);
  const requestRef = useRef(0);

  const handleClick = async () => {
    if (!applicationId) return;
    const requestId = ++requestRef.current;
    setIsOpen(true);
    setData(null);
    setError("");
    setLoading(true);

    try {
      const response = await overdueApplicantAPI.getOverdueStatus(applicationId);
      if (requestId !== requestRef.current) return;
      if (response?.success === false) throw new Error(response?.message || "Failed to load legal status.");
      setData(response?.data || null);
    } catch (err) {
      if (requestId !== requestRef.current) return;
      setError(err?.response?.data?.message || err?.message || "Failed to load legal status.");
    } finally {
      if (requestId === requestRef.current) setLoading(false);
    }
  };

  // Bumping the request id makes any in-flight response ignore itself.
  const closeModal = useCallback(() => {
    requestRef.current += 1;
    setIsOpen(false);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={!applicationId}
        className={`whitespace-nowrap px-3 py-1 cursor-pointer rounded-md font-medium transition-all duration-200 text-sm disabled:cursor-not-allowed disabled:opacity-60 ${
          isDark
            ? "bg-gradient-to-r from-amber-300 to-amber-400 text-amber-900 border border-amber-700"
            : "bg-gradient-to-r from-amber-100 to-amber-200 hover:from-amber-200 hover:to-amber-300 text-amber-800 border border-amber-200"
        }`}
      >
        Details
      </button>
      <LegalStatusModal
        isOpen={isOpen}
        loading={loading}
        error={error}
        data={data}
        title={`${customerName || "Customer"} · ${loanNo || `Application ${applicationId}`}`}
        isDark={isDark}
        onClose={closeModal}
      />
    </>
  );
}
