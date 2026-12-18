"use client";
import React from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  Clock, 
  AlertCircle,
  Percent,
  ShieldAlert,
  Wallet,
  PiggyBank,
  Landmark
} from "lucide-react";
import { formatCurrency } from "@/lib/services/MISService";

const MISSummaryCards = ({ isDark, stats, loading }) => {
  const cards = [
    {
      title: "Total Disbursed",
      count: stats.totalDisbursedCount,
      amount: stats.totalDisbursedAmount,
      icon: TrendingUp,
      color: "emerald",
      gradient: "from-emerald-500 to-teal-500"
    },
    {
      title: "Total Collection",
      count: stats.totalCollectedCount,
      amount: stats.totalCollectedAmount,
      icon: TrendingDown,
      color: "blue",
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      title: "Partial Collection",
      count: stats.partialCollectionCount || 0,
      amount: stats.partialCollectionAmount || 0,
      icon: Wallet,
      color: "cyan",
      gradient: "from-cyan-500 to-blue-500"
    },
    {
      title: "Partial Pending",
      count: stats.partialCollectionCount || 0,
      amount: stats.partialPendingAmount || 0,
      icon: Clock,
      color: "teal",
      gradient: "from-teal-500 to-emerald-500",
      details: [
        { label: "Normal Interest", value: stats.partialPendingNormalInterest },
        { label: "Penal Interest", value: stats.partialPendingPenalInterest },
        { label: "Penalty", value: stats.partialPendingPenalty }
      ]
    },
    {
      title: "Balance O/S",
      count: stats.balanceDueCount,
      amount: stats.balanceDueAmount,
      icon: PiggyBank,
      color: "orange",
      gradient: "from-orange-500 to-amber-500",
      details: [
        { label: "Normal Interest", value: stats.totalNormalInterest },
        { label: "Penal Interest", value: stats.totalPenaltyInterest },
        { label: "Penalty", value: stats.totalPenalty }
      ]
    },
    {
      title: "Total Pending O/S",
      count: stats.totalPendingOsCount,
      amount: stats.totalPendingOsAmount,
      icon: AlertCircle,
      color: "indigo",
      gradient: "from-indigo-500 to-purple-500",
      details: [
        { label: "Normal Interest", value: stats.totalPendingOsNormalInterest },
        { label: "Penal Interest", value: stats.totalPendingOsPenalInterest },
        { label: "Penalty", value: stats.totalPendingOsPenalty }
      ]
    },
    {
      title: "Normal Interest",
      amount: stats.totalPendingOsNormalInterest,
      icon: Percent,
      color: "purple",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      title: "Penal Interest",
      amount: stats.totalPendingOsPenalInterest,
      icon: AlertCircle,
      color: "red",
      gradient: "from-red-500 to-rose-500"
    },
    {
      title: "Penalty",
      amount: stats.totalPendingOsPenalty,
      icon: ShieldAlert,
      color: "yellow",
      gradient: "from-yellow-500 to-orange-500"
    }
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <div
            key={i}
            className={`rounded-2xl border-2 p-4 animate-pulse ${
              isDark
                ? "bg-gray-800/50 border-emerald-600/30"
                : "bg-white/70 border-emerald-200"
            }`}
          >
            <div className="h-20"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
      {cards.map((card, idx) => (
        <div
          key={idx}
          className={`group rounded-2xl border-2 overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
            isDark
              ? "bg-gray-800/50 border-emerald-600/30 backdrop-blur-sm"
              : "bg-white/70 border-emerald-200 shadow-lg"
          }`}
        >
          <div className={`p-4 bg-gradient-to-r ${card.gradient} opacity-10 group-hover:opacity-20 transition-opacity`}></div>
          <div className="p-4 -mt-8">
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2 rounded-xl bg-gradient-to-r ${card.gradient} bg-opacity-20`}>
                <card.icon className={`w-5 h-5 text-${card.color}-800`} />
              </div>
              {card.count !== undefined && (
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                  isDark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600"
                }`}>
                  {card.count.toLocaleString()} records
                </span>
              )}
            </div>
            
            <h3 className={`text-sm font-medium mb-1 ${
              isDark ? "text-gray-400" : "text-gray-600"
            }`}>
              {card.title}
            </h3>
            
            {card.count !== undefined && (
              <p className={`text-2xl font-bold mb-1 ${
                isDark ? "text-white" : "text-gray-800"
              }`}>
                {card.count.toLocaleString()}
              </p>
            )}
            
            <p className={`text-lg font-semibold ${
              isDark ? "text-emerald-400" : "text-emerald-600"
            }`}>
              {formatCurrency(card.amount)}
            </p>

            {/* Details Breakdown */}
            {card.details && (
              <div className={`mt-3 pt-2 border-t text-xs space-y-1 ${
                isDark ? "border-gray-700 text-gray-400" : "border-gray-200 text-gray-500"
              }`}>
                {card.details.map((detail, i) => (
                  <div key={i} className="flex justify-between">
                    <span>{detail.label}:</span>
                    <span className={`font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                      {formatCurrency(detail.value)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MISSummaryCards;