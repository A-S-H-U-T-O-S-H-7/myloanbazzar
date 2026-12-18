import React, { useEffect, useMemo, useState } from "react";
import { Building2, ChevronRight, MapPin } from "lucide-react";

const StatesTable = ({ statesData, citiesData = [], isDark, activeTab, viewType = "state", setViewType }) => {
  const [showAllStates, setShowAllStates] = useState(false);

  useEffect(() => {
    setShowAllStates(false);
  }, [viewType, activeTab]);

  const getPeriodKey = (dateString) => {
    if (!dateString) return "";
    return activeTab === "month" ? dateString.slice(0, 7) : dateString.slice(0, 10);
  };

  const getPeriodTime = (periodKey) => {
    if (!periodKey) return 0;
    if (periodKey.length === 7) {
      const [year, month] = periodKey.split("-");
      return new Date(Number(year), Number(month) - 1, 1).getTime();
    }
    return new Date(`${periodKey}T00:00:00`).getTime();
  };

  const formatPeriodDisplay = (periodKey) => {
    if (!periodKey) return "Selected period";
    if (periodKey.length === 7) {
      const [year, month] = periodKey.split("-");
      return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("en-GB", {
        month: "long",
        year: "numeric",
      });
    }
    return new Date(`${periodKey}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const tableData = viewType === "state" ? statesData : citiesData;

  const selectedPeriodKey = useMemo(() => {
    if (activeTab === "custom") return "";

    const availablePeriods = [...new Set((tableData || []).map((item) => getPeriodKey(item.application_date)).filter(Boolean))]
      .sort((a, b) => getPeriodTime(b) - getPeriodTime(a));

    return availablePeriods[0] || "";
  }, [tableData, activeTab]);

  const aggregatedData = useMemo(() => {
    const dataMap = new Map();

    const filteredData = activeTab === "custom" || !selectedPeriodKey
      ? tableData
      : tableData.filter((item) => getPeriodKey(item.application_date) === selectedPeriodKey);

    filteredData.forEach((item) => {
      const key = viewType === "state" ? item.state : item.city;
      if (!key) return;

      const totalApplications = Number(item.total_applications || 0);
      const completedApplications = Number(item.total_completed_applications || 0);
      const pendingApplications = Number(item.total_pending_applications || 0);
      const rejectedApplications = Number(item.total_rejected_applications || 0);
      const approvedApplications = Number(item.total_approved_applications || 0);

      if (dataMap.has(key)) {
        const existing = dataMap.get(key);
        dataMap.set(key, {
          name: key,
          total: existing.total + totalApplications,
          completed: existing.completed + completedApplications,
          pending: existing.pending + pendingApplications,
          rejected: existing.rejected + rejectedApplications,
          approved: existing.approved + approvedApplications,
        });
      } else {
        dataMap.set(key, {
          name: key,
          total: totalApplications,
          completed: completedApplications,
          pending: pendingApplications,
          rejected: rejectedApplications,
          approved: approvedApplications,
        });
      }
    });

    return Array.from(dataMap.values()).sort((a, b) => b.total - a.total);
  }, [tableData, activeTab, selectedPeriodKey, viewType]);

  const displayedData = showAllStates ? aggregatedData : aggregatedData.slice(0, 6);
  const Icon = viewType === "state" ? MapPin : Building2;

  const getProgressColor = (rate) => {
    if (rate >= 80) return isDark ? "bg-gradient-to-r from-green-500 to-emerald-500" : "bg-gradient-to-r from-green-400 to-emerald-500";
    if (rate >= 60) return isDark ? "bg-gradient-to-r from-blue-500 to-cyan-500" : "bg-gradient-to-r from-blue-400 to-cyan-500";
    if (rate >= 40) return isDark ? "bg-gradient-to-r from-yellow-500 to-amber-500" : "bg-gradient-to-r from-yellow-400 to-amber-500";
    return isDark ? "bg-gradient-to-r from-red-500 to-rose-500" : "bg-gradient-to-r from-red-400 to-rose-500";
  };

  const handleViewChange = (nextViewType) => {
    if (setViewType) setViewType(nextViewType);
  };

  return (
    <div className={`rounded-2xl p-6 ${isDark ? "bg-gray-800 border border-gray-700" : "bg-white border border-gray-200"} shadow-xl`}>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h3 className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
            {viewType === "state" ? "Top States" : "Top Cities"}
          </h3>
          <p className={`text-xs mt-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
            {formatPeriodDisplay(selectedPeriodKey)} - {aggregatedData.length} active
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className={`flex p-1 rounded-xl ${isDark ? "bg-gray-900 border border-gray-700" : "bg-gray-100 border border-gray-200"}`}>
            <button
              type="button"
              onClick={() => handleViewChange("state")}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                viewType === "state"
                  ? "bg-emerald-600 text-white shadow"
                  : isDark
                    ? "text-gray-300 hover:bg-gray-700"
                    : "text-gray-700 hover:bg-white"
              }`}
            >
              State
            </button>
            <button
              type="button"
              onClick={() => handleViewChange("city")}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                viewType === "city"
                  ? "bg-emerald-600 text-white shadow"
                  : isDark
                    ? "text-gray-300 hover:bg-gray-700"
                    : "text-gray-700 hover:bg-white"
              }`}
            >
              City
            </button>
          </div>
          <div className={`p-2 rounded-lg ${isDark ? "bg-gradient-to-br from-blue-900/30 to-indigo-900/30" : "bg-gradient-to-br from-blue-50 to-indigo-50"}`}>
            <Icon className="w-5 h-5 text-blue-600" />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {displayedData.map((item, idx) => {
          const rate = item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0;

          const getItemClass = () => {
            if (idx === 0) return isDark ? "from-amber-900/20 to-yellow-900/20 border-amber-700/30" : "from-amber-50 to-yellow-50 border-amber-200";
            if (idx === 1) return isDark ? "from-gray-700/20 to-gray-800/20 border-gray-600/30" : "from-gray-50 to-gray-100 border-gray-200";
            if (idx === 2) return isDark ? "from-orange-900/20 to-amber-900/20 border-orange-700/30" : "from-orange-50 to-amber-50 border-orange-200";
            return "";
          };

          return (
            <div
              key={`${item.name}-${idx}`}
              className={`group flex items-center justify-between p-3 rounded-xl transition-all duration-300 cursor-pointer ${
                getItemClass()
                  ? `bg-gradient-to-r ${getItemClass()} border`
                  : `${isDark ? "hover:bg-gray-700" : "hover:bg-gray-50"}`
              }`}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  idx === 0 ? "bg-gradient-to-br from-amber-500 to-yellow-500" :
                    idx === 1 ? "bg-gradient-to-br from-gray-400 to-gray-500" :
                      idx === 2 ? "bg-gradient-to-br from-orange-500 to-amber-500" :
                        isDark ? "bg-gray-700" : "bg-gray-200"
                } shadow-sm`}>
                  <span className={`text-sm font-bold ${idx < 3 ? "text-white" : isDark ? "text-gray-300" : "text-gray-700"}`}>
                    {idx + 1}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-semibold truncate ${isDark ? "text-white" : "text-gray-900"}`}>
                    {item.name}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-1 rounded-lg ${isDark ? "bg-green-900/30 text-green-300" : "bg-green-100 text-green-800"}`}>
                      Completed <span className="font-bold"> - {item.completed}</span>
                    </span>
                    {item.pending > 0 && (
                      <span className={`text-xs px-2 py-1 rounded-lg ${isDark ? "bg-yellow-900/30 text-yellow-300" : "bg-yellow-100 text-yellow-800"}`}>
                        Pending <span className="font-bold"> - {item.pending}</span>
                      </span>
                    )}
                    {item.approved > 0 && (
                      <span className={`text-xs px-2 py-1 rounded-lg ${isDark ? "bg-sky-900/30 text-sky-300" : "bg-sky-100 text-sky-800"}`}>
                        Approved <span className="font-bold"> - {item.approved}</span>
                      </span>
                    )}
                    {item.rejected > 0 && (
                      <span className={`text-xs px-2 py-1 rounded-lg ${isDark ? "bg-red-900/30 text-red-300" : "bg-red-100 text-red-800"}`}>
                        Rejected <span className="font-bold"> - {item.rejected}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 flex-shrink-0 ml-3">
                <div className="text-right">
                  <p className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"}`}>{item.total}</p>
                  <p className={`text-[10px] mt-0.5 ${isDark ? "text-gray-400" : "text-gray-600"}`}>Total</p>
                </div>

                <div className="w-20">
                  <div className="flex justify-between items-center mb-1">
                    <span className={`text-xs font-semibold ${
                      rate >= 80 ? (isDark ? "text-green-400" : "text-green-700") :
                        rate >= 60 ? (isDark ? "text-blue-400" : "text-blue-700") :
                          rate >= 40 ? (isDark ? "text-yellow-400" : "text-yellow-700") :
                            (isDark ? "text-red-400" : "text-red-700")
                    }`}>
                      {rate}%
                    </span>
                  </div>
                  <div className={`h-2 rounded-full overflow-hidden ${isDark ? "bg-gray-700/50" : "bg-gray-200/70"}`}>
                    <div className={`h-full rounded-full ${getProgressColor(rate)} transition-all duration-500`} style={{ width: `${rate}%` }} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {aggregatedData.length === 0 && (
          <p className={`py-8 text-center text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
            No {viewType === "state" ? "state" : "city"} data available for this period.
          </p>
        )}

        {aggregatedData.length > 6 && (
          <button
            type="button"
            onClick={() => setShowAllStates(!showAllStates)}
            className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 text-sm ${
              isDark
                ? "bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700"
                : "bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200"
            } hover:scale-[1.02] hover:shadow-md`}
          >
            <span className="font-medium">
              {showAllStates ? "Show Less" : `View ${aggregatedData.length - 6} more ${viewType === "state" ? "states" : "cities"}`}
            </span>
            <ChevronRight className={`w-4 h-4 transition-transform ${showAllStates ? "rotate-90" : ""}`} />
          </button>
        )}
      </div>
    </div>
  );
};

export default StatesTable;
