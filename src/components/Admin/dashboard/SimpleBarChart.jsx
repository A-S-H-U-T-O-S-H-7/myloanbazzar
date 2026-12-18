// SimpleBarChart.jsx
import React from "react";
import { formatDateLabel } from "../../utils/chartHelpers";

const SimpleBarChart = ({ data, formatValue, isDark, isMonthly, chartColor, countLabel, maxValue }) => {
  const visibleData = data;
  const chartMaxValue = maxValue || Math.max(...visibleData.map((item) => Number(item.total || 0)), 0);

  return (
    <div className="overflow-x-auto overflow-y-visible pb-2 pt-28">
      <div className="h-72 flex items-end gap-3 px-4"
        style={{ minWidth: `${Math.max(visibleData.length * 70 + 32, 432)}px` }}>
        {visibleData.map((item, index) => {
          const dateLabel = formatDateLabel(item, index, isMonthly);
          const value = Number(item.total || 0);
          const countValue = item.count || 0;
          const barHeightPercent = chartMaxValue > 0 ? (value / chartMaxValue) * 100 : 0;
          const barWidth = 50;
          const tooltipPosition = index === 0 ? { left: 0, transform: "none" }
            : index === visibleData.length - 1 ? { right: 0, transform: "none" }
            : { left: "50%", transform: "translateX(-50%)" };

          return (
            <div key={index} className="relative flex flex-col items-center group" style={{ width: `${barWidth}px` }}>
              <div className="relative w-full" style={{ height: "220px" }}>
                <div className="absolute bottom-0 w-full transition-all duration-300 hover:opacity-90 cursor-pointer overflow-hidden"
                  style={{ height: `${Math.max(3, barHeightPercent)}%`, backgroundColor: chartColor, borderRadius: "6px 6px 0 0" }}>
                  {value > 0 && barHeightPercent > 28 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center"
                      style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>
                      <span className="text-[9px] font-bold text-white whitespace-nowrap">{formatValue(value)}</span>
                      {countValue > 0 && (
                        <span className="text-[8px] font-medium text-white/90 whitespace-nowrap mt-1">{countValue} recs</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="absolute z-[9999] invisible group-hover:visible pointer-events-none"
                style={{ bottom: "100%", marginBottom: "8px", ...tooltipPosition }}>
                <div className={`${isDark ? "bg-gray-800" : "bg-gray-900"} px-3 py-2 rounded-lg shadow-xl border ${isDark ? "border-gray-700" : "border-gray-600"} min-w-[150px] whitespace-nowrap`}>
                  <div className="text-xs font-semibold mb-2 text-gray-400 border-b border-gray-700 pb-1">{dateLabel}</div>
                  <div className="flex items-center justify-between gap-3 text-xs py-1">
                    <span className={isDark ? "text-gray-300" : "text-gray-200"}>Amount</span>
                    <span className={`font-semibold ${isDark ? "text-white" : "text-gray-100"}`}>{formatValue(value)}</span>
                  </div>
                  {countValue > 0 && (
                    <div className="flex items-center justify-between gap-3 text-xs py-1">
                      <span className={isDark ? "text-gray-300" : "text-gray-200"}>{countLabel}</span>
                      <span className={`font-semibold ${isDark ? "text-white" : "text-gray-100"}`}>{countValue}</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-3 text-center">
                <p className={`text-[10px] font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>{dateLabel}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SimpleBarChart;
