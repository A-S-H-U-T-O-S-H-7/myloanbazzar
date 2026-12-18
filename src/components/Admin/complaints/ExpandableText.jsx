import React, { useEffect, useState } from "react";
import { ChevronDown, X } from "lucide-react";

const ExpandableText = ({ text, maxLength = 100, isDark }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isModalOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsModalOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isModalOpen]);
  
  if (!text || text.length <= maxLength) {
    return (
      <p className={`text-sm leading-relaxed ${isDark ? "text-gray-200" : "text-gray-800"}`}>
        {text || "No content available"}
      </p>
    );
  }

  return (
    <>
      <div>
        <p className={`text-sm leading-relaxed ${isDark ? "text-gray-200" : "text-gray-800"}`}>
          {`${text.substring(0, maxLength)}...`}
        </p>
        <button
          onClick={() => setIsModalOpen(true)}
          className={`mt-2 text-xs font-medium flex items-center space-x-1 transition-colors duration-200 ${
            isDark ? "text-emerald-400 hover:text-emerald-300" : "text-emerald-600 hover:text-emerald-700"
          }`}
        >
          <span>Read More</span>
          <ChevronDown size={14} />
        </button>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className={`w-full max-w-3xl rounded-2xl border shadow-2xl ${
              isDark
                ? "border-gray-700 bg-gray-900 text-gray-100"
                : "border-gray-200 bg-white text-gray-900"
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className={`flex items-center justify-between border-b px-5 py-4 ${
                isDark ? "border-gray-700" : "border-gray-200"
              }`}
            >
              <h3 className="text-base font-semibold">Full Text</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className={`rounded-lg p-2 transition-colors ${
                  isDark ? "hover:bg-gray-800" : "hover:bg-gray-100"
                }`}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto px-5 py-4">
              <p className={`whitespace-pre-wrap text-sm leading-7 ${
                isDark ? "text-gray-200" : "text-gray-800"
              }`}>
                {text}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ExpandableText;
