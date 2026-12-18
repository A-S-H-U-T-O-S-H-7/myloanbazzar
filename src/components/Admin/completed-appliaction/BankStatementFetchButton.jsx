"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { completedApplicationAPI } from "@/lib/services/CompletedApplicationServices";
import AADataModal from "../manage-aggregators/AADataModal";

// A 6 month statement takes longer than a balance, so wait up to ~90 seconds.
const RETRY_DELAY_MS = 10000;
const MAX_ATTEMPTS = 9;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const errorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;
const hasAccounts = (report) => Object.keys(report?.fi_details || {}).length > 0;

// Retrieve returns [] until ready; when ready it may be one report or a list of
// reports, so merge every report's accounts into one for the statement modal.
const toReport = (data) => {
  const reports = (Array.isArray(data) ? data : [data]).filter(hasAccounts);
  if (!reports.length) return null;
  return {
    ...reports[0],
    fi_details: Object.assign({}, ...reports.map((report) => report.fi_details)),
  };
};

export default function BankStatementFetchButton({ applicationId, userId, customerName, isDark }) {
  const [step, setStep] = useState("");
  const [report, setReport] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleClick = async () => {
    if (!applicationId || !userId || step) return;

    setStep("Initiating...");
    try {
      const initiated = await completedApplicationAPI.initiateStatementFetch(userId);
      if (initiated?.status === false || initiated?.success === false) {
        throw new Error(initiated?.message || "Could not start the statement fetch.");
      }

      let lastMessage = "Statement is not ready yet. Please try again in a few minutes.";
      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
        await wait(RETRY_DELAY_MS);
        if (!mountedRef.current) return;
        setStep(`Fetching ${attempt}/${MAX_ATTEMPTS}...`);

        try {
          const response = await completedApplicationAPI.retrieveStatement(applicationId);
          if (response?.message) lastMessage = response.message;
          const nextReport = response?.status === false ? null : toReport(response?.data);
          if (nextReport) {
            if (mountedRef.current) setReport(nextReport);
            return;
          }
        } catch (error) {
          lastMessage = errorMessage(error, lastMessage);
        }
      }
      throw new Error(lastMessage);
    } catch (error) {
      if (mountedRef.current) toast.error(errorMessage(error, "Failed to fetch bank statement."));
    } finally {
      if (mountedRef.current) setStep("");
    }
  };

  const closeModal = useCallback(() => setReport(null), []);

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={!applicationId || !userId || Boolean(step)}
        className={`cursor-pointer whitespace-nowrap rounded border px-2 py-1 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${isDark ? "border-teal-700 bg-teal-900/50 text-teal-200 hover:bg-teal-800" : "border-teal-300 bg-teal-100 text-teal-800 hover:bg-teal-200"}`}
      >
        {step || "Fetch Statement"}
      </button>
      <AADataModal
        data={report}
        title={`${customerName || "Customer"} · Application ${applicationId}`}
        isDark={isDark}
        onClose={closeModal}
      />
    </>
  );
}
