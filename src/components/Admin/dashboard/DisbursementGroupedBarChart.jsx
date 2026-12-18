// DisbursementGroupedBarChart.jsx
import React from "react";
import { formatDateLabel } from "../../utils/chartHelpers";

const DisbursementGroupedBarChart = ({ data, formatValue, isDark, isMonthly, countLabel }) => {
  const visibleData = data;
  
  const disbursementColors = {
    totalAmount: "#a855f7",
    existingAmount: "#2563eb",
    newAmount: "#22c55e",
    totalCount: "#c084fc",
    existingCount: "#60a5fa",
    newCount: "#86efac"
  };

  const barKeys = [
    { key: "total", color: disbursementColors.totalAmount, label: "Total Amount", isAmount: true },
    { key: "existingAmount", color: disbursementColors.existingAmount, label: "Existing Amount", isAmount: true },
    { key: "newAmount", color: disbursementColors.newAmount, label: "New Amount", isAmount: true },
    { key: "count", color: disbursementColors.totalCount, label: "Total Count", isAmount: false },
    { key: "existingCount", color: disbursementColors.existingCount, label: "Existing Count", isAmount: false },
    { key: "newCount", color: disbursementColors.newCount, label: "New Count", isAmount: false }
  ];

  return (
    <>
      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-4">
        {barKeys.map((bar) => (
          <div key={bar.key} className="flex items-center gap-1.5 text-xs">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: bar.color }} />
            <span className={isDark ? "text-gray-300" : "text-gray-600"}>{bar.label}</span>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="overflow-x-auto overflow-y-visible pb-2 pt-28">
        <div
          className="h-80 flex items-end px-4"
          style={{ minWidth: `${Math.max(visibleData.length * 140 + 32, 700)}px` }}
        >
          {visibleData.map((item, index) => {
            const dateLabel = formatDateLabel(item, index, isMonthly);
            const maxBarValue = Math.max(
              item.total || 0, item.existingAmount || 0, item.newAmount || 0,
              item.count || 0, item.existingCount || 0, item.newCount || 0, 1
            );
            const barHeightPercent = (value) => (value / maxBarValue) * 100;
            const barWidth = 18;
            const groupGap = 1;
            const dateGroupGap = 28;
            const groupWidth = (barWidth * 6) + (groupGap * 5);
            const tooltipPosition = index === 0 ? { left: 0, transform: "none" }
              : index === visibleData.length - 1 ? { right: 0, transform: "none" }
              : { left: "50%", transform: "translateX(-50%)" };

            return (
              <div key={index} className="relative flex flex-col items-center group" style={{ 
                width: `${groupWidth}px`,
                marginRight: index < visibleData.length - 1 ? `${dateGroupGap}px` : '0'
              }}>
                <div className="relative w-full" style={{ height: "240px" }}>
                  {barKeys.map((bar, barIdx) => {
                    const value = item[bar.key] || 0;
                    const barHeight = barHeightPercent(value);
                    const barLeft = barIdx * (barWidth + groupGap);
                    const displayValue = bar.isAmount ? formatValue(value) : value.toString();
                    
                    return (
                      <div key={bar.key} className="absolute bottom-0 transition-all duration-300 hover:opacity-90 cursor-pointer overflow-hidden"
                        style={{
                          left: `${barLeft}px`, width: `${barWidth}px`,
                          height: `${Math.max(3, barHeight)}%`, backgroundColor: bar.color,
                          borderRadius: "2px 2px 0 0"
                        }}>
                        {value > 0 && barHeight > 20 && (
                          <div className="absolute inset-0 flex items-center justify-center"
                            style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>
                            <span className="text-[8px] font-bold text-white whitespace-nowrap leading-tight">
                              {displayValue}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                
                {/* Tooltip */}
                <div className="absolute z-[9999] invisible group-hover:visible pointer-events-none"
                  style={{ bottom: "100%", marginBottom: "8px", ...tooltipPosition }}>
                  <div className={`${isDark ? "bg-gray-800" : "bg-gray-900"} px-3 py-2 rounded-lg shadow-xl border ${isDark ? "border-gray-700" : "border-gray-600"} min-w-[190px] whitespace-nowrap`}>
                    <div className="text-xs font-semibold mb-2 text-gray-400 border-b border-gray-700 pb-1">
                      {dateLabel}
                    </div>
                    {barKeys.map((bar) => {
                      const value = item[bar.key] || 0;
                      const displayValue = bar.isAmount ? formatValue(value) : value.toString();
                      return (
                        <div key={bar.key} className="flex items-center justify-between gap-3 text-xs py-1">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: bar.color }} />
                            <span className={isDark ? "text-gray-300" : "text-gray-200"}>{bar.label}</span>
                          </span>
                          <span className={`font-semibold ${isDark ? "text-white" : "text-gray-100"}`}>
                            {displayValue}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                <div className="mt-3 text-center">
                  <p className={`text-[10px] font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                    {dateLabel}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default DisbursementGroupedBarChart;
