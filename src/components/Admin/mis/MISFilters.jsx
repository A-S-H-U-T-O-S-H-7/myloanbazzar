// components/mis/MISFilters.jsx
"use client";
import React, { useState } from "react";
import { Search, Calendar, X } from "lucide-react";

const MISFilters = ({ isDark, onApply, loading }) => {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const handleApply = () => {
    if (!fromDate || !toDate) {
      // You can add toast notification here
      return;
    }
    onApply({ fromDate, toDate });
  };

  const handleClear = () => {
    setFromDate("");
    setToDate("");
    onApply({ fromDate: "", toDate: "" });
  };

  return (
    <div className={`p-6 rounded-2xl border-2 mb-6 transition-all duration-300 ${
      isDark
        ? "bg-gray-800/50 border-emerald-600/30 backdrop-blur-sm"
        : "bg-white/70 border-emerald-200 shadow-lg"
    }`}>
      <div className="flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1">
          <label className={`block text-sm font-medium mb-2 ${
            isDark ? "text-emerald-400" : "text-emerald-700"
          }`}>
            <Calendar className="w-4 h-4 inline mr-2" />
            From Date
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className={`w-full px-4 py-2.5 rounded-xl border-2 transition-all duration-200 focus:ring-4 focus:outline-none ${
              isDark
                ? "bg-gray-700 border-emerald-600/50 text-white focus:border-emerald-400 focus:ring-emerald-500/20"
                : "bg-white border-emerald-300 text-gray-900 focus:border-emerald-500 focus:ring-emerald-500/20"
            }`}
          />
        </div>

        <div className="flex-1">
          <label className={`block text-sm font-medium mb-2 ${
            isDark ? "text-emerald-400" : "text-emerald-700"
          }`}>
            <Calendar className="w-4 h-4 inline mr-2" />
            To Date
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className={`w-full px-4 py-2.5 rounded-xl border-2 transition-all duration-200 focus:ring-4 focus:outline-none ${
              isDark
                ? "bg-gray-700 border-emerald-600/50 text-white focus:border-emerald-400 focus:ring-emerald-500/20"
                : "bg-white border-emerald-300 text-gray-900 focus:border-emerald-500 focus:ring-emerald-500/20"
            }`}
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleApply}
            disabled={loading || !fromDate || !toDate}
            className={`px-6 py-2.5 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2 ${
              isDark
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white"
                : "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white"
            } ${(loading || !fromDate || !toDate) ? "opacity-50 cursor-not-allowed" : "hover:scale-105"}`}
          >
            <Search className="w-4 h-4" />
            {loading ? "Loading..." : "Apply"}
          </button>

          <button
            onClick={handleClear}
            className={`px-6 py-2.5 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2 ${
              isDark
                ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                : "bg-gray-200 hover:bg-gray-300 text-gray-700"
            }`}
          >
            <X className="w-4 h-4" />
            Clear
          </button>
        </div>
      </div>

      {/* Info Banner */}
      {(fromDate || toDate) && (
        <div className={`mt-4 p-3 rounded-lg text-sm ${
          isDark ? "bg-emerald-900/20 text-emerald-300" : "bg-emerald-50 text-emerald-700"
        }`}>
          <p className="flex items-center gap-2">
            <span className="font-semibold">📊 Report Period:</span>
            <span>Disbursements from {fromDate || "start"} | Collections up to {toDate || "today"}</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default MISFilters;