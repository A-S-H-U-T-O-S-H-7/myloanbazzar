import React from "react";

const PerformanceSummary = ({ 
  totals, 
  applicationTrend = [], 
  customerTrend = [], 
  collectionTrend = [], 
  disbursementTrend = [],
  activeTab,
  isDark 
}) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const isMonthly = activeTab === "month";
  const periodLabel = isMonthly ? "Month" : "Day";
  
  // 1. Average Applications per period
  const avgApplications = applicationTrend.length > 0 
    ? Math.round(totals.totalApplications / applicationTrend.length) 
    : 0;
  
  // 2. Completion Rate (Completed / Total)
  const completionRate = totals.totalApplications > 0 
    ? Math.round((totals.completedApplications / totals.totalApplications) * 100) 
    : 0;
  
  // 3. Average Collection Amount
  const avgCollectionAmount = collectionTrend.length > 0 
    ? totals.collectionAmount / collectionTrend.length 
    : 0;
  
  // 4. Approval Rate (Approved / Total)
  const approvalRate = totals.totalApplications > 0 
    ? Math.round((totals.approvedApplications / totals.totalApplications) * 100) 
    : 0;
  
  // 5. NEW vs EXISTING - Show as ratio/numbers, not percentage
  const totalNewCustomers = customerTrend.reduce((sum, item) => sum + (Number(item.total_new_applications) || 0), 0);
  const totalExistingCustomers = customerTrend.reduce((sum, item) => sum + (Number(item.total_existing_applications) || 0), 0);
  
  // 6. Average Disbursement Amount
  const avgDisbursementAmount = disbursementTrend.length > 0
    ? totals.disbursementAmount / disbursementTrend.length
    : 0;

  // 7. Collection Efficiency (Collection vs Disbursement) - Cap at 100%
  const collectionEfficiency = totals.disbursementAmount > 0
    ? Math.min(Math.round((totals.collectionAmount / totals.disbursementAmount) * 100), 100)
    : 0;

  // 8. Rejection Rate
  const rejectionRate = totals.totalApplications > 0 
    ? Math.round((totals.rejectedApplications / totals.totalApplications) * 100) 
    : 0;

  // 9. Pending Rate
  const pendingRate = totals.totalApplications > 0 
    ? Math.round((totals.pendingApplications / totals.totalApplications) * 100) 
    : 0;

  return (
    <div className={`mt-8 p-6 rounded-2xl ${isDark ? "bg-gray-800 border border-gray-700" : "bg-white border border-gray-200"} shadow-xl`}>
      <h3 className={`text-lg font-bold mb-6 ${isDark ? "text-white" : "text-gray-900"}`}>Performance Summary</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Average Applications per Period */}
        <div className={`p-4 rounded-xl ${isDark ? "border border-gray-700" : "border border-gray-200"}`}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
              Avg {periodLabel}ly Applications
            </p>
          </div>
          <p className={`text-2xl font-bold ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
            {avgApplications.toLocaleString()}
          </p>
          <p className={`text-xs mt-1 ${isDark ? "text-gray-500" : "text-gray-400"}`}>
            Total: {totals.totalApplications?.toLocaleString() || 0}
          </p>
        </div>

        {/* Completion Rate */}
        <div className={`p-4 rounded-xl ${isDark ? "border border-gray-700" : "border border-gray-200"}`}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>Completion Rate</p>
          </div>
          <p className={`text-2xl font-bold ${
            completionRate >= 80 ? "text-green-500" : 
            completionRate >= 50 ? "text-yellow-500" : 
            "text-red-500"
          }`}>
            {completionRate}%
          </p>
          <p className={`text-xs mt-1 ${isDark ? "text-gray-500" : "text-gray-400"}`}>
            {totals.completedApplications?.toLocaleString() || 0} / {totals.totalApplications?.toLocaleString() || 0}
          </p>
        </div>

        {/* Average Collection Amount */}
        <div className={`p-4 rounded-xl ${isDark ? "border border-gray-700" : "border border-gray-200"}`}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-purple-500" />
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
              Avg {periodLabel}ly Collection
            </p>
          </div>
          <p className={`text-2xl font-bold ${isDark ? "text-purple-400" : "text-purple-600"}`}>
            {formatCurrency(avgCollectionAmount)}
          </p>
          <p className={`text-xs mt-1 ${isDark ? "text-gray-500" : "text-gray-400"}`}>
            Total: {formatCurrency(totals.collectionAmount || 0)}
          </p>
        </div>

        {/* Approval Rate */}
        <div className={`p-4 rounded-xl ${isDark ? "border border-gray-700" : "border border-gray-200"}`}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-indigo-500" />
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>Approval Rate</p>
          </div>
          <p className={`text-2xl font-bold ${isDark ? "text-blue-400" : "text-blue-600"}`}>
            {approvalRate}%
          </p>
          <p className={`text-xs mt-1 ${isDark ? "text-gray-500" : "text-gray-400"}`}>
            {totals.approvedApplications?.toLocaleString() || 0} approved
          </p>
        </div>

        {/* New vs Existing Customers - FIXED: Show as numbers, not percentage */}
        <div className={`p-4 rounded-xl ${isDark ? "border border-gray-700" : "border border-gray-200"}`}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>Customer Breakdown</p>
          </div>
          <div className="flex justify-between items-baseline">
            <div>
              <p className={`text-2xl font-bold ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                {totalNewCustomers.toLocaleString()}
              </p>
              <p className={`text-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}>New Customers</p>
            </div>
            <div className="text-right">
              <p className={`text-2xl font-bold ${isDark ? "text-blue-400" : "text-blue-600"}`}>
                {totalExistingCustomers.toLocaleString()}
              </p>
              <p className={`text-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}>Existing</p>
            </div>
          </div>
          <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
            <div 
              className="bg-emerald-500 h-1.5 rounded-full"
              style={{ width: `${totalNewCustomers + totalExistingCustomers > 0 
                ? (totalNewCustomers / (totalNewCustomers + totalExistingCustomers)) * 100 
                : 0}%` }}
            />
          </div>
        </div>

        {/* Average Disbursement Amount */}
        {avgDisbursementAmount > 0 && (
          <div className={`p-4 rounded-xl ${isDark ? "border border-gray-700" : "border border-gray-200"}`}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-orange-500" />
              <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                Avg {periodLabel}ly Disbursement
              </p>
            </div>
            <p className={`text-2xl font-bold ${isDark ? "text-orange-400" : "text-orange-600"}`}>
              {formatCurrency(avgDisbursementAmount)}
            </p>
            <p className={`text-xs mt-1 ${isDark ? "text-gray-500" : "text-gray-400"}`}>
              Total: {formatCurrency(totals.disbursementAmount || 0)}
            </p>
          </div>
        )}

        {/* Collection Efficiency - Capped at 100% */}
        <div className={`p-4 rounded-xl ${isDark ? "border border-gray-700" : "border border-gray-200"}`}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-teal-500" />
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>Collection Efficiency</p>
          </div>
          <p className={`text-2xl font-bold ${
            collectionEfficiency >= 90 ? "text-green-500" :
            collectionEfficiency >= 70 ? "text-yellow-500" :
            "text-red-500"
          }`}>
            {collectionEfficiency}%
          </p>
          <p className={`text-xs mt-1 ${isDark ? "text-gray-500" : "text-gray-400"}`}>
            {formatCurrency(totals.collectionAmount || 0)} / {formatCurrency(totals.disbursementAmount || 0)}
          </p>
        </div>

        {/* Rejection Rate */}
        <div className={`p-4 rounded-xl ${isDark ? "border border-gray-700" : "border border-gray-200"}`}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>Rejection Rate</p>
          </div>
          <p className={`text-2xl font-bold ${isDark ? "text-red-400" : "text-red-600"}`}>
            {rejectionRate}%
          </p>
          <p className={`text-xs mt-1 ${isDark ? "text-gray-500" : "text-gray-400"}`}>
            {totals.rejectedApplications?.toLocaleString() || 0} rejected
          </p>
        </div>

        {/* Pending Rate */}
        <div className={`p-4 rounded-xl ${isDark ? "border border-gray-700" : "border border-gray-200"}`}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-yellow-500" />
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>Pending Rate</p>
          </div>
          <p className={`text-2xl font-bold ${isDark ? "text-yellow-400" : "text-yellow-600"}`}>
            {pendingRate}%
          </p>
          <p className={`text-xs mt-1 ${isDark ? "text-gray-500" : "text-gray-400"}`}>
            {totals.pendingApplications?.toLocaleString() || 0} pending
          </p>
        </div>
      </div>
    </div>
  );
};

export default PerformanceSummary;