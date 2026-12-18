"use client";
import React, { useState } from "react";
import { TrendingUp, TrendingDown, IndianRupee, Wallet, Receipt, Briefcase, Zap, Home, Megaphone, FileText, MoreHorizontal, ChevronDown, ChevronUp, Eye } from "lucide-react";

const ProfitLossSummary = ({ data, isDark }) => {
  const [showReports, setShowReports] = useState(false);

  const formatCurrency = (amount) => {
    const numAmount = parseFloat(amount) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(numAmount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = String(date.getFullYear()).slice(-2);
      return `${day}-${month}-${year}`;
    } catch {
      return dateString;
    }
  };

  const isProfit = data.profitLoss > 0;

  const calculateTotals = () => {
    if (!data.reports || data.reports.length === 0) return null;
    
    return data.reports.reduce((totals, report) => {
      totals.approvedAmount += parseFloat(report.approved_amount) || 0;
      totals.disburseAmount += parseFloat(report.disburse_amount) || 0;
      totals.processFee += parseFloat(report.processfee) || 0;
      totals.processFeeGST += parseFloat(report.processfee_gst) || 0;
      totals.previousCollection += parseFloat(report.previous_collection_amount) || 0;
      totals.currentCollection += parseFloat(report.current_collection_amount) || 0;
      totals.profit += parseFloat(report.profit) || 0;
      return totals;
    }, {
      approvedAmount: 0,
      disburseAmount: 0,
      processFee: 0,
      processFeeGST: 0,
      previousCollection: 0,
      currentCollection: 0,
      profit: 0
    });
  };

  const totals = calculateTotals();

  const expenseCategories = [
    { key: "salary", label: "Salary", icon: Wallet, color: "blue" },
    { key: "mobileExpenses", label: "Mobile Expenses", icon: Zap, color: "purple" },
    { key: "convence", label: "Convence", icon: Briefcase, color: "cyan" },
    { key: "interest", label: "Interest", icon: Receipt, color: "orange" },
    { key: "electricity", label: "Electricity", icon: Zap, color: "yellow" },
    { key: "rent", label: "Rent", icon: Home, color: "indigo" },
    { key: "promotion", label: "Promotion/Advertisement", icon: Megaphone, color: "pink" },
    { key: "cibil", label: "CIBIL", icon: FileText, color: "teal" },
    { key: "others", label: "Others", icon: MoreHorizontal, color: "gray" }
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: isDark ? "bg-blue-900/30" : "bg-blue-100",
      purple: isDark ? "bg-purple-900/30" : "bg-purple-100",
      cyan: isDark ? "bg-cyan-900/30" : "bg-cyan-100",
      orange: isDark ? "bg-orange-900/30" : "bg-orange-100",
      yellow: isDark ? "bg-yellow-900/30" : "bg-yellow-100",
      indigo: isDark ? "bg-indigo-900/30" : "bg-indigo-100",
      pink: isDark ? "bg-pink-900/30" : "bg-pink-100",
      teal: isDark ? "bg-teal-900/30" : "bg-teal-100",
      gray: isDark ? "bg-gray-700" : "bg-gray-100",
      green: isDark ? "bg-green-900/30" : "bg-green-100",
      red: isDark ? "bg-red-900/30" : "bg-red-100"
    };
    return colors[color] || colors.gray;
  };

  const getTextColor = (color) => {
    const colors = {
      blue: isDark ? "text-blue-400" : "text-blue-600",
      purple: isDark ? "text-purple-400" : "text-purple-600",
      cyan: isDark ? "text-cyan-400" : "text-cyan-600",
      orange: isDark ? "text-orange-400" : "text-orange-600",
      yellow: isDark ? "text-yellow-400" : "text-yellow-600",
      indigo: isDark ? "text-indigo-400" : "text-indigo-600",
      pink: isDark ? "text-pink-400" : "text-pink-600",
      teal: isDark ? "text-teal-400" : "text-teal-600",
      gray: isDark ? "text-gray-400" : "text-gray-600",
      green: isDark ? "text-green-400" : "text-green-600",
      red: isDark ? "text-red-400" : "text-red-600"
    };
    return colors[color] || colors.gray;
  };

  const handleToggleReports = () => {
    setShowReports(!showReports);
  };

  // Summary card data
  const summaryCards = [
    {
      title: "Total Income",
      value: data.totalCollection,
      icon: IndianRupee,
      color: "blue",
      bgColor: isDark ? "bg-blue-900/20" : "bg-blue-50",
      borderColor: isDark ? "border-blue-600/30" : "border-blue-200",
      textColor: isDark ? "text-blue-400" : "text-blue-600"
    },
    {
      title: "Total Expenses",
      value: data.totalExpenses,
      icon: IndianRupee,
      color: "red",
      bgColor: isDark ? "bg-red-900/20" : "bg-red-50",
      borderColor: isDark ? "border-red-600/30" : "border-red-200",
      textColor: isDark ? "text-red-400" : "text-red-600"
    },
    {
      title: isProfit ? "Net Profit" : "Net Loss",
      value: Math.abs(data.profitLoss),
      icon: isProfit ? TrendingUp : TrendingDown,
      color: isProfit ? "green" : "red",
      bgColor: isDark 
        ? (isProfit ? "bg-green-900/20" : "bg-red-900/20")
        : (isProfit ? "bg-green-50" : "bg-red-50"),
      borderColor: isDark 
        ? (isProfit ? "border-green-600/30" : "border-red-600/30")
        : (isProfit ? "border-green-200" : "border-red-200"),
      textColor: isDark 
        ? (isProfit ? "text-green-400" : "text-red-400")
        : (isProfit ? "text-green-600" : "text-red-600")
    }
  ];

  return (
    <div className={`p-6 rounded-2xl border-2 ${
      isDark 
        ? "bg-gray-800/50 border-emerald-600/30 shadow-xl shadow-black/20" 
        : "bg-white border-emerald-200 shadow-lg"
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-emerald-200/30 dark:border-emerald-700/30">
        <div>
          <h2 className={`text-2xl font-bold ${isDark ? "text-white" : "text-gray-800"}`}>
            Profit & Loss Statement
          </h2>
          <p className={`text-sm mt-1 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            {data.month && data.year ? `${data.month} ${data.year}` : "Period"}
          </p>
        </div>
        <div className={`p-3 rounded-xl ${
          isProfit 
            ? (isDark ? "bg-green-900/30" : "bg-green-50")
            : (isDark ? "bg-red-900/30" : "bg-red-50")
        }`}>
          {isProfit ? (
            <TrendingUp className={`w-8 h-8 ${isDark ? "text-green-400" : "text-green-600"}`} />
          ) : (
            <TrendingDown className={`w-8 h-8 ${isDark ? "text-red-400" : "text-red-600"}`} />
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {summaryCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className={`p-5 rounded-xl border-2 text-center transition-all hover:shadow-lg ${card.bgColor} ${card.borderColor}`}
            >
              <div className="flex items-center justify-center mb-3">
                <div className={`p-3 rounded-xl ${getColorClasses(card.color)}`}>
                  <Icon className={`w-6 h-6 ${card.textColor}`} />
                </div>
              </div>
              <p className={`text-sm font-medium mb-2 ${card.textColor}`}>
                {card.title}
              </p>
              <p className={`text-2xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                {formatCurrency(card.value)}
              </p>
            </div>
          );
        })}
      </div>

      {/* Expenses Breakdown */}
      <div className={`rounded-xl border-2 overflow-hidden mb-6 ${
        isDark ? "border-red-600/30" : "border-red-200"
      }`}>
        <div className={`p-4 ${isDark ? "bg-red-900/20" : "bg-red-50"}`}>
          <h3 className={`text-lg font-semibold flex items-center gap-2 ${isDark ? "text-red-400" : "text-red-600"}`}>
            <IndianRupee className="w-5 h-5" />
            Expenses Breakdown
          </h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 p-4">
          {expenseCategories.map((cat) => {
            const Icon = cat.icon;
            const amount = data.expenseBreakdown?.[cat.key] || 0;
            if (amount === 0) return null;
            return (
              <div
                key={cat.key}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  isDark ? "border-gray-700 bg-gray-700/30" : "border-gray-200 bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${getColorClasses(cat.color)}`}>
                    <Icon className={`w-4 h-4 ${getTextColor(cat.color)}`} />
                  </div>
                  <span className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                    {cat.label}
                  </span>
                </div>
                <span className={`font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                  {formatCurrency(amount)}
                </span>
              </div>
            );
          })}
          {expenseCategories.every(cat => (data.expenseBreakdown?.[cat.key] || 0) === 0) && (
            <div className="col-span-full text-center py-4 text-gray-500">No expense data available</div>
          )}
        </div>
        <div className={`p-4 border-t-2 ${isDark ? "border-red-600/30 bg-red-900/10" : "border-red-200 bg-red-50/50"}`}>
          <div className="flex justify-between items-center">
            <span className={`font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
              Total Expenses
            </span>
            <span className={`text-xl font-bold ${isDark ? "text-red-400" : "text-red-600"}`}>
              {formatCurrency(data.totalExpenses)}
            </span>
          </div>
        </div>
      </div>

      {/* Reports Summary - Updated with removed columns */}
      {totals && (
        <div className={`mt-6 rounded-xl border-2 overflow-hidden ${
          isDark ? "border-emerald-600/30" : "border-emerald-200"
        }`}>
          <div className={`p-4 ${isDark ? "bg-emerald-900/20" : "bg-emerald-50"}`}>
            <h4 className={`text-sm font-semibold flex items-center gap-2 ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
              <FileText className="w-4 h-4" />
              Reports Summary
            </h4>
          </div>
          
          <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            <div className={`p-3 rounded-lg text-center ${isDark ? "bg-gray-700/30" : "bg-gray-50"}`}>
              <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>Approved</p>
              <p className={`text-sm font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                {formatCurrency(totals.approvedAmount)}
              </p>
            </div>
            <div className={`p-3 rounded-lg text-center ${isDark ? "bg-gray-700/30" : "bg-gray-50"}`}>
              <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>Disbursed</p>
              <p className={`text-sm font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                {formatCurrency(totals.disburseAmount)}
              </p>
            </div>
            <div className={`p-3 rounded-lg text-center ${isDark ? "bg-blue-900/20" : "bg-blue-50"}`}>
              <p className={`text-xs ${isDark ? "text-blue-400" : "text-blue-600"}`}>Process Fee</p>
              <p className={`text-sm font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                {formatCurrency(totals.processFee)}
              </p>
              <p className={`text-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}>
                +GST {formatCurrency(totals.processFeeGST)}
              </p>
            </div>
            <div className={`p-3 rounded-lg text-center ${isDark ? "bg-gray-700/30" : "bg-gray-50"}`}>
              <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>Prev Collection</p>
              <p className={`text-sm font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                {formatCurrency(totals.previousCollection)}
              </p>
            </div>
            <div className={`p-3 rounded-lg text-center ${isDark ? "bg-gray-700/30" : "bg-gray-50"}`}>
              <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>Curr Collection</p>
              <p className={`text-sm font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                {formatCurrency(totals.currentCollection)}
              </p>
            </div>
            <div className={`p-3 rounded-lg text-center col-span-2 sm:col-span-1 ${totals.profit > 0 ? (isDark ? "bg-green-900/20" : "bg-green-50") : (isDark ? "bg-red-900/20" : "bg-red-50")}`}>
              <p className={`text-xs ${totals.profit > 0 ? (isDark ? "text-green-400" : "text-green-600") : (isDark ? "text-red-400" : "text-red-600")}`}>
                Total Profit
              </p>
              <p className={`text-base font-bold ${totals.profit > 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                {formatCurrency(totals.profit)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Reports Table - Updated with removed columns */}
      {data.reports && data.reports.length > 0 && (
        <div className="mt-6">
          <button
            onClick={handleToggleReports}
            className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
              isDark 
                ? "bg-gray-700/50 border-gray-600 hover:bg-gray-700" 
                : "bg-gray-50 border-gray-200 hover:bg-gray-100"
            }`}
          >
            <span className={`font-semibold flex items-center gap-2 ${isDark ? "text-white" : "text-gray-800"}`}>
              <FileText className="w-5 h-5" />
              Transaction Reports ({data.reports.length} records)
            </span>
            {showReports ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          
          {showReports && (
            <div className="mt-3 overflow-x-auto rounded-xl border-2">
              <div className="overflow-x-auto max-h-[500px] relative">
                <table className={`w-full text-sm min-w-max ${
                  isDark ? "border-gray-700" : "border-gray-200"
                }`}>
                  <thead className={`sticky top-0 z-20 border-b-2 ${
                    isDark
                      ? "bg-gradient-to-r from-gray-900 to-gray-800 border-gray-600"
                      : "bg-gradient-to-r from-gray-100 to-gray-200 border-gray-300"
                  }`}>
                    <tr>
                      <th className={`px-2 py-3 text-left text-xs font-bold border-r ${isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"}`} style={{ minWidth: "90px" }}>Date</th>
                      <th className={`px-4 py-3 text-left text-xs font-bold border-r ${isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"}`} style={{ minWidth: "110px" }}>Loan No</th>
                      <th className={`px-4 py-3 text-right text-xs font-bold border-r ${isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"}`}>Approved</th>
                      <th className={`px-4 py-3 text-right text-xs font-bold border-r ${isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"}`}>Disbursed</th>
                      <th className={`px-4 py-3 text-right text-xs font-bold border-r ${isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"}`}>Process Fee</th>
                      <th className={`px-4 py-3 text-right text-xs font-bold border-r ${isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"}`}>Process GST</th>
                      <th className={`px-4 py-3 text-right text-xs font-bold border-r ${isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"}`}>Prev Coll</th>
                      <th className={`px-4 py-3 text-right text-xs font-bold border-r ${isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"}`}>Curr Coll</th>
                      <th className={`px-4 py-3 text-right text-xs font-bold border-r ${isDark ? "text-gray-100 border-gray-600/80" : "text-gray-700 border-gray-300/80"}`}>Profit</th>
                      <th className={`px-4 py-3 text-center text-xs font-bold ${isDark ? "text-gray-100" : "text-gray-700"}`} style={{ minWidth: "80px" }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.reports.map((report, idx) => (
                      <tr
                        key={idx}
                        className={`border-t transition-all ${
                          isDark
                            ? idx % 2 === 0 ? "bg-gray-700/30" : "bg-gray-800/30"
                            : idx % 2 === 0 ? "bg-gray-50/50" : "bg-white/50"
                        } ${isDark ? "border-gray-700" : "border-gray-200"}`}
                      >
                        <td className={`px-2 py-2 border-r ${isDark ? "border-gray-700" : "border-gray-200"}`} style={{ minWidth: "90px" }}>
                          <span className={`text-xs ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                            {formatDate(report.collection_date)}
                          </span>
                        </td>
                        <td className={`px-4 py-2 border-r ${isDark ? "border-gray-700" : "border-gray-200"}`} style={{ minWidth: "110px" }}>
                          <span className={`font-mono text-xs ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                            {report.loan_no}
                          </span>
                        </td>
                        <td className={`px-4 py-2 text-right border-r ${isDark ? "border-gray-700" : "border-gray-200"}`}>
                          <span className={`text-xs ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                            {formatCurrency(report.approved_amount)}
                          </span>
                        </td>
                        <td className={`px-4 py-2 text-right border-r ${isDark ? "border-gray-700" : "border-gray-200"}`}>
                          <span className={`text-xs ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                            {formatCurrency(report.disburse_amount)}
                          </span>
                        </td>
                        <td className={`px-4 py-2 text-right border-r ${isDark ? "border-gray-700" : "border-gray-200"}`}>
                          <span className={`text-xs ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                            {formatCurrency(report.processfee)}
                          </span>
                        </td>
                        <td className={`px-4 py-2 text-right border-r ${isDark ? "border-gray-700" : "border-gray-200"}`}>
                          <span className={`text-xs ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                            {formatCurrency(report.processfee_gst)}
                          </span>
                        </td>
                        <td className={`px-4 py-2 text-right border-r ${isDark ? "border-gray-700" : "border-gray-200"}`}>
                          <span className={`text-xs ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                            {formatCurrency(report.previous_collection_amount)}
                          </span>
                        </td>
                        <td className={`px-4 py-2 text-right border-r ${isDark ? "border-gray-700" : "border-gray-200"}`}>
                          <span className={`text-xs ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                            {formatCurrency(report.current_collection_amount)}
                          </span>
                        </td>
                        <td className={`px-4 py-2 text-right border-r ${isDark ? "border-gray-700" : "border-gray-200"}`}>
                          <span className={`text-xs font-semibold ${
                            report.profit > 0 
                              ? "text-green-600 dark:text-green-400" 
                              : report.profit < 0 
                                ? "text-red-600 dark:text-red-400" 
                                : isDark ? "text-gray-300" : "text-gray-700"
                          }`}>
                            {formatCurrency(report.profit)}
                          </span>
                        </td>
                        <td className={`px-4 py-2 text-center`}>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            report.loan_status === 13 
                              ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300" 
                              : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300"
                          }`}>
                            {report.loan_status === 13 ? "Closed" : "Open"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      {data.addedBy && data.addedBy !== 'N/A' && (
        <div className={`mt-6 pt-4 text-center text-sm border-t ${isDark ? "border-gray-700 text-gray-500" : "border-gray-200 text-gray-400"}`}>
          Last updated by: {data.addedBy}
        </div>
      )}
    </div>
  );
};

export default ProfitLossSummary;