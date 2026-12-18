import React, { useMemo } from "react";
import { AlertTriangle, IndianRupee, Users } from "lucide-react";

const BUCKETS = [
  { key: "dpd_1_7",     label: "1-7 DPD",   color: "#22c55e" },
  { key: "dpd_8_30",    label: "8-30 DPD",  color: "#eab308" },
  { key: "dpd_31_60",   label: "31-60 DPD", color: "#f97316" },
  { key: "dpd_61_90",   label: "61-90 DPD", color: "#ef4444" },
  { key: "dpd_90_plus", label: "90+ DPD",   color: "#991b1b" },
];

const OverdueDPDSection = ({ data = [], isDark }) => {

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const formatCompactCurrency = (amount) => {
    const value = Number(amount || 0);
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)}Cr`;
    if (value >= 100000)   return `₹${(value / 100000).toFixed(1)}L`;
    if (value >= 1000)     return `₹${(value / 1000).toFixed(1)}K`;
    return `₹${value.toLocaleString("en-IN")}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Latest snapshot";
    return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit", month: "short", year: "numeric",
    });
  };

  const formatShortDate = (dateString) => {
    if (!dateString) return "";
    return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit", month: "short",
    });
  };

  const sortedData = useMemo(() => {
    return [...(data || [])]
      .filter((item) => item?.date)
      .sort((a, b) =>
        new Date(`${a.date}T00:00:00`) - new Date(`${b.date}T00:00:00`)
      );
  }, [data]);

  const latest      = sortedData[sortedData.length - 1];
  const recentTrend = sortedData.slice(-7);

  const buckets = useMemo(() => {
    return BUCKETS.map((bucket) => {
      const value = latest?.[bucket.key] || {};
      return {
        ...bucket,
        customers: Number(value.no_of_customer || 0),
        amount:    Number(value.overdue_amount  || 0),
      };
    });
  }, [latest]);

  const trendRows = useMemo(() => {
    return recentTrend.map((item) => {
      const rowBuckets = BUCKETS.map((bucket) => {
        const value = item?.[bucket.key] || {};
        return {
          ...bucket,
          customers: Number(value.no_of_customer || 0),
          amount:    Number(value.overdue_amount  || 0),
        };
      });
      return {
        date:      item.date,
        buckets:   rowBuckets,
        customers: rowBuckets.reduce((s, b) => s + b.customers, 0),
        amount:    rowBuckets.reduce((s, b) => s + b.amount,    0),
      };
    });
  }, [recentTrend]);

  if (!latest) return null;

  const totalCustomers = buckets.reduce((s, b) => s + b.customers, 0);
  const totalAmount    = buckets.reduce((s, b) => s + b.amount,    0);
  const maxAmount      = Math.max(...buckets.map((b) => b.amount), 1);

  // ── Chart constants ──────────────────────────────────────────────────────
  const MIN_BAR_HEIGHT = 6;   // always visible even for tiny values
  const numDates       = trendRows.length;
  const numBuckets     = BUCKETS.length;
  const chartHeight    = 280;
  const plot           = { top: 30, right: 16, bottom: 36, left: 56 };
  const plotHeight     = chartHeight - plot.top - plot.bottom;

  const allAmounts = trendRows.flatMap((r) => r.buckets.map((b) => b.amount));
  const maxVal     = Math.max(...allAmounts, 1);
  const axisMax    = Math.max(Math.ceil(maxVal / 100) * 100, 100);
  const yTicks     = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(axisMax * r));

  // ── Full-width responsive layout via viewBox ─────────────────────────────
  // We use a fixed internal coordinate space and let SVG scale to container.
  const VBOX_W        = 800;  // internal coordinate width
  const VBOX_H        = chartHeight;
  const vPlot         = { top: plot.top, right: plot.right, bottom: plot.bottom, left: plot.left };
  const vPlotW        = VBOX_W - vPlot.left - vPlot.right;
  const vPlotH        = VBOX_H - vPlot.top  - vPlot.bottom;

  // Split plot width evenly across date groups
  const groupW        = vPlotW / numDates;
  const barGroupPad   = groupW * 0.15;           // padding on each side of group
  const availW        = groupW - barGroupPad * 2;
  const barW          = Math.max((availW / numBuckets) - 2, 8);
  const barGap        = (availW - barW * numBuckets) / Math.max(numBuckets - 1, 1);

  const getGroupStartX = (gi) => vPlot.left + gi * groupW + barGroupPad;
  const getBarX        = (gi, bi) => getGroupStartX(gi) + bi * (barW + barGap);
  const getGroupCenterX= (gi) => vPlot.left + gi * groupW + groupW / 2;

  const getBarHeight   = (amount) =>
    amount > 0
      ? Math.max(((amount) / axisMax) * vPlotH, MIN_BAR_HEIGHT)
      : 0;

  const getBarY        = (amount) =>
    vPlot.top + vPlotH - getBarHeight(amount);

  const getY           = (value) =>
    vPlot.top + vPlotH - ((value || 0) / axisMax) * vPlotH;

  return (
    <div
      className={`mb-8 rounded-2xl p-6 shadow-xl ${
        isDark
          ? "bg-gray-800 border border-gray-700"
          : "bg-white border border-gray-200"
      }`}
    >
      {/* ── Header ── */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h3 className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
              Overdue DPD
            </h3>
          </div>
          <p className={`text-xs mt-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
            {formatDate(latest.date)} — overdue split by days past due
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:min-w-[360px]">
          <div className={`rounded-xl p-3 ${isDark ? "bg-gray-900/60 border border-gray-700" : "bg-gray-50 border border-gray-200"}`}>
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-blue-500" />
              <p className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>Customers</p>
            </div>
            <p className={`text-xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
              {totalCustomers.toLocaleString("en-IN")}
            </p>
          </div>
          <div className={`rounded-xl p-3 ${isDark ? "bg-gray-900/60 border border-gray-700" : "bg-gray-50 border border-gray-200"}`}>
            <div className="flex items-center gap-2 mb-1">
              <IndianRupee className="w-4 h-4 text-emerald-500" />
              <p className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>Overdue</p>
            </div>
            <p className={`text-xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
              {formatCurrency(totalAmount)}
            </p>
          </div>
        </div>
      </div>

      {/* ── Grouped Bar Chart ── */}
      <div className={`mb-6 rounded-xl p-4 ${isDark ? "bg-gray-900/40 border border-gray-700" : "bg-gray-50 border border-gray-200"}`}>

        {/* Chart header + legend */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h4 className={`text-sm font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
              Last {trendRows.length} Days DPD Trend
            </h4>
            <p className={`text-xs mt-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
              Overdue amount by bucket per day
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {BUCKETS.map((bucket) => (
              <span
                key={bucket.key}
                className={`flex items-center gap-1.5 text-xs ${isDark ? "text-gray-300" : "text-gray-600"}`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-sm inline-block"
                  style={{ backgroundColor: bucket.color }}
                />
                {bucket.label}
              </span>
            ))}
          </div>
        </div>

        {/* SVG — viewBox makes it fill 100% width automatically */}
        <svg
          viewBox={`0 0 ${VBOX_W} ${VBOX_H}`}
          width="100%"
          preserveAspectRatio="none"
          style={{ display: "block", height: `${chartHeight}px` }}
        >
          {/* Y-axis grid + labels */}
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={vPlot.left} y1={y}
                  x2={VBOX_W - vPlot.right} y2={y}
                  stroke={isDark ? "#334155" : "#e5e7eb"}
                  strokeWidth="1"
                />
                <text
                  x={4} y={y + 4}
                  fill={isDark ? "#cbd5e1" : "#475569"}
                  fontSize="11"
                >
                  {formatCompactCurrency(tick)}
                </text>
              </g>
            );
          })}

          {/* Vertical group separators (subtle) */}
          {trendRows.map((_, gi) =>
            gi > 0 ? (
              <line
                key={`sep-${gi}`}
                x1={getGroupStartX(gi) - barGroupPad / 2}
                y1={vPlot.top}
                x2={getGroupStartX(gi) - barGroupPad / 2}
                y2={vPlot.top + vPlotH}
                stroke={isDark ? "#1e293b" : "#f1f5f9"}
                strokeWidth="1"
              />
            ) : null
          )}

          {/* Bars + labels per date group */}
          {trendRows.map((row, gi) => {
            const cx            = getGroupCenterX(gi);
            const totalRowAmt   = row.buckets.reduce((s, b) => s + b.amount, 0);
            const tallestAmount = Math.max(...row.buckets.map((b) => b.amount), 0);
            const totalLabelY   = Math.max(getBarY(tallestAmount) - 6, vPlot.top + 10);

            return (
              <g key={row.date}>
                {/* Bars */}
                {row.buckets.map((bucket, bi) => {
                  const bx = getBarX(gi, bi);
                  const bh = getBarHeight(bucket.amount);
                  const by = getBarY(bucket.amount);

                  return (
                    <rect
                      key={bucket.key}
                      x={bx}
                      y={by}
                      width={barW}
                      height={bh}
                      fill={bucket.color}
                      rx="2"
                      opacity="0.9"
                    >
                      <title>
                        {`${bucket.label}\nAmount: ${formatCompactCurrency(bucket.amount)}\nCustomers: ${bucket.customers.toLocaleString("en-IN")}\nDate: ${formatShortDate(row.date)}`}
                      </title>
                    </rect>
                  );
                })}

                {/* Total label above tallest bar */}
                <text
                  x={cx}
                  y={totalLabelY}
                  textAnchor="middle"
                  fill={isDark ? "#f8fafc" : "#111827"}
                  fontSize="10"
                  fontWeight="700"
                >
                  {formatCompactCurrency(totalRowAmt)}
                </text>

                {/* X-axis date label */}
                <text
                  x={cx}
                  y={VBOX_H - 8}
                  textAnchor="middle"
                  fill={isDark ? "#cbd5e1" : "#475569"}
                  fontSize="11"
                >
                  {formatShortDate(row.date)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* ── Bucket Cards ── */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {buckets.map((bucket) => {
          const width = Math.max(
            (bucket.amount / maxAmount) * 100,
            bucket.amount > 0 ? 4 : 0
          );
          return (
            <div
              key={bucket.key}
              className={`rounded-xl p-4 border ${
                isDark ? "bg-gray-900/40 border-gray-700" : "bg-gray-50 border-gray-200"
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <p className={`text-sm font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                    {bucket.label}
                  </p>
                  <p className={`text-xs mt-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                    {bucket.customers.toLocaleString("en-IN")} customers
                  </p>
                </div>
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0 mt-1"
                  style={{ backgroundColor: bucket.color }}
                />
              </div>
              <p className={`text-lg font-bold break-words ${isDark ? "text-white" : "text-gray-900"}`}>
                {formatCurrency(bucket.amount)}
              </p>
              <div className={`mt-3 h-2 rounded-full overflow-hidden ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${width}%`, backgroundColor: bucket.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OverdueDPDSection;