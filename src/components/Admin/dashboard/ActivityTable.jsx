import React from "react";
import { Activity } from "lucide-react";

const ActivityTable = ({ applicationTrend, isDark, activeTab }) => {
  const getPeriodKey = (dateString) => {
    if (!dateString) return "";
    if (activeTab === "month") {
      return dateString.length === 7 ? dateString : dateString.slice(0, 7);
    }
    return dateString.slice(0, 10);
  };

  const getPeriodTime = (dateString) => {
    if (!dateString) return 0;
    
    if (activeTab === "month") {
      // Handle "2026-06" format
      if (dateString.length === 7 && dateString.includes('-')) {
        const [year, month] = dateString.split("-");
        return new Date(parseInt(year), parseInt(month) - 1, 1).getTime();
      }
      // Handle "June-2026" format
      if (dateString.includes('-') && isNaN(parseInt(dateString.split('-')[0]))) {
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                            'July', 'August', 'September', 'October', 'November', 'December'];
        const parts = dateString.split('-');
        const monthIndex = monthNames.indexOf(parts[0]);
        const year = parseInt(parts[1]);
        if (monthIndex !== -1 && !isNaN(year)) {
          return new Date(year, monthIndex, 1).getTime();
        }
      }
      // Handle full date format "2026-06-01"
      if (dateString.length === 10) {
        return new Date(dateString).getTime();
      }
    }
    
    // Daily view
    return new Date(dateString).getTime();
  };

  // Format date based on active tab
  const formatPeriodLabel = (dateString) => {
    if (!dateString) return "";
    
    if (activeTab === "month") {
      // Handle "2026-06" format
      if (dateString.length === 7 && dateString.includes('-')) {
        const [year, month] = dateString.split('-');
        const date = new Date(parseInt(year), parseInt(month) - 1, 1);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
        }
      }
      // Handle "June-2026" format
      if (dateString.includes('-') && isNaN(parseInt(dateString.split('-')[0]))) {
        const parts = dateString.split('-');
        const month = parts[0].slice(0, 3);
        const year = parts[1];
        return `${month} ${year}`;
      }
      // Handle "2026-06-01" format
      if (dateString.length === 10) {
        const [year, month] = dateString.split('-');
        const date = new Date(parseInt(year), parseInt(month) - 1, 1);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
        }
      }
      return dateString;
    } else {
      // Daily view - show date like "29 Apr"
      try {
        if (dateString.length === 10 && dateString.includes('-')) {
          const [year, month, day] = dateString.split('-');
          const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
          if (!isNaN(date.getTime())) {
            return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
          }
        }
        const date = new Date(dateString);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
        }
        return dateString;
      } catch (e) {
        return dateString;
      }
    }
  };

  const recentData = [...(applicationTrend || [])]
    .sort((a, b) => {
      const dateA = a.application_date || a.month_label;
      const dateB = b.application_date || b.month_label;
      return getPeriodTime(dateB) - getPeriodTime(dateA);
    })
    .slice(0, 8);

  return (
    <div className={`rounded-2xl p-6 ${isDark ? "bg-gray-800 border border-gray-700" : "bg-white border border-gray-200"} shadow-xl`}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
            Recent Activity
          </h3>
          <p className={`text-xs mt-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
            Last 8 {activeTab === "month" ? "months" : "days"} of applications
          </p>
        </div>
        <div className={`p-2 rounded-lg ${isDark ? "bg-gray-700" : "bg-gray-100"}`}>
          <Activity className="w-5 h-5 text-emerald-600" />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className={`border-b ${isDark ? "border-gray-700" : "border-gray-200"}`}>
              <th className={`text-left py-3 px-2 text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                {activeTab === "month" ? "Month" : "Date"}
              </th>
              <th className={`text-left py-3 px-2 text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                Total
              </th>
              <th className={`text-left py-3 px-2 text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                Completed
              </th>
              <th className={`text-left py-3 px-2 text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                Pending
              </th>
              <th className={`text-left py-3 px-2 text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                Approved
              </th>
              <th className={`text-left py-3 px-2 text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                Existing Approved
              </th>
              <th className={`text-left py-3 px-2 text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                New Approved
              </th>
              <th className={`text-left py-3 px-2 text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                Rejected
              </th>
              <th className={`text-left py-3 px-2 text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                Rate
              </th>
            </tr>
          </thead>
          <tbody>
            {recentData.map((item, index) => {
              const totalApps = item.total_applications || 0;
              const completed = parseInt(item.total_completed_applications || 0);
              const completionRate = totalApps > 0 ? Math.round((completed / totalApps) * 100) : 0;
              
              // Get the date label - use month_label for monthly if available
              let dateLabel;
              if (activeTab === "month") {
                dateLabel = item.month_label || item.application_date;
              } else {
                dateLabel = item.application_date;
              }
              
              return (
                <tr 
                  key={index} 
                  className={`border-b transition-colors ${isDark ? "border-gray-700 hover:bg-gray-700/50" : "border-gray-200 hover:bg-gray-50"}`}
                >
                  <td className={`py-3 px-2 text-sm font-medium ${isDark ? "text-white" : "text-gray-900"}`}>
                    {formatPeriodLabel(dateLabel)}
                  </td>
                  <td className={`py-3 px-2 text-sm font-bold ${isDark ? "text-gray-300" : "text-gray-900"}`}>
                    {totalApps}
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${isDark ? "bg-green-500" : "bg-green-600"}`} />
                      <span className={`text-sm ${isDark ? "text-green-400" : "text-green-700"}`}>
                        {completed}
                      </span>
                    </div>
                   </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${isDark ? "bg-yellow-500" : "bg-yellow-600"}`} />
                      <span className={`text-sm ${isDark ? "text-yellow-400" : "text-yellow-700"}`}>
                        {item.total_pending_applications || 0}
                      </span>
                    </div>
                   </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${isDark ? "bg-sky-500" : "bg-sky-600"}`} />
                      <span className={`text-sm ${isDark ? "text-sky-400" : "text-sky-700"}`}>
                        {item.total_approved_applications || 0}
                      </span>
                    </div>
                   </td>
                  <td className="py-3 px-2">
                    <span className={`text-sm font-semibold ${isDark ? "text-indigo-400" : "text-indigo-700"}`}>
                      {item.total_existing_approved_applications || 0}
                    </span>
                   </td>
                  <td className="py-3 px-2">
                    <span className={`text-sm font-semibold ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
                      {item.total_new_approved_applications || 0}
                    </span>
                   </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${isDark ? "bg-red-500" : "bg-red-600"}`} />
                      <span className={`text-sm ${isDark ? "text-red-400" : "text-red-700"}`}>
                        {item.total_rejected_applications || 0}
                      </span>
                    </div>
                   </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-16 h-1.5 rounded-full overflow-hidden ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
                        <div 
                          className={`h-full ${
                            completionRate >= 80 ? "bg-green-600" : 
                            completionRate >= 50 ? "bg-yellow-500" : "bg-red-500"
                          }`}
                          style={{ width: `${completionRate}%` }}
                        />
                      </div>
                      <span className={`text-xs font-medium min-w-[35px] ${
                        completionRate >= 80 
                          ? isDark ? "text-green-400" : "text-green-700"
                          : completionRate >= 50
                          ? isDark ? "text-yellow-400" : "text-yellow-700"
                          : isDark ? "text-red-400" : "text-red-700"
                      }`}>
                        {completionRate}%
                      </span>
                    </div>
                   </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActivityTable;