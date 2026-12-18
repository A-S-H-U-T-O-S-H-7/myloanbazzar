"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { useAdminAuthStore } from "@/lib/store/authAdminStore";
import { dashboardAPI } from "@/lib/services/DashboardServices";
import toast from "react-hot-toast";
import ExportDashboardButton from "./ExportDashboardButton";

// Import components
import DashboardHeader from "./DashboardHeader";
import SummaryCards from "./SummaryCards";
import ChartSection from "./ChartSection";
import StatesTable from "./StatesTable";
import ActivityTable from "./ActivityTable";
import PerformanceSummary from "./PerformanceSummary";
import CollectionUserView from "./CollectionUserView";
import LoadingSpinner from "./LoadingSpinner";
import OverdueDPDSection from "./OverdueDPDSection";

const DashboardPage = () => {
  const { theme } = useThemeStore();
  const { user } = useAdminAuthStore();
  const isDark = theme === "dark";
  const isCollectionUser = user?.type === "collection";
  
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [activeTab, setActiveTab] = useState("day"); 
  const [lastUpdated, setLastUpdated] = useState(new Date());
  
  // Date filter state
  const [tempDateRange, setTempDateRange] = useState({ startDate: "", endDate: "" }); // For UI
  const [appliedDateRange, setAppliedDateRange] = useState({ startDate: "", endDate: "" }); // For API
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [viewType, setViewType] = useState("state"); 

  const getPeriodTime = (periodKey) => {
    if (!periodKey) return 0;
    if (periodKey.length === 7) {
      const [year, month] = periodKey.split("-");
      return new Date(Number(year), Number(month) - 1, 1).getTime();
    }
    return new Date(`${periodKey}T00:00:00`).getTime();
  };

  const getLatestPeriodKey = (data, tab) => {
    if (!data || tab === "custom") return "";

    const dateFields = [
      data.applications?.application_date,
      data.collections?.collection_date,
      data.disbursements?.disbursement_date,
      ...(data.application_trend || []).map((item) => item.period_label || item.application_date),
      ...(data.collection_trend || []).map((item) => item.period_label || item.collection_date),
      ...(data.disbursement_trend || []).map((item) => item.period_label || item.disbursement_date),
      ...(data.customer_trend || []).map((item) => item.period_label || item.application_date),
      ...(data.overdueDPD || data.overdue_dpd || []).map((item) => item.date),
      ...(data.states_wise_data || []).map((item) => item.application_date),
      ...(data.cities_wise_data || []).map((item) => item.application_date),
    ];

    return dateFields
      .filter(Boolean)
      .map((date) => (tab === "month" ? date.slice(0, 7) : date.slice(0, 10)))
      .sort((a, b) => getPeriodTime(b) - getPeriodTime(a))[0] || "";
  };

  const formatPeriodKey = (periodKey) => {
    if (!periodKey) return "";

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

  // Handle tab change
  const handleTabChange = (newTab) => {
    if (newTab === activeTab) return;
    setActiveTab(newTab);
    // Reset date filters when switching from custom
    if (newTab !== "custom") {
      setTempDateRange({ startDate: "", endDate: "" });
      setAppliedDateRange({ startDate: "", endDate: "" });
      setShowDateFilter(false);
    }
  };

  // Fetch data based on active tab
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      let response;
      
      if (activeTab === "day") {
        response = await dashboardAPI.getDayReport();
      } else if (activeTab === "month") {
        response = await dashboardAPI.getMonthReport();
      } else if (activeTab === "custom" && appliedDateRange.startDate && appliedDateRange.endDate) {
        response = await dashboardAPI.getDateRangeReport(appliedDateRange.startDate, appliedDateRange.endDate);
      } else {
        return;
      }
      
      if (response && response.success) {
        setDashboardData(response.data);
        setLastUpdated(new Date());
      } else {
        toast.error("Failed to load dashboard data");
      }
    } catch (error) {
      console.error("Dashboard fetch error:", error);
      toast.error("Error loading dashboard");
    } finally {
      setLoading(false);
    }
  }, [activeTab, appliedDateRange.startDate, appliedDateRange.endDate]);

  // Fetch data when activeTab changes
  useEffect(() => {
    if (isCollectionUser) {
      setLoading(false);
      return;
    }
    fetchData();
  }, [fetchData, isCollectionUser]);

  // Format date for display
  const formatDateRangeDisplay = () => {
    if (activeTab === "custom" && appliedDateRange.startDate && appliedDateRange.endDate) {
      const start = new Date(appliedDateRange.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      const end = new Date(appliedDateRange.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      return `${start} - ${end}`;
    }
    
    const latestPeriod = getLatestPeriodKey(dashboardData, activeTab);
    if (activeTab === "day") {
      return latestPeriod ? `Today: ${formatPeriodKey(latestPeriod)}` : "Daily Report";
    }
    if (activeTab === "month") {
      return latestPeriod ? `Month: ${formatPeriodKey(latestPeriod)}` : "Monthly Report";
    }
    return "Select Date Range";
  };

  // Handle Apply button click - only then fetch data
  const handleDateRangeApply = () => {
    if (tempDateRange.startDate && tempDateRange.endDate) {
      setAppliedDateRange({ ...tempDateRange });
      setActiveTab("custom");
      setShowDateFilter(false);
    } else {
      toast.error("Please select both start and end dates");
    }
  };

  // Handle Reset button click
  const handleDateRangeReset = () => {
    setTempDateRange({ startDate: "", endDate: "" });
    setAppliedDateRange({ startDate: "", endDate: "" });
    setActiveTab("day");
    setShowDateFilter(false);
    toast.success("Reset to today's report");
  };

  // Handle Refresh button
  const handleRefresh = () => {
    fetchData();
  };

  // Show full-page loader when loading is true
  if (loading) {
    return <LoadingSpinner isDark={isDark} />;
  }

  if (isCollectionUser) {
    return <CollectionUserView isDark={isDark} user={user} />;
  }

  const totals = dashboardData ? {
    totalApplications: dashboardData.applications?.total_applications || 0,
    pendingApplications: parseInt(dashboardData.applications?.total_pending_applications || 0),
    completedApplications: parseInt(dashboardData.applications?.total_completed_applications || 0),
    rejectedApplications: parseInt(dashboardData.applications?.total_rejected_applications || 0),
    approvedApplications: parseInt(dashboardData.applications?.total_approved_applications || 0),
    collectionCount: dashboardData.collections?.total_no_of_collections || 0,
    collectionAmount: parseFloat(dashboardData.collections?.total_collection_amount || 0),
    disbursementCount: dashboardData.disbursements?.total_no_of_disbursements || 0,
    disbursementAmount: parseFloat(dashboardData.disbursements?.total_disbursement_amount || 0),
  } : null;

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-gray-900" : "bg-neutral-300"}`}>
      <div className="p-4 md:p-6">
        <DashboardHeader
          isDark={isDark}
          lastUpdated={lastUpdated}
          formatDateRangeDisplay={formatDateRangeDisplay}
          showDateFilter={showDateFilter}
          setShowDateFilter={setShowDateFilter}
          dateRange={tempDateRange}
          setDateRange={setTempDateRange}
          handleDateRangeApply={handleDateRangeApply}
          handleDateRangeReset={handleDateRangeReset}
          onRefresh={handleRefresh}
          loading={loading}
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          exportButton={<ExportDashboardButton 
            dashboardData={dashboardData}
            totals={totals}
            activeTab={activeTab}
            isDark={isDark}
            dateRange={appliedDateRange}
          />}
        />

        {dashboardData && (
          <>
            <SummaryCards totals={totals} isDark={isDark} />
            
            <ChartSection
              data={dashboardData}
              activeTab={activeTab}
              isDark={isDark}
            />

            <OverdueDPDSection
              data={dashboardData.overdueDPD || dashboardData.overdue_dpd || []}
              isDark={isDark}
            />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <StatesTable
                statesData={dashboardData.states_wise_data || []}
                citiesData={dashboardData.cities_wise_data || []}
                isDark={isDark}
                activeTab={activeTab}
                viewType={viewType}
                setViewType={setViewType}
              />
              <ActivityTable
                applicationTrend={dashboardData.application_trend || []}
                isDark={isDark}
                activeTab={activeTab}
              />
            </div>
            
            {/* <PerformanceSummary
              totals={totals}
              applicationTrend={dashboardData.application_trend || []}
              customerTrend={dashboardData.customer_trend || []}
              collectionTrend={dashboardData.collection_trend || []}
              disbursementTrend={dashboardData.disbursement_trend || []}
              activeTab={activeTab}
              isDark={isDark}
            /> */}
          </>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;