import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

const DashboardCard = ({
  title,
  value,
  icon: Icon,
  trend,
  trendValue,
  iconColor = "text-emerald-600",
  bgColor = "bg-white",
  isDark,
  subtitle = null
}) => {
  return (
    <div className={`rounded-xl p-4 shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-[1.02] ${
      isDark 
        ? "bg-gray-800 border border-gray-700" 
        : `${bgColor} border border-gray-200`
    }`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className={`text-xs font-semibold leading-snug ${isDark ? "text-gray-400" : "text-gray-600"}`}>
            {title}
          </p>
          
          {/* Handle both string/number and React element values */}
          {typeof value === 'string' || typeof value === 'number' ? (
            <div className="mt-2">
              <h3 className={`text-xl font-bold leading-tight break-words ${isDark ? "text-white" : "text-gray-900"}`}>
                {typeof value === 'string' && value.includes('₹') ? value : value.toLocaleString()}
              </h3>
              {subtitle && (
                <p className={`text-xs mt-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                  {subtitle}
                </p>
              )}
            </div>
          ) : (
            // If value is a React element, render it directly
            <div className="mt-2">
              {value}
            </div>
          )}
        </div>
        
        <div className={`p-2 rounded-lg flex-shrink-0 ${isDark ? "bg-gray-700" : "bg-white shadow-sm"}`}>
          <Icon className={`w-5 h-5 ${isDark ? "text-emerald-400" : iconColor}`} />
        </div>
      </div>
      
      {/* {trend && (
        <div className="flex items-center mt-4">
          <span className={`text-sm font-medium flex items-center ${
            trend === "up" 
              ? isDark ? "text-green-400" : "text-green-600"
              : isDark ? "text-red-400" : "text-red-600"
          }`}>
            {trend === "up" ? (
              <ArrowUpRight className="w-4 h-4 mr-1" />
            ) : (
              <ArrowDownRight className="w-4 h-4 mr-1" />
            )}
            {trendValue}
          </span>
          <span className={`text-sm ml-2 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
            from last period
          </span>
        </div>
      )} */}
    </div>
  );
};

export default DashboardCard;
