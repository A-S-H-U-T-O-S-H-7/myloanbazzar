"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { overdueApplicantAPI } from "@/lib/services/OverdueApplicantServices";
import CustomerBalanceModal, { getBalanceAccounts } from "./CustomerBalanceModal";

// The bank needs a few seconds after initiate before retrieve has the balance.
const RETRY_DELAY_MS = 5000;
const MAX_ATTEMPTS = 6;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const errorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export default function CustomerBalanceButton({ applicationId, customerName, isDark }) {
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
    if (!applicationId || step) return;

    setStep("Initiating...");
    try {
      const initiated = await overdueApplicantAPI.initiateBalanceFetch(applicationId);
      if (initiated?.status === false || initiated?.success === false) {
        throw new Error(initiated?.message || "Could not start the balance fetch.");
      }

      let lastMessage = "Balance is not ready yet. Please try again in a minute.";
      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
        await wait(RETRY_DELAY_MS);
        if (!mountedRef.current) return;
        setStep(`Fetching ${attempt}/${MAX_ATTEMPTS}...`);

        try {
          const response = await overdueApplicantAPI.retrieveBalance(applicationId);
          if (response?.message) lastMessage = response.message;
          const data = response?.data;
          if (response?.status !== false && getBalanceAccounts(data).length > 0) {
            if (mountedRef.current) setReport(data);
            return;
          }
        } catch (error) {
          lastMessage = errorMessage(error, lastMessage);
        }
      }
      throw new Error(lastMessage);
    } catch (error) {
      if (mountedRef.current) toast.error(errorMessage(error, "Failed to fetch customer balance."));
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
        disabled={!applicationId || Boolean(step)}
        className={`whitespace-nowrap px-3 py-1 cursor-pointer rounded-md font-medium transition-all duration-200 text-sm disabled:cursor-not-allowed disabled:opacity-60 ${
          isDark
            ? "bg-gradient-to-r from-teal-300 to-teal-400 hover:bg-teal-800 text-teal-900 border border-teal-700"
            : "bg-gradient-to-r from-teal-200 to-teal-300 hover:bg-teal-200 text-teal-700 border border-teal-200"
        }`}
      >
        {step || "Fetch Balance"}
      </button>
      <CustomerBalanceModal
        report={report}
        title={`${customerName || "Customer"} · Application ${applicationId}`}
        isDark={isDark}
        onClose={closeModal}
      />
    </>
  );
}
