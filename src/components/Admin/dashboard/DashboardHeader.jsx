import React from "react";
import { Calendar, Clock, Filter, RefreshCw } from "lucide-react";

const DashboardHeader = ({
  isDark,
  lastUpdated,
  formatDateRangeDisplay,
  showDateFilter,
  setShowDateFilter,
  dateRange,
  setDateRange,
  handleDateRangeApply,
  handleDateRangeReset,
  onRefresh,
  loading,
  activeTab,
  setActiveTab,
  exportButton 
}) => {
  // Handle tab change with loading state
  const handleTabChange = (tab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className={`text-2xl md:text-4xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
            Dashboard Overview
          </h1>
          <p className={`mt-2 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
            Real-time insights and analytics
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {exportButton && exportButton}
          
          <div className={`px-4 py-2 rounded-xl flex items-center gap-2 ${isDark ? "bg-gray-800 text-gray-300 border border-gray-700" : "bg-white text-gray-700 border border-gray-200"}`}>
            <Clock className="w-4 h-4" />
            <span className="text-sm">Updated: {lastUpdated.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
          </div>
          
          <button
            onClick={() => setShowDateFilter(!showDateFilter)}
            className={`p-3 rounded-xl transition-all cursor-pointer duration-200 ${isDark ? "bg-amber-700 hover:bg-amber-600 text-gray-200 border border-amber-400" : "bg-amber-200 hover:bg-amber-300 text-gray-700 border border-amber-400"}`}
          >
            <Filter className="w-5 h-5" />
          </button>
          
          <button
            onClick={onRefresh}
            disabled={loading}
            className={`p-3 rounded-xl transition-all duration-200 ${isDark ? "bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700" : "bg-white hover:bg-gray-50 text-gray-700 border border-gray-200"} ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <div className={`px-4 py-2 rounded-lg flex items-center gap-2 ${isDark ? "bg-cyan-600 text-gray-100 border border-cyan-300" : "bg-cyan-200 text-gray-800 border border-cyan-400"}`}>
            <Calendar className="w-4 h-4 font-bold" />
            <span className="text-sm">{formatDateRangeDisplay()}</span>
          </div>
        </div>
      </div>

      {showDateFilter && (
        <div className={`mb-6 p-4 rounded-xl ${isDark ? "bg-gray-800 border border-gray-700" : "bg-white border border-gray-200"}`}>
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1">
              <label className={`block text-sm font-medium mb-2 ${isDark ? "text-gray-300" : "text-gray-700"}`}>Start Date</label>
              <input 
                type="date" 
                value={dateRange.startDate} 
                onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
                className={`w-full px-4 py-2 rounded-lg border ${isDark ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-900"}`}
              />
            </div>
            <div className="flex-1">
              <label className={`block text-sm font-medium mb-2 ${isDark ? "text-gray-300" : "text-gray-700"}`}>End Date</label>
              <input 
                type="date" 
                value={dateRange.endDate} 
                onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
                className={`w-full px-4 py-2 rounded-lg border ${isDark ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-900"}`}
              />
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleDateRangeApply} 
                disabled={loading}
                className={`px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Apply
              </button>
              <button 
                onClick={handleDateRangeReset} 
                disabled={loading}
                className={`px-6 py-2 rounded-lg transition-colors ${isDark ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-900"} ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`flex gap-2 mb-8 p-1 rounded-2xl ${isDark ? "bg-gray-800" : "bg-gray-100"} max-w-fit`}>
        <button 
          onClick={() => handleTabChange("day")}
          disabled={loading}
          className={`px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
            activeTab === "day" 
              ? "bg-emerald-600 text-white shadow-lg" 
              : isDark 
                ? "text-gray-400 hover:text-white hover:bg-gray-700" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
          } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          Today
        </button>
        <button 
          onClick={() => handleTabChange("month")}
          disabled={loading}
          className={`px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
            activeTab === "month" 
              ? "bg-emerald-600 text-white shadow-lg" 
              : isDark 
                ? "text-gray-400 hover:text-white hover:bg-gray-700" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
          } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          Monthly
        </button>
        {activeTab === "custom" && (
          <button 
            disabled 
            className="px-6 py-3 rounded-xl text-sm font-medium bg-blue-600 text-white shadow-lg opacity-50 cursor-not-allowed"
          >
            Custom Range
          </button>
        )}
      </div>
    </>
  );
};

export default DashboardHeader;