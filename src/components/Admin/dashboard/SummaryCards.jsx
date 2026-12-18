import React from "react";
import { BadgeCheck, FileX2, Users, FileCheck, Clock, FileText, IndianRupee } from "lucide-react";
import DashboardCard from "./DashboardCard";

const SummaryCards = ({ totals, isDark }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
  };

  const cards = [
    { title: "Total Applications", value: totals?.totalApplications || 0, icon: Users, color: "text-blue-600", bg: "from-blue-50 to-indigo-100", subtitle: "Applications" },
    { title: "Pending Applications", value: totals?.pendingApplications || 0, icon: Clock, color: "text-amber-600", bg: "from-amber-50 to-orange-100", subtitle: "Applications" },
    { title: "Completed Applications", value: totals?.completedApplications || 0, icon: FileCheck, color: "text-green-600", bg: "from-green-50 to-emerald-100", subtitle: "Applications" },
    { title: "Rejected Applications", value: totals?.rejectedApplications || 0, icon: FileX2, color: "text-red-600", bg: "from-red-50 to-rose-100", subtitle: "Applications" },
    { title: "Approved Applications", value: totals?.approvedApplications || 0, icon: BadgeCheck, color: "text-sky-600", bg: "from-sky-50 to-cyan-100", subtitle: "Applications" },
    { 
      title: "Total Disbursements", 
      value: <div><div className={`text-xl font-bold leading-tight break-words ${isDark ? "text-white" : "text-gray-900"}`}>{formatCurrency(totals?.disbursementAmount || 0)}</div><div className={`text-xs mt-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}>{totals?.disbursementCount || 0} Applications</div></div>,
      icon: FileText, color: "text-purple-600", bg: "from-purple-50 to-violet-100"
    },
    { 
      title: "Total Collections", 
      value: <div><div className={`text-xl font-bold leading-tight break-words ${isDark ? "text-white" : "text-gray-900"}`}>{formatCurrency(totals?.collectionAmount || 0)}</div><div className={`text-xs mt-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}>{totals?.collectionCount || 0} Records</div></div>,
      icon: IndianRupee, color: "text-emerald-600", bg: "from-teal-50 to-teal-100"
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      {cards.map((card, idx) => (
        <DashboardCard key={idx} title={card.title} value={card.value} icon={card.icon} iconColor={card.color} bgColor={`bg-gradient-to-br ${card.bg}`} isDark={isDark} subtitle={card.subtitle} />
      ))}
    </div>
  );
};

export default SummaryCards;
