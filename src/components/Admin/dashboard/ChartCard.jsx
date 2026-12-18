import React from "react";
import StackedBarChart from "./StackedBarChart";
import GroupedBarChart from "./GroupedBarChart";
import DisbursementGroupedBarChart from "./DisbursementGroupedBarChart";
import SimpleBarChart from "./SimpleBarChart";

const ChartCard = ({
  title,
  data,
  icon: Icon,
  chartColor = "#10b981",
  isDark,
  formatValue = (val) => val,
  type = "bar",
  isMonthly = false,
  showCount = false,
  count = 0,
  countLabel = "Applications",
  series = null
}) => {
  const total = data.reduce((sum, item) => sum + (item.total || 0), 0);

  return (
    <div className={`rounded-2xl p-6 ${isDark ? "bg-gray-800 border border-gray-700" : "bg-white border border-gray-200"} shadow-xl overflow-visible`}>
      {/* Header Section */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
            {title}
          </h3>
          <div className="flex items-baseline gap-2">
            <p className={`text-xl font-bold mt-1 ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
              Total: {formatValue(total)}
            </p>
            {showCount && count > 0 && (
              <span className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                ({count} {countLabel})
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className={`p-2 rounded-lg ${isDark ? "bg-gray-700" : "bg-gray-100"}`}>
            <Icon className="w-5 h-5 text-emerald-600" />
          </div>
        </div>
      </div>

      {/* Chart Type Selection - Only types you actually use */}
      <div className="space-y-4 overflow-visible">
        {type === "stackedBar" && (
          <StackedBarChart
            data={data}
            seriesConfig={series}
            formatValue={formatValue}
            isDark={isDark}
            isMonthly={isMonthly}
          />
        )}

        {type === "groupedBar" && (
          <GroupedBarChart
            data={data}
            formatValue={formatValue}
            isDark={isDark}
            isMonthly={isMonthly}
            countLabel={countLabel}
          />
        )}

        {type === "disbursementGroupedBar" && (
          <DisbursementGroupedBarChart
            data={data}
            formatValue={formatValue}
            isDark={isDark}
            isMonthly={isMonthly}
            countLabel={countLabel}
          />
        )}

        {type === "bar" && (
          <SimpleBarChart
            data={data}
            formatValue={formatValue}
            isDark={isDark}
            isMonthly={isMonthly}
            chartColor={chartColor}
            countLabel={countLabel}
          />
        )}
      </div>
    </div>
  );
};

export default ChartCard;