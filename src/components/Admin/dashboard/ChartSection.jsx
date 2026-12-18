// components/Admin/dashboard/ChartSection.jsx
import React, { useMemo } from "react";
import { BarChart3, PieChart, IndianRupee, UserRoundPlus } from "lucide-react";
import ChartCard from "./ChartCard";

const ChartSection = ({ data, activeTab, isDark }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', { 
      style: 'currency', 
      currency: 'INR', 
      minimumFractionDigits: 0, 
      maximumFractionDigits: 0 
    }).format(amount);
  };

  const formatCompactCurrency = (amount) => {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
    return `₹${amount}`;
  };

  const isMonthly = activeTab === "month";
  const isCustom = activeTab === "custom";

  const getPeriodTime = (periodKey) => {
    if (!periodKey) return 0;
    // Handle "June-2026" format (monthly)
    const parts = periodKey.split('-');
    if (parts.length === 2 && isNaN(parts[0])) {
      const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                          'July', 'August', 'September', 'October', 'November', 'December'];
      const monthIndex = monthNames.indexOf(parts[0]);
      const year = parseInt(parts[1]);
      if (monthIndex !== -1 && !isNaN(year)) {
        return new Date(year, monthIndex, 1).getTime();
      }
    }
    // Handle YYYY-MM-DD format (daily)
    if (periodKey.length === 10 && periodKey.includes('-')) {
      return new Date(periodKey).getTime();
    }
    // Handle YYYY-MM format
    if (periodKey.length === 7 && periodKey.includes('-')) {
      const [year, month] = periodKey.split("-");
      return new Date(Number(year), Number(month) - 1, 1).getTime();
    }
    return 0;
  };

  const sortLatestFirst = (items) => {
    return [...items].sort((a, b) => {
      let dateA, dateB;
      if (isMonthly) {
        dateA = a.month_label;
        dateB = b.month_label;
      } else {
        // For daily and custom, use period_label or application_date
        dateA = a.period_label || a.application_date || a.collection_date || a.disbursement_date || a.date;
        dateB = b.period_label || b.application_date || b.collection_date || b.disbursement_date || b.date;
      }
      return getPeriodTime(dateB) - getPeriodTime(dateA);
    });
  };

  // Prepare application trend data
  const applicationData = useMemo(() => {
    const trend = data.application_trend || [];
    if (isMonthly) {
      // Monthly view - use month_label
      return sortLatestFirst(trend.map(item => ({
        total: Number(item.total_applications || 0),
        month_label: item.month_label,
        date: item.month_label,
        pending: parseInt(item.total_pending_applications || 0),
        completed: parseInt(item.total_completed_applications || 0),
        rejected: parseInt(item.total_rejected_applications || 0),
        approved: parseInt(item.total_approved_applications || 0)
      })));
    } else {
      // Daily or Custom view - use period_label (contains actual date)
      return sortLatestFirst(trend.map(item => ({
        total: Number(item.total_applications || 0),
        date: item.period_label || item.application_date,
        pending: parseInt(item.total_pending_applications || 0),
        completed: parseInt(item.total_completed_applications || 0),
        rejected: parseInt(item.total_rejected_applications || 0),
        approved: parseInt(item.total_approved_applications || 0)
      })));
    }
  }, [data.application_trend, isMonthly]);

  // Prepare customer trend data
  const customerData = useMemo(() => {
    const trend = data.customer_trend || [];
    if (isMonthly) {
      return sortLatestFirst(trend.map(item => ({
        total: Number(item.total_applications || 0),
        month_label: item.month_label,
        date: item.month_label,
        newApplications: parseInt(item.total_new_applications || 0),
        existingApplications: parseInt(item.total_existing_applications || 0)
      })));
    } else {
      return sortLatestFirst(trend.map(item => ({
        total: Number(item.total_applications || 0),
        date: item.period_label || item.application_date,
        newApplications: parseInt(item.total_new_applications || 0),
        existingApplications: parseInt(item.total_existing_applications || 0)
      })));
    }
  }, [data.customer_trend, isMonthly]);

  // Prepare collection trend data
  const collectionData = useMemo(() => {
    const trend = data.collection_trend || [];
    if (isMonthly) {
      return sortLatestFirst(trend.map(item => ({
        total: parseFloat(item.total_collection_amount || 0),
        count: Number(item.total_no_of_collections || 0),
        month_label: item.month_label,
        date: item.month_label
      })));
    } else {
      return sortLatestFirst(trend.map(item => ({
        total: parseFloat(item.total_collection_amount || 0),
        count: Number(item.total_no_of_collections || 0),
        date: item.period_label || item.collection_date
      })));
    }
  }, [data.collection_trend, isMonthly]);

  // Prepare disbursement grouped data
  const disbursementGroupedData = useMemo(() => {
    const trend = data.disbursement_trend || [];
    if (isMonthly) {
      return sortLatestFirst(trend.map(item => ({
        total: parseFloat(item.total_disbursement_amount || 0),
        newAmount: parseFloat(item.total_new_customer_amount || 0),
        existingAmount: parseFloat(item.total_existing_customer_amount || 0),
        count: Number(item.total_no_of_disbursements || 0),
        newCount: Number(item.total_no_of_new_disbursements || 0),
        existingCount: Number(item.total_no_of_existing_disbursements || 0),
        month_label: item.month_label,
        date: item.month_label
      })));
    } else {
      return sortLatestFirst(trend.map(item => ({
        total: parseFloat(item.total_disbursement_amount || 0),
        newAmount: parseFloat(item.total_new_customer_amount || 0),
        existingAmount: parseFloat(item.total_existing_customer_amount || 0),
        count: Number(item.total_no_of_disbursements || 0),
        newCount: Number(item.total_no_of_new_disbursements || 0),
        existingCount: Number(item.total_no_of_existing_disbursements || 0),
        date: item.period_label || item.disbursement_date
      })));
    }
  }, [data.disbursement_trend, isMonthly]);

  // Prepare simple disbursement trend
  const disbursementData = useMemo(() => {
    const trend = data.disbursement_trend || [];
    if (isMonthly) {
      return sortLatestFirst(trend.map(item => ({
        total: parseFloat(item.total_disbursement_amount || 0),
        count: Number(item.total_no_of_disbursements || 0),
        month_label: item.month_label,
        date: item.month_label
      })));
    } else {
      return sortLatestFirst(trend.map(item => ({
        total: parseFloat(item.total_disbursement_amount || 0),
        count: Number(item.total_no_of_disbursements || 0),
        date: item.period_label || item.disbursement_date
      })));
    }
  }, [data.disbursement_trend, isMonthly]);
  
  const totalApplications = applicationData.reduce((sum, item) => sum + item.total, 0);
  const totalCustomerApplications = customerData.reduce((sum, item) => sum + item.total, 0);
  const totalDisbursements = disbursementData.reduce((sum, item) => sum + item.count, 0);
  const totalCollections = collectionData.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Applications Trend - Grouped Bar Chart */}
      <ChartCard
        title="Applications Trend"
        data={applicationData}
        icon={BarChart3}
        chartColor="#3b82f6"
        isDark={isDark}
        type="groupedBar"
        isMonthly={isMonthly}
        showCount={true}
        count={totalApplications}
        countLabel="Applications"
      />

      {/* Customer Trend - Stacked Bar Chart */}
      <ChartCard
        title="Customer Trend"
        data={customerData}
        icon={UserRoundPlus}
        chartColor="#0ea5e9"
        isDark={isDark}
        type="stackedBar"
        isMonthly={isMonthly}
        showCount={true}
        count={totalCustomerApplications}
        countLabel="Applications"
        series={[
          { key: "newApplications", label: "New", color: "#22c55e" },
          { key: "existingApplications", label: "Existing", color: "#2563eb" }
        ]}
      />

      {/* Disbursements Amount - Grouped Bar Chart */}
      <ChartCard
        title="Disbursements Amount"
        data={disbursementGroupedData}
        icon={PieChart}
        chartColor="#a855f7"
        isDark={isDark}
        type="disbursementGroupedBar"
        formatValue={formatCompactCurrency}
        isMonthly={isMonthly}
        showCount={true}
        count={totalDisbursements}
        countLabel="Applications"
      />

      {/* Collections Amount - Regular Bar Chart */}
      <ChartCard
        title="Collections Amount"
        data={collectionData}
        icon={IndianRupee}
        chartColor="#10b981"
        isDark={isDark}
        type="bar"
        formatValue={formatCurrency}
        isMonthly={isMonthly}
        showCount={true}
        count={totalCollections}
        countLabel="Records"
      />
    </div>
  );
};

export default ChartSection;