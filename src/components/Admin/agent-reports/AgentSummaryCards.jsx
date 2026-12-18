// components/agent-reports/AgentSummaryCards.jsx
"use client";
import React from "react";
import { Users, Briefcase, CheckCircle, Clock, XCircle, TrendingUp } from "lucide-react";

const AgentSummaryCards = ({ reports, isDark }) => {
  const totalAgents = reports.length;
  const totalApplications = reports.reduce((sum, r) => sum + r.totalApplications, 0);
  const totalCompleted = reports.reduce((sum, r) => sum + r.completed, 0);
  const totalPending = reports.reduce((sum, r) => sum + r.pending, 0);
  const totalRejected = reports.reduce((sum, r) => sum + r.rejected, 0);
  const avgCompletionRate = totalApplications > 0 
    ? Math.round((totalCompleted / totalApplications) * 100) 
    : 0;

  const cards = [
    {
      label: "Total Agents",
      value: totalAgents,
      icon: <Users className="w-5 h-5" />,
      color: "blue"
    },
    {
      label: "Total Applications",
      value: totalApplications,
      icon: <Briefcase className="w-5 h-5" />,
      color: "emerald"
    },
    {
      label: "Completed",
      value: totalCompleted,
      icon: <CheckCircle className="w-5 h-5" />,
      color: "green"
    },
    {
      label: "Pending",
      value: totalPending,
      icon: <Clock className="w-5 h-5" />,
      color: "yellow"
    },
    {
      label: "Rejected",
      value: totalRejected,
      icon: <XCircle className="w-5 h-5" />,
      color: "red"
    },
    {
      label: "Completion Rate",
      value: `${avgCompletionRate}%`,
      icon: <TrendingUp className="w-5 h-5" />,
      color: "purple"
    }
  ];

  const colorStyles = {
    blue: {
      bg: isDark ? "bg-blue-900/30" : "bg-blue-50",
      border: isDark ? "border-blue-700" : "border-blue-200",
      text: isDark ? "text-blue-400" : "text-blue-600"
    },
    emerald: {
      bg: isDark ? "bg-emerald-900/30" : "bg-emerald-50",
      border: isDark ? "border-emerald-700" : "border-emerald-200",
      text: isDark ? "text-emerald-400" : "text-emerald-600"
    },
    green: {
      bg: isDark ? "bg-green-900/30" : "bg-green-50",
      border: isDark ? "border-green-700" : "border-green-200",
      text: isDark ? "text-green-400" : "text-green-600"
    },
    yellow: {
      bg: isDark ? "bg-yellow-900/30" : "bg-yellow-50",
      border: isDark ? "border-yellow-700" : "border-yellow-200",
      text: isDark ? "text-yellow-400" : "text-yellow-600"
    },
    red: {
      bg: isDark ? "bg-red-900/30" : "bg-red-50",
      border: isDark ? "border-red-700" : "border-red-200",
      text: isDark ? "text-red-400" : "text-red-600"
    },
    purple: {
      bg: isDark ? "bg-purple-900/30" : "bg-purple-50",
      border: isDark ? "border-purple-700" : "border-purple-200",
      text: isDark ? "text-purple-400" : "text-purple-600"
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
      {cards.map((card, index) => {
        const style = colorStyles[card.color] || colorStyles.blue;
        return (
          <div
            key={index}
            className={`rounded-xl border-2 p-4 transition-all duration-200 hover:scale-105 ${style.bg} ${style.border}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                  {card.label}
                </p>
                <p className={`text-xl font-bold mt-1 ${isDark ? "text-white" : "text-gray-900"}`}>
                  {card.value}
                </p>
              </div>
              <div className={`p-2 rounded-lg ${style.bg}`}>
                <div className={style.text}>
                  {card.icon}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AgentSummaryCards;