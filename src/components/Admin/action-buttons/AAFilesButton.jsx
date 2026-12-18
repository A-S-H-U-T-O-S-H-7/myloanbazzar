"use client";

import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { manageAggregatorAPI } from "@/lib/services/ManageAggregatorServices";
import AAFilesModal from "./AAFilesModal";

const isBsaMetricsFile = (file) => {
  const filePath = String(file.path || file.name || "").split(/[\\/]/).pop()?.toLowerCase();
  if (filePath === "bsa_metrics.json") return true;

  if (!file.url) return false;
  try {
    const url = new URL(file.url, window.location.origin);
    return url.searchParams.get("path")?.split(/[\\/]/).pop()?.toLowerCase() === "bsa_metrics.json";
  } catch {
    return false;
  }
};

export default function AAFilesButton({ applicationId, customerName, isDark, disabled = false, className = "" }) {
  const [isLoading, setIsLoading] = useState(false);
  const loadingRef = useRef(false);
  const [details, setDetails] = useState(null);

  const handleClick = async () => {
    if (!applicationId || disabled || loadingRef.current) return;
    loadingRef.current = true;
    setIsLoading(true);
    try {
      const response = await manageAggregatorAPI.getAggregatorDetails(applicationId);
      if (response?.success === false || !Array.isArray(response?.files)) {
        throw new Error(response?.message || "The API did not return an AA file list.");
      }
      const metricsFile = response.files.find(isBsaMetricsFile);
      let incomeAnalysis = null;
      let metricsError = null;

      if (metricsFile?.url) {
        try {
          const metrics = await manageAggregatorAPI.getAggregatorFile(metricsFile.url);
          incomeAnalysis = metrics?.income_analysis ?? metrics?.data?.income_analysis ?? null;
          if (!incomeAnalysis) metricsError = "Income analysis is unavailable in bsa_metrics.json.";
        } catch (error) {
          metricsError = error?.response?.data?.message || "Could not load salary details.";
        }
      } else {
        metricsError = "bsa_metrics.json is not available for this application.";
      }

      setDetails({ applicationId, name: customerName, files: response.files, incomeAnalysis, metricsError });
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Failed to load AA files.");
    } finally {
      loadingRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={!applicationId || disabled || isLoading}
        className={`cursor-pointer rounded border px-3 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${isDark ? "border-sky-700 bg-sky-900/50 text-sky-200 hover:bg-sky-800" : "border-sky-300 bg-sky-100 text-sky-800 hover:bg-sky-200"} ${className}`}
      >
        {isLoading ? "Loading..." : "AA Files"}
      </button>
      <AAFilesModal details={details} isDark={isDark} onClose={() => setDetails(null)} />
    </>
  );
}
