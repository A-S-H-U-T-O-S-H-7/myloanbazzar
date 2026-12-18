// components/ExportDashboardButton.jsx
import React, { useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";

const ExportDashboardButton = ({ dashboardData, totals, activeTab, isDark, dateRange }) => {
  const [exporting, setExporting] = useState(false);

  const formatCurrencyWithSymbol = (amount) => {
    if (!amount) return "₹0";
    return new Intl.NumberFormat('en-IN', { 
      style: 'currency', 
      currency: 'INR', 
      minimumFractionDigits: 0, 
      maximumFractionDigits: 0 
    }).format(amount);
  };

  const formatDateForExport = (dateString, isMonthly = false) => {
    if (!dateString) return "";
    
    if (isMonthly) {
      if (dateString.length === 7 && dateString.includes('-')) {
        const [year, month] = dateString.split("-");
        const date = new Date(parseInt(year), parseInt(month) - 1, 1);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
        }
        return dateString;
      }
      if (dateString.includes('-') && isNaN(dateString.split('-')[0])) {
        const [monthName, year] = dateString.split('-');
        return `${monthName.slice(0, 3)} ${year}`;
      }
      if (dateString.match(/^[A-Za-z]{3}-\d{2}$/)) {
        return dateString;
      }
    }
    
    try {
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      }
    } catch (e) {
      return dateString;
    }
    return dateString;
  };

  const getPeriodLabel = (item, isMonthly) => {
    if (isMonthly) {
      if (item.month_label) return item.month_label;
      if (item.date && item.date.length === 7) return item.date;
      if (item.application_date && item.application_date.length === 7) return item.application_date;
      if (item.collection_date && item.collection_date.length === 7) return item.collection_date;
      if (item.disbursement_date && item.disbursement_date.length === 7) return item.disbursement_date;
      if (item.period_label && item.period_label.length === 7) return item.period_label;
      return item.date || item.application_date || item.collection_date || item.disbursement_date || "";
    }
    return item.period_label || item.date || item.application_date || item.collection_date || item.disbursement_date || "";
  };

  const sortByDateDescending = (data, isMonthly = false) => {
    if (!data || !data.length) return data;
    
    return [...data].sort((a, b) => {
      let dateA, dateB;
      
      if (isMonthly) {
        dateA = getPeriodLabel(a, true);
        dateB = getPeriodLabel(b, true);
      } else {
        dateA = getPeriodLabel(a, false);
        dateB = getPeriodLabel(b, false);
      }
      
      const getTimestamp = (dateStr) => {
        if (!dateStr) return 0;
        
        if (dateStr.length === 7 && dateStr.includes('-')) {
          const [year, month] = dateStr.split('-');
          return new Date(parseInt(year), parseInt(month) - 1, 1).getTime();
        }
        
        if (dateStr.includes('-') && isNaN(dateStr.split('-')[0])) {
          const [monthName, year] = dateStr.split('-');
          const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                             'July', 'August', 'September', 'October', 'November', 'December'];
          const monthIndex = monthNames.findIndex(m => m.toLowerCase() === monthName.toLowerCase());
          if (monthIndex !== -1) {
            return new Date(parseInt(year), monthIndex, 1).getTime();
          }
        }
        
        if (dateStr.includes('-')) {
          return new Date(dateStr).getTime();
        }
        
        return 0;
      };
      
      const timeA = getTimestamp(dateA);
      const timeB = getTimestamp(dateB);
      
      return timeB - timeA;
    });
  };

  const performExport = () => {
  try {
    setExporting(true);
    
    const isMonthly = activeTab === "month";
    
    let periodValue = "";
    if (activeTab === "custom") {
      periodValue = `${dateRange.startDate} to ${dateRange.endDate}`;
    } else if (dashboardData?.application_trend?.length > 0) {
      const sortedData = sortByDateDescending(dashboardData.application_trend, isMonthly);
      const latestItem = sortedData[0];
      const periodLabel = getPeriodLabel(latestItem, isMonthly);
      periodValue = formatDateForExport(periodLabel, isMonthly);
    }
      
      let htmlContent = `<!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Dashboard Export</title>
        <style>
          body { 
            font-family: Calibri, Arial, sans-serif; 
            margin: 20px; 
          }
          .section-title { 
            font-size: 12pt; 
            font-weight: bold; 
            margin-top: 20px; 
            margin-bottom: 8px; 
            color: #333;
          }
          table { 
            border-collapse: collapse; 
            width: 100%; 
            margin-bottom: 20px;
          }
          th { 
            background-color: #4472C4; 
            color: white; 
            font-weight: bold; 
            text-align: center; 
            padding: 8px; 
            border: 1px solid #aaa;
            font-size: 11pt;
          }
          td { 
            padding: 6px 8px; 
            border: 1px solid #aaa; 
            font-size: 10pt;
          }
          .number-cell {
            text-align: right;
          }
          .text-cell {
            text-align: left;
          }
        </style>
      </head>
      <body>`;
      
      // 1. DASHBOARD SUMMARY
      htmlContent += `<div class="section-title">DASHBOARD SUMMARY</div>`;
      htmlContent += `<table border="1">`;
      htmlContent += `<thead><tr>`;
      htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Metric</th>`;
      htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Value</th>`;
      htmlContent += `</tr></thead><tbody>`;
      htmlContent += `<tr><td class="text-cell">Total Applications</td><td class="number-cell">${totals?.totalApplications || 0}</td></tr>`;
      htmlContent += `<tr><td class="text-cell">Pending Applications</td><td class="number-cell">${totals?.pendingApplications || 0}</td></tr>`;
      htmlContent += `<tr><td class="text-cell">Completed Applications</td><td class="number-cell">${totals?.completedApplications || 0}</td></tr>`;
      htmlContent += `<tr><td class="text-cell">Rejected Applications</td><td class="number-cell">${totals?.rejectedApplications || 0}</td></tr>`;
      htmlContent += `<tr><td class="text-cell">Approved Applications</td><td class="number-cell">${totals?.approvedApplications || 0}</td></tr>`;
      htmlContent += `<tr><td class="text-cell">Total Disbursements (Count)</td><td class="number-cell">${totals?.disbursementCount || 0}</td></tr>`;
      htmlContent += `<tr><td class="text-cell">Total Disbursements (Amount)</td><td class="number-cell">${formatCurrencyWithSymbol(totals?.disbursementAmount)}</td></tr>`;
      htmlContent += `<tr><td class="text-cell">Total Collections (Count)</td><td class="number-cell">${totals?.collectionCount || 0}</td></tr>`;
      htmlContent += `<tr><td class="text-cell">Total Collections (Amount)</td><td class="number-cell">${formatCurrencyWithSymbol(totals?.collectionAmount)}</td></tr>`;
      htmlContent += `<tr><td class="text-cell">Report Period</td><td class="text-cell">${activeTab === "day" ? "Daily" : activeTab === "month" ? "Monthly" : "Custom Range"}</td></tr>`;
      htmlContent += `<tr><td class="text-cell">Period Value</td><td class="text-cell">${periodValue || "N/A"}</td></tr>`;
      htmlContent += `</tbody></table>`;

      // 2. APPLICATION TREND
      if (dashboardData?.application_trend?.length) {
        const sortedData = sortByDateDescending(dashboardData.application_trend, isMonthly);
        htmlContent += `<div class="section-title">APPLICATION TREND</div>`;
        htmlContent += `<table border="1"><thead><tr>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Period</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Total Applications</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Pending</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Completed</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Rejected</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Approved</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Completion Rate (%)</th>`;
        htmlContent += `</tr></thead><tbody>`;
        
        sortedData.forEach(item => {
          const periodLabel = getPeriodLabel(item, isMonthly);
          const totalApps = item.total_applications || 0;
          const completed = parseInt(item.total_completed_applications || 0);
          const rate = totalApps > 0 ? ((completed / totalApps) * 100).toFixed(2) : 0;
          
          htmlContent += `<tr>`;
          htmlContent += `<td class="text-cell">${formatDateForExport(periodLabel, isMonthly)}</td>`;
          htmlContent += `<td class="number-cell">${totalApps}</td>`;
          htmlContent += `<td class="number-cell">${item.total_pending_applications || 0}</td>`;
          htmlContent += `<td class="number-cell">${completed}</td>`;
          htmlContent += `<td class="number-cell">${item.total_rejected_applications || 0}</td>`;
          htmlContent += `<td class="number-cell">${item.total_approved_applications || 0}</td>`;
          htmlContent += `<td class="number-cell">${rate}%</td>`;
          htmlContent += `</tr>`;
        });
        htmlContent += `</tbody></table>`;
      }

      // 3. COLLECTION TREND
      if (dashboardData?.collection_trend?.length) {
        const sortedData = sortByDateDescending(dashboardData.collection_trend, isMonthly);
        htmlContent += `<div class="section-title">COLLECTION TREND</div>`;
        htmlContent += `<table border="1"><thead><tr>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Period</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Number of Collections</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Collection Amount</th>`;
        htmlContent += `</tr></thead><tbody>`;
        
        sortedData.forEach(item => {
          const periodLabel = getPeriodLabel(item, isMonthly);
          htmlContent += `<tr>`;
          htmlContent += `<td class="text-cell">${formatDateForExport(periodLabel, isMonthly)}</td>`;
          htmlContent += `<td class="number-cell">${item.total_no_of_collections || 0}</td>`;
          htmlContent += `<td class="number-cell">${formatCurrencyWithSymbol(item.total_collection_amount)}</td>`;
          htmlContent += `</tr>`;
        });
        htmlContent += `</tbody></table>`;
      }

      // 4. DISBURSEMENT TREND
      if (dashboardData?.disbursement_trend?.length) {
        const sortedData = sortByDateDescending(dashboardData.disbursement_trend, isMonthly);
        htmlContent += `<div class="section-title">DISBURSEMENT TREND</div>`;
        htmlContent += `<table border="1"><thead><tr>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Period</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Total Count</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Total Amount</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">New Customer Count</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">New Customer Amount</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Existing Customer Count</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Existing Customer Amount</th>`;
        htmlContent += `</tr></thead><tbody>`;
        
        sortedData.forEach(item => {
          const periodLabel = getPeriodLabel(item, isMonthly);
          htmlContent += `<tr>`;
          htmlContent += `<td class="text-cell">${formatDateForExport(periodLabel, isMonthly)}</td>`;
          htmlContent += `<td class="number-cell">${item.total_no_of_disbursements || 0}</td>`;
          htmlContent += `<td class="number-cell">${formatCurrencyWithSymbol(item.total_disbursement_amount)}</td>`;
          htmlContent += `<td class="number-cell">${item.total_no_of_new_disbursements || 0}</td>`;
          htmlContent += `<td class="number-cell">${formatCurrencyWithSymbol(item.total_new_customer_amount)}</td>`;
          htmlContent += `<td class="number-cell">${item.total_no_of_existing_disbursements || 0}</td>`;
          htmlContent += `<td class="number-cell">${formatCurrencyWithSymbol(item.total_existing_customer_amount)}</td>`;
          htmlContent += `</tr>`;
        });
        htmlContent += `</tbody></table>`;
      }

      // 5. CUSTOMER TREND
      if (dashboardData?.customer_trend?.length) {
        const sortedData = sortByDateDescending(dashboardData.customer_trend, isMonthly);
        htmlContent += `<div class="section-title">CUSTOMER TREND</div>`;
        htmlContent += `<table border="1"><thead><tr>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Period</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Total Applications</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">New Customers</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Existing Customers</th>`;
        htmlContent += `</tr></thead><tbody>`;
        
        sortedData.forEach(item => {
          const periodLabel = getPeriodLabel(item, isMonthly);
          htmlContent += `<tr>`;
          htmlContent += `<td class="text-cell">${formatDateForExport(periodLabel, isMonthly)}</td>`;
          htmlContent += `<td class="number-cell">${item.total_applications || 0}</td>`;
          htmlContent += `<td class="number-cell">${item.total_new_applications || 0}</td>`;
          htmlContent += `<td class="number-cell">${item.total_existing_applications || 0}</td>`;
          htmlContent += `</tr>`;
        });
        htmlContent += `</tbody></table>`;
      }

      // 6. OVERDUE ANALYSIS
      const overdueData = dashboardData?.overdueDPD || dashboardData?.overdue_dpd || [];
      if (overdueData.length) {
        const sortedData = [...overdueData].sort((a, b) => new Date(b.date) - new Date(a.date));
        htmlContent += `<div class="section-title">OVERDUE ANALYSIS</div>`;
        htmlContent += `<table border="1"><thead><tr>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Date</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">DPD 1-7 (Customers)</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">DPD 1-7 (Amount)</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">DPD 8-30 (Customers)</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">DPD 8-30 (Amount)</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">DPD 31-60 (Customers)</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">DPD 31-60 (Amount)</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">DPD 61-90 (Customers)</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">DPD 61-90 (Amount)</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">DPD 90+ (Customers)</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">DPD 90+ (Amount)</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Total Overdue Customers</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Total Overdue Amount</th>`;
        htmlContent += `</tr></thead><tbody>`;
        
        sortedData.forEach(item => {
          const dpd1_7 = item.dpd_1_7 || {};
          const dpd8_30 = item.dpd_8_30 || {};
          const dpd31_60 = item.dpd_31_60 || {};
          const dpd61_90 = item.dpd_61_90 || {};
          const dpd90plus = item.dpd_90_plus || {};
          
          const totalCustomers = (dpd1_7.no_of_customer || 0) + (dpd8_30.no_of_customer || 0) + 
                                 (dpd31_60.no_of_customer || 0) + (dpd61_90.no_of_customer || 0) + 
                                 (dpd90plus.no_of_customer || 0);
          const totalAmount = parseFloat(dpd1_7.overdue_amount || 0) + parseFloat(dpd8_30.overdue_amount || 0) + 
                              parseFloat(dpd31_60.overdue_amount || 0) + parseFloat(dpd61_90.overdue_amount || 0) + 
                              parseFloat(dpd90plus.overdue_amount || 0);
          
          htmlContent += `<tr>`;
          htmlContent += `<td class="text-cell">${formatDateForExport(item.date, false)}</td>`;
          htmlContent += `<td class="number-cell">${dpd1_7.no_of_customer || 0}</td>`;
          htmlContent += `<td class="number-cell">${formatCurrencyWithSymbol(dpd1_7.overdue_amount)}</td>`;
          htmlContent += `<td class="number-cell">${dpd8_30.no_of_customer || 0}</td>`;
          htmlContent += `<td class="number-cell">${formatCurrencyWithSymbol(dpd8_30.overdue_amount)}</td>`;
          htmlContent += `<td class="number-cell">${dpd31_60.no_of_customer || 0}</td>`;
          htmlContent += `<td class="number-cell">${formatCurrencyWithSymbol(dpd31_60.overdue_amount)}</td>`;
          htmlContent += `<td class="number-cell">${dpd61_90.no_of_customer || 0}</td>`;
          htmlContent += `<td class="number-cell">${formatCurrencyWithSymbol(dpd61_90.overdue_amount)}</td>`;
          htmlContent += `<td class="number-cell">${dpd90plus.no_of_customer || 0}</td>`;
          htmlContent += `<td class="number-cell">${formatCurrencyWithSymbol(dpd90plus.overdue_amount)}</td>`;
          htmlContent += `<td class="number-cell">${totalCustomers}</td>`;
          htmlContent += `<td class="number-cell">${formatCurrencyWithSymbol(totalAmount)}</td>`;
          htmlContent += `</tr>`;
        });
        htmlContent += `</tbody></table>`;
      }

      // 7. STATE WISE DATA
      if (dashboardData?.states_wise_data?.length) {
        let statesData = [...dashboardData.states_wise_data];
        
        if (isMonthly) {
          const stateMap = new Map();
          statesData.forEach(item => {
            if (stateMap.has(item.state)) {
              const existing = stateMap.get(item.state);
              stateMap.set(item.state, {
                state: item.state,
                total: existing.total + (item.total_applications || 0),
                completed: existing.completed + parseInt(item.total_completed_applications || 0),
                pending: existing.pending + parseInt(item.total_pending_applications || 0),
                rejected: existing.rejected + parseInt(item.total_rejected_applications || 0)
              });
            } else {
              stateMap.set(item.state, {
                state: item.state,
                total: item.total_applications || 0,
                completed: parseInt(item.total_completed_applications || 0),
                pending: parseInt(item.total_pending_applications || 0),
                rejected: parseInt(item.total_rejected_applications || 0)
              });
            }
          });
          statesData = Array.from(stateMap.values());
        }
        
        const sortedStates = [...statesData].sort((a, b) => (b.total_applications || b.total) - (a.total_applications || a.total));
        
        htmlContent += `<div class="section-title">STATE WISE DATA</div>`;
        htmlContent += `<table border="1"><thead><tr>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">State</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Total Applications</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Completed</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Pending</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Rejected</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Completion Rate (%)</th>`;
        htmlContent += `</tr></thead><tbody>`;
        
        sortedStates.forEach(item => {
          const total = item.total_applications || item.total || 0;
          const completed = parseInt(item.total_completed_applications || item.completed || 0);
          const rate = total > 0 ? ((completed / total) * 100).toFixed(2) : 0;
          
          htmlContent += `<tr>`;
          htmlContent += `<td class="text-cell">${item.state || "N/A"}</td>`;
          htmlContent += `<td class="number-cell">${total}</td>`;
          htmlContent += `<td class="number-cell">${completed}</td>`;
          htmlContent += `<td class="number-cell">${parseInt(item.total_pending_applications || item.pending || 0)}</td>`;
          htmlContent += `<td class="number-cell">${parseInt(item.total_rejected_applications || item.rejected || 0)}</td>`;
          htmlContent += `<td class="number-cell">${rate}%</td>`;
          htmlContent += `</tr>`;
        });
        htmlContent += `</tbody></table>`;
      }

      // 8. CITY WISE DATA
      if (dashboardData?.cities_wise_data?.length) {
        let citiesData = [...dashboardData.cities_wise_data];
        
        if (isMonthly) {
          const cityMap = new Map();
          citiesData.forEach(item => {
            if (cityMap.has(item.city)) {
              const existing = cityMap.get(item.city);
              cityMap.set(item.city, {
                city: item.city,
                total: existing.total + (item.total_applications || 0),
                completed: existing.completed + parseInt(item.total_completed_applications || 0),
                pending: existing.pending + parseInt(item.total_pending_applications || 0),
                rejected: existing.rejected + parseInt(item.total_rejected_applications || 0)
              });
            } else {
              cityMap.set(item.city, {
                city: item.city,
                total: item.total_applications || 0,
                completed: parseInt(item.total_completed_applications || 0),
                pending: parseInt(item.total_pending_applications || 0),
                rejected: parseInt(item.total_rejected_applications || 0)
              });
            }
          });
          citiesData = Array.from(cityMap.values());
        }
        
        const sortedCities = [...citiesData].sort((a, b) => (b.total_applications || b.total) - (a.total_applications || a.total));
        
        htmlContent += `<div class="section-title">CITY WISE DATA</div>`;
        htmlContent += `<table border="1"><thead><tr>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">City</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Total Applications</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Completed</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Pending</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Rejected</th>`;
        htmlContent += `<th bgcolor="#4472C4" style="color: white; font-weight: bold; text-align: center; padding: 8px;">Completion Rate (%)</th>`;
        htmlContent += `</tr></thead><tbody>`;
        
        sortedCities.forEach(item => {
          const total = item.total_applications || item.total || 0;
          const completed = parseInt(item.total_completed_applications || item.completed || 0);
          const rate = total > 0 ? ((completed / total) * 100).toFixed(2) : 0;
          
          htmlContent += `<tr>`;
          htmlContent += `<td class="text-cell">${item.city || "N/A"}</td>`;
          htmlContent += `<td class="number-cell">${total}</td>`;
          htmlContent += `<td class="number-cell">${completed}</td>`;
          htmlContent += `<td class="number-cell">${parseInt(item.total_pending_applications || item.pending || 0)}</td>`;
          htmlContent += `<td class="number-cell">${parseInt(item.total_rejected_applications || item.rejected || 0)}</td>`;
          htmlContent += `<td class="number-cell">${rate}%</td>`;
          htmlContent += `</tr>`;
        });
        htmlContent += `</tbody></table>`;
      }
      
      htmlContent += `</body></html>`;
      
      const filename = `dashboard_export_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.xls`;
      const blob = new Blob([htmlContent], { type: 'application/vnd.ms-excel' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 100);
      
      toast.success("Dashboard data exported successfully!");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export data");
    } finally {
      setExporting(false);
    }
  };

  const handleExport = () => {
    if (!dashboardData) {
      toast.error("No data available to export");
      return;
    }

    Swal.fire({
      title: 'Export Dashboard Data?',
      html: `<p>Period: ${activeTab === "day" ? "Daily Report" : activeTab === "month" ? "Monthly Report" : "Custom Range"}</p>`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Yes, Export Data',
      cancelButtonText: 'Cancel',
      background: isDark ? '#1f2937' : '#ffffff',
      color: isDark ? '#ffffff' : '#000000',
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: 'Exporting Data...',
          html: 'Please wait while we prepare your Excel file',
          allowOutsideClick: false,
          allowEscapeKey: false,
          showConfirmButton: false,
          didOpen: () => Swal.showLoading(),
          background: isDark ? '#1f2937' : '#ffffff',
        });
        
        performExport();
        
        setTimeout(() => Swal.close(), 500);
      }
    });
  };

  return (
    <button
      onClick={handleExport}
      disabled={exporting || !dashboardData}
      className={`px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-200 font-medium ${
        isDark 
          ? "bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400 shadow-lg" 
          : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md"
      } ${(exporting || !dashboardData) ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 cursor-pointer'}`}
    >
      {exporting ? (
        <>
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium">Exporting...</span>
        </>
      ) : (
        <>
          <FileSpreadsheet className="w-4 h-4" />
          <span className="text-sm font-medium">Export</span>
        </>
      )}
    </button>
  );
};

export default ExportDashboardButton;