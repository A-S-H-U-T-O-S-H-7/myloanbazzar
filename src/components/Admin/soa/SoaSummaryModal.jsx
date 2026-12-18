"use client";
import React from "react";
import { X, ReceiptText, Wallet, Scale, User, CreditCard } from "lucide-react";

const formatCurrency = (value) => {
  const amount = Number.parseFloat(value || 0);
  return amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const SummaryCard = ({ title, icon: Icon, theme, children, isDark }) => (
  <div
    className={`rounded-3xl border shadow-lg overflow-hidden ${
      isDark
        ? "bg-gray-900/80 border-gray-700 shadow-black/20"
        : "bg-white border-gray-200 shadow-emerald-100/80"
    }`}
  >
    <div className={`px-5 py-4 border-b ${theme.header}`}>
      <div className="flex items-center gap-3">
        <div className={`p-2.5 rounded-2xl ${theme.badge}`}>
          <Icon className="w-5 h-5" />
        </div>
        <h3 className="text-sm sm:text-base font-bold tracking-wide uppercase">
          {title}
        </h3>
      </div>
    </div>
    <div className="p-4 sm:p-5">{children}</div>
  </div>
);

const DataGrid = ({
  items,
  accentClass,
  isDark,
  compact = false,
  gridClassName = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
}) => (
  <div className={`grid ${gridClassName} gap-2 sm:gap-3`}>
    {items.map((item) => (
      <div
        key={item.label}
        className={`min-w-0 rounded-2xl border ${
          compact ? "p-2 sm:p-3" : "p-2.5 sm:p-4"
        } ${
          isDark ? "bg-gray-800/70 border-gray-700" : "bg-gray-50 border-gray-200"
        }`}
      >
        <p className={`text-[10px] sm:text-xs font-semibold uppercase tracking-wide leading-tight break-words ${accentClass}`}>
          {item.label}
        </p>
        <p className={`mt-1.5 ${compact ? "text-[11px] sm:text-base" : "text-xs sm:text-lg"} font-bold leading-tight break-words ${isDark ? "text-white" : "text-gray-900"}`}>
          Rs {formatCurrency(item.value)}
        </p>
      </div>
    ))}
  </div>
);

const SoaSummaryModal = ({ isOpen, onClose, summary, customer, isDark }) => {
  if (!isOpen || !summary) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={`relative w-full max-w-6xl max-h-[92vh] overflow-hidden rounded-[28px] border shadow-2xl ${
          isDark
            ? "bg-gray-950 border-emerald-700/40"
            : "bg-white border-emerald-200"
        }`}
      >
        <div
          className={`px-5 sm:px-7 py-5 border-b ${
            isDark
              ? "bg-gradient-to-r from-emerald-950 via-teal-950 to-gray-950 border-emerald-800/40"
              : "bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-emerald-200"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className={`text-sm md:text-lg font-semibold uppercase tracking-[0.2em] ${isDark ? "text-emerald-300" : "text-emerald-700"}`}>
                SOA Summary
              </p>
              <div className="mt-3 flex items-center gap-2 text-sm flex-nowrap overflow-hidden pr-1">
                <div className={`min-w-0 inline-flex items-center gap-2 px-3 py-2 rounded-xl ${isDark ? "bg-gray-900 text-gray-200" : "bg-white text-gray-700 border border-gray-200"}`}>
                  <User className="w-4 h-4" />
                  <span className="truncate">{customer?.fullname || "N/A"}</span>
                </div>
                <div className={`shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-xl ${isDark ? "bg-gray-900 text-gray-200" : "bg-white text-gray-700 border border-gray-200"}`}>
                  <CreditCard className="w-4 h-4" />
                  <span>{customer?.loanNo || "N/A"}</span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className={`shrink-0 p-3 rounded-2xl transition-colors ${
                isDark ? "bg-gray-900 hover:bg-gray-800 text-gray-200" : "bg-white hover:bg-gray-100 text-gray-700 border border-gray-200"
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="max-h-[calc(92vh-116px)] overflow-y-auto p-3 sm:p-6 space-y-4 sm:space-y-5">
          <SummaryCard
            title="Charges Levied"
            icon={ReceiptText}
            isDark={isDark}
            theme={{
              header: isDark ? "bg-lime-900/40 text-lime-100 border-lime-800/40" : "bg-lime-200/70 text-lime-950 border-lime-300",
              badge: isDark ? "bg-lime-500/15 text-lime-300" : "bg-lime-100 text-lime-700",
            }}
          >
            <DataGrid
              isDark={isDark}
              accentClass={isDark ? "text-amber-300" : "text-amber-700"}
              gridClassName="grid-cols-2 sm:grid-cols-4"
              items={[
                { label: "Principal Amount", value: summary.charges.principal_amount },
                { label: "Normal Int Charged", value: summary.charges.normal_interest_charged },
                { label: "Penal Int Charged", value: summary.charges.penal_interest_charged },
                { label: "Penalty Charged", value: summary.charges.penality_charged },
              ]}
            />
          </SummaryCard>

          <SummaryCard
            title="Collection Adjusted With"
            icon={Wallet}
            isDark={isDark}
            theme={{
              header: isDark ? "bg-lime-900/40 text-lime-100 border-lime-800/40" : "bg-lime-200/70 text-lime-950 border-lime-300",
              badge: isDark ? "bg-cyan-500/15 text-cyan-300" : "bg-cyan-100 text-cyan-700",
            }}
          >
            <DataGrid
              isDark={isDark}
              accentClass={isDark ? "text-fuchsia-300" : "text-fuchsia-700"}
              gridClassName="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
              items={[
                { label: "Collection Received", value: summary.adjustments.collection_received },
                { label: "Principle", value: summary.adjustments.principle_adjusted },
                { label: "Normal Int", value: summary.adjustments.normal_interest_adjusted },
                { label: "Penal Int", value: summary.adjustments.penal_interest_adjusted },
                { label: "Penalty", value: summary.adjustments.penalty_adjusted },
              ]}
            />
          </SummaryCard>

          <SummaryCard
            title="O/S Balance After Collection Adjustment"
            icon={Scale}
            isDark={isDark}
            theme={{
              header: isDark ? "bg-lime-900/40 text-lime-100 border-lime-800/40" : "bg-lime-200/70 text-lime-950 border-lime-300",
              badge: isDark ? "bg-blue-500/15 text-blue-300" : "bg-blue-100 text-blue-700",
            }}
          >
            <DataGrid
              isDark={isDark}
              accentClass={isDark ? "text-sky-300" : "text-sky-700"}
              compact={true}
              gridClassName="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
              items={[
                { label: "Principle", value: summary.balance.principle_after_adjusted },
                { label: "Normal Int", value: summary.balance.normal_interest_after_adjusted },
                { label: "Penal Int", value: summary.balance.penal_interest_after_adjusted },
                { label: "Penalty", value: summary.balance.penalty_after_adjusted },
                { label: "Total O/S", value: summary.balance.total_outstanding_amount },
              ]}
            />
          </SummaryCard>
        </div>
      </div>
    </div>
  );
};

export default SoaSummaryModal;
