// LoadingSpinner.jsx - Pure glass with no background tint
import React from "react";
import { RefreshCw } from "lucide-react";

const LoadingSpinner = ({ isDark }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm">
      <div className={`text-center p-8 rounded-2xl shadow-xl ${
        isDark ? "bg-gray-800/30 backdrop-blur-md border border-gray-700/50" : "bg-white/30 backdrop-blur-md border border-gray-200/50"
      }`}>
        <RefreshCw className={`w-12 h-12 animate-spin mx-auto mb-4 ${
          isDark ? "text-emerald-400" : "text-emerald-600"
        }`} />
        <p className={`text-lg font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
          Loading dashboard...
        </p>
        <p className={`text-sm mt-2 ${isDark ? "text-gray-500" : "text-gray-500"}`}>
          Please wait while we fetch the latest data
        </p>
      </div>
    </div>
  );
};

export default LoadingSpinner;