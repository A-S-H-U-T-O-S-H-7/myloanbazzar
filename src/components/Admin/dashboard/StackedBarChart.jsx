import React from "react";
import { formatDateLabel } from "../../utils/chartHelpers";

const StackedBarChart = ({ data, seriesConfig, formatValue, isDark, isMonthly }) => {
  const visibleData = data;
  const stackedSeries = seriesConfig.filter((entry) => entry.key !== "total");
  
  const stackedMaxValue = Math.max(
    ...visibleData.map((item) => 
      stackedSeries.reduce((sum, entry) => sum + Number(item[entry.key] || 0), 0)
    ),
    1
  );
  const stackedAxisMax = Math.max(Math.ceil(stackedMaxValue / 100) * 100, 100);
  
  const chartWidth = Math.max(visibleData.length * 72, 420);
  const chartHeight = 300;
  const plot = { top: 26, right: 18, bottom: 50, left: 52 };
  const plotWidth = chartWidth - plot.left - plot.right;
  const plotHeight = chartHeight - plot.top - plot.bottom;
  
  const getX = (index) => plot.left + (visibleData.length <= 1 ? plotWidth / 2 : (index / (visibleData.length - 1)) * plotWidth);
  const getStackedHeightLocal = (value) => ((value || 0) / stackedAxisMax) * plotHeight;

  return (
    <div className="overflow-x-auto overflow-y-visible pb-2">
      {/* Legend */}
      <div className="flex justify-left gap-6 mb-4 pb-2">
        {stackedSeries.map((entry) => (
          <div key={entry.key} className="flex items-center gap-2">
            <div 
              className="w-4 h-4 rounded" 
              style={{ backgroundColor: entry.color }}
            />
            <span className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
              {entry.label}
            </span>
          </div>
        ))}
      </div>

      <div className="pt-16">
        <svg width={chartWidth} height={chartHeight} className="block">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const tick = Math.round(stackedAxisMax * ratio);
            const y = plot.top + plotHeight - ratio * plotHeight;
            return (
              <g key={tick}>
                <line x1={plot.left} y1={y} x2={chartWidth - plot.right} y2={y}
                  stroke={isDark ? "#334155" : "#e5e7eb"} strokeWidth="1" />
                <text x={8} y={y + 4} fill={isDark ? "#cbd5e1" : "#475569"} fontSize="11">{tick}</text>
              </g>
            );
          })}

          {/* Stacked bars */}
          {visibleData.map((item, index) => {
            const x = getX(index);
            const barWidth = 30;
            let stackY = plot.top + plotHeight;
            const stackOrder = [...stackedSeries].reverse();

            return (
              <g key={index}>
                {stackOrder.map((entry, entryIndex) => {
                  const value = Number(item[entry.key] || 0);
                  const height = getStackedHeightLocal(value);
                  const visualHeight = value > 0 ? Math.max(height, 18) : 0;
                  stackY -= visualHeight;

                  return (
                    <g key={entry.key}>
                      <rect x={x - barWidth / 2} y={stackY} width={barWidth} height={visualHeight}
                        fill={entry.color} rx={entryIndex === 0 ? 0 : 4} />
                      {value > 0 && (
                        <text x={x} y={stackY + visualHeight / 2 + 3} textAnchor="middle"
                          fill="#ffffff" fontSize="10" fontWeight="700">
                          {formatValue(value)}
                        </text>
                      )}
                    </g>
                  );
                })}
                <text x={x} y={Math.max(stackY - 8, 12)} textAnchor="middle"
                  fill={isDark ? "#f8fafc" : "#111827"} fontSize="10" fontWeight="700">
                  {formatValue(stackedSeries.reduce((sum, entry) => sum + Number(item[entry.key] || 0), 0))}
                </text>
                <text x={x} y={chartHeight - 10} textAnchor="middle"
                  fill={isDark ? "#cbd5e1" : "#475569"} fontSize="11">
                  {formatDateLabel(item, index, isMonthly)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export default StackedBarChart;