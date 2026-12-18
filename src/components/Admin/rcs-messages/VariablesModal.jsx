// app/crm/rcs-messages/VariablesModal.jsx
"use client";
import React from "react";
import { X } from "lucide-react";
import { formatVariablesForDisplay } from "@/lib/services/RCSServices";

const VariablesModal = ({ isOpen, onClose, variables, isDark, userName }) => {
  if (!isOpen) return null;

  const formattedVariables = formatVariablesForDisplay(variables);

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        {/* Modal */}
        <div
          className={`w-full max-w-2xl rounded-2xl shadow-2xl border-2 overflow-hidden transition-all duration-300 ${
            isDark
              ? "bg-gray-800 border-emerald-600/50"
              : "bg-white border-emerald-300"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div
            className={`flex items-center justify-between px-6 py-4 border-b ${
              isDark ? "border-gray-700" : "border-gray-200"
            }`}
          >
            <h2
              className={`text-xl font-bold ${
                isDark ? "text-emerald-400" : "text-emerald-600"
              }`}
            >
              Message Variables
            </h2>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition-colors duration-200 ${
                isDark
                  ? "hover:bg-gray-700 text-gray-400 hover:text-white"
                  : "hover:bg-gray-100 text-gray-600 hover:text-gray-900"
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6">
            {/* User Name */}
            <div
              className={`mb-4 p-3 rounded-lg ${
                isDark ? "bg-gray-700/50" : "bg-gray-50"
              }`}
            >
              <p
                className={`text-sm font-medium ${
                  isDark ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Recipient
              </p>
              <p
                className={`text-lg font-semibold ${
                  isDark ? "text-white" : "text-gray-900"
                }`}
              >
                {userName || "N/A"}
              </p>
            </div>

            {/* Variables Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {formattedVariables.length > 0 ? (
                formattedVariables.map((item, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border ${
                      isDark
                        ? "bg-gray-700/30 border-gray-600"
                        : "bg-gray-50 border-gray-200"
                    }`}
                  >
                    <p
                      className={`text-xs font-medium ${
                        isDark ? "text-emerald-400" : "text-emerald-600"
                      }`}
                    >
                      {item.label}
                    </p>
                    <p
                      className={`text-sm font-semibold mt-1 ${
                        isDark ? "text-white" : "text-gray-900"
                      }`}
                    >
                      {item.value}
                    </p>
                  </div>
                ))
              ) : (
                <div
                  className={`col-span-2 text-center py-8 ${
                    isDark ? "text-gray-400" : "text-gray-500"
                  }`}
                >
                  No variables available
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div
            className={`px-6 py-4 border-t ${
              isDark ? "border-gray-700" : "border-gray-200"
            }`}
          >
            <button
              onClick={onClose}
              className={`w-full px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                isDark
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                  : "bg-emerald-500 hover:bg-emerald-600 text-white"
              }`}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default VariablesModal;