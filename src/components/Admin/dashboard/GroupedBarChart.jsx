// GroupedBarChart.jsx
import React from "react";
import { formatDateLabel } from "../../utils/chartHelpers";

const GroupedBarChart = ({ data, formatValue, isDark, isMonthly, countLabel }) => {
  const visibleData = data;
  
  const groupedBarColors = {
    total: "#3b82f6",
    pending: "#f59e0b",
    completed: "#10b981",
    rejected: "#ef4444",
    approved: "#06b6d4"
  }; 

  const barKeys = [
    { key: "total", color: groupedBarColors.total, label: "Total" },
    { key: "pending", color: groupedBarColors.pending, label: "Pending" },
    { key: "completed", color: groupedBarColors.completed, label: "Completed" },
    { key: "rejected", color: groupedBarColors.rejected, label: "Rejected" },
    { key: "approved", color: groupedBarColors.approved, label: "Approved" }
  ];

  return (
    <>
      <div className="flex flex-wrap gap-4 mb-4">
        {barKeys.map((bar) => (
          <div key={bar.key} className="flex items-center gap-1.5 text-xs">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: bar.color }} />
            <span className={isDark ? "text-gray-300" : "text-gray-600"}>{bar.label}</span>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto overflow-y-visible pb-2 pt-24">
        <div className="h-72 flex items-end px-4"
          style={{ minWidth: `${Math.max(visibleData.length * 90 + 32, 532)}px` }}>
          {visibleData.map((item, index) => {
            const dateLabel = formatDateLabel(item, index, isMonthly);
            const maxBarValue = Math.max(
              item.total || 0, item.pending || 0, item.completed || 0,
              item.rejected || 0, item.approved || 0, 1
            );
            const barHeightPercent = (value) => (value / maxBarValue) * 100;
            const barWidth = 13;
            const groupGap = 0;
            const dateGroupGap = 20;
            const groupWidth = (barWidth * 5) + (groupGap * 4);
            const tooltipPosition = index === 0 ? { left: 0, transform: "none" }
              : index === visibleData.length - 1 ? { right: 0, transform: "none" }
              : { left: "50%", transform: "translateX(-50%)" };

            return (
              <div key={index} className="relative flex flex-col items-center group"
                style={{ width: `${groupWidth}px`, marginRight: index < visibleData.length - 1 ? `${dateGroupGap}px` : '0' }}>
                <div className="relative w-full" style={{ height: "220px" }}>
                  {barKeys.map((bar, barIdx) => {
                    const value = item[bar.key] || 0;
                    const barHeight = barHeightPercent(value);
                    const barLeft = barIdx * (barWidth + groupGap);
                    
                    return (
                      <div key={bar.key} className="absolute bottom-0 transition-all duration-300 hover:opacity-90 cursor-pointer overflow-hidden"
                        style={{ left: `${barLeft}px`, width: `${barWidth}px`,
                          height: `${Math.max(3, barHeight)}%`, backgroundColor: bar.color, borderRadius: "0px" }}>
                        {value > 0 && barHeight > 15 && (
                          <div className="absolute inset-0 flex items-center justify-center"
                            style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>
                            <span className="text-[9px] font-bold text-white whitespace-nowrap">
                              {formatValue(value)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                
                <div className="absolute z-[9999] invisible group-hover:visible pointer-events-none"
                  style={{ bottom: "100%", marginBottom: "8px", ...tooltipPosition }}>
                  <div className={`${isDark ? "bg-gray-800" : "bg-gray-900"} px-3 py-2 rounded-lg shadow-xl border ${isDark ? "border-gray-700" : "border-gray-600"} min-w-[160px] whitespace-nowrap`}>
                    <div className="text-xs font-semibold mb-2 text-gray-400 border-b border-gray-700 pb-1">{dateLabel}</div>
                    {barKeys.map((bar) => (
                      <div key={bar.key} className="flex items-center justify-between gap-3 text-xs py-1">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: bar.color }} />
                          <span className={isDark ? "text-gray-300" : "text-gray-200"}>{bar.label}</span>
                        </span>
                        <span className={`font-semibold ${isDark ? "text-white" : "text-gray-100"}`}>
                          {formatValue(item[bar.key] || 0)}
                        </span>
                      </div>
                    ))}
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
    </>
  );
};

export default GroupedBarChart;
