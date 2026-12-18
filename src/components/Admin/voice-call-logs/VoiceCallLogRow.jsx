// components/voice-call-logs/VoiceCallLogRow.jsx
"use client";
import React from "react";
import toast from "react-hot-toast";
import {
  Phone,
  Calendar,
  Clock,
  Tag,
  PhoneIncoming,
  PhoneOutgoing,
  Eye,
  Play,
} from "lucide-react";

const STATUS_CONFIG = {
  Contacted: { icon: "✅", light: "bg-green-100 text-green-700", dark: "bg-green-900/50 text-green-300" },
  "Not Contacted": { icon: "⏳", light: "bg-yellow-100 text-yellow-700", dark: "bg-yellow-900/50 text-yellow-300" },
  Failed: { icon: "❌", light: "bg-red-100 text-red-700", dark: "bg-red-900/50 text-red-300" },
  "In Progress": { icon: "🔄", light: "bg-blue-100 text-blue-700", dark: "bg-blue-900/50 text-blue-300" },
  Completed: { icon: "📞", light: "bg-purple-100 text-purple-700", dark: "bg-purple-900/50 text-purple-300" },
};

const StatusBadge = ({ status, isDark }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG["Not Contacted"];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
        isDark ? config.dark : config.light
      }`}
    >
      <span aria-hidden="true">{config.icon}</span>
      {status || "N/A"}
    </span>
  );
};

const formatDuration = (seconds) => {
  const total = Number(seconds) || 0;
  if (total <= 0) return "0s";
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
};

const VoiceCallLogRow = ({ call, index, isDark, onView }) => {
  const cellBase = "px-3 py-3.5 text-center border-r align-middle";
  const cellBorder = isDark ? "border-gray-700/70" : "border-gray-200";
  const cellStyle = `${cellBase} ${cellBorder}`;

  const textPrimary = isDark ? "text-gray-100" : "text-gray-900";
  const textSecondary = isDark ? "text-gray-300" : "text-gray-700";
  const textMuted = isDark ? "text-gray-500" : "text-gray-400";
  const textAccent = isDark ? "text-emerald-400" : "text-emerald-600";

  const handlePlayClick = (e) => {
    e.stopPropagation();
    if (!call?.recordingId) {
      toast.error("No recording available for this call");
      return;
    }
    onView(call);
  };

  return (
    <tr
      className={`border-b transition-colors duration-150 ${
        isDark ? "border-gray-700 hover:bg-gray-700/40" : "border-gray-200 hover:bg-emerald-50/60"
      } ${
        index % 2 === 0
          ? isDark
            ? "bg-gray-800/40"
            : "bg-white"
          : isDark
          ? "bg-gray-800/10"
          : "bg-gray-50/60"
      }`}
    >
      <td className={cellStyle}>
        <span className={`font-medium text-sm ${textMuted}`}>{index + 1}</span>
      </td>

      <td className={cellStyle}>
        <div className="flex flex-col items-center gap-0.5">
          <span className={`font-medium text-sm ${textPrimary}`}>{call?.name || "N/A"}</span>
          <span className={`text-xs ${textMuted}`}>{call?.loanId || "N/A"}</span>
        </div>
      </td>

      <td className={cellStyle}>
        <div className="flex items-center justify-center gap-1.5">
          <Phone className={`w-3.5 h-3.5 ${textAccent}`} />
          <span className={`text-sm font-medium ${textSecondary}`}>{call?.phone || "N/A"}</span>
        </div>
      </td>

      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>{call?.campaignName || "N/A"}</span>
      </td>

      <td className={cellStyle}>
        <div className="flex items-center justify-center gap-1.5">
          {call?.direction === "outbound" ? (
            <PhoneOutgoing className="w-4 h-4 text-blue-500" />
          ) : (
            <PhoneIncoming className="w-4 h-4 text-green-500" />
          )}
          <span className={`text-sm capitalize ${textSecondary}`}>{call?.direction || "N/A"}</span>
        </div>
      </td>

      <td className={cellStyle}>
        <StatusBadge status={call?.status} isDark={isDark} />
      </td>

      <td className={cellStyle}>
        <div className="flex items-center justify-center gap-1.5">
          <Clock className={`w-3.5 h-3.5 ${textAccent}`} />
          <span className={`text-sm font-medium ${textSecondary}`}>{formatDuration(call?.duration)}</span>
        </div>
      </td>

      <td className={cellStyle}>
        <div className="flex items-center justify-center gap-1.5">
          <Calendar className={`w-3.5 h-3.5 ${textAccent}`} />
          <span className={`text-sm ${textSecondary}`}>{call?.formattedStartTime || "N/A"}</span>
        </div>
      </td>

      <td className={cellStyle}>
        <div className="flex items-center justify-center gap-1.5">
          <Tag className={`w-3.5 h-3.5 ${textAccent}`} />
          <span className={`text-sm ${textSecondary}`}>{call?.language || "N/A"}</span>
        </div>
      </td>

      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary}`}>{call?.disposition || "N/A"}</span>
      </td>

      <td className={cellStyle}>
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={handlePlayClick}
            disabled={!call?.recordingId}
            className={`p-2 rounded-lg transition-transform duration-150 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 ${
              isDark
                ? "bg-emerald-900/40 hover:bg-emerald-800 text-emerald-300"
                : "bg-emerald-100 hover:bg-emerald-200 text-emerald-700"
            }`}
            title={call?.recordingId ? "Play recording" : "No recording available"}
            aria-label={call?.recordingId ? "Play recording" : "No recording available"}
          >
            <Play className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onView(call)}
            className={`p-2 rounded-lg transition-transform duration-150 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
              isDark
                ? "bg-blue-900/40 hover:bg-blue-800 text-blue-300"
                : "bg-blue-100 hover:bg-blue-200 text-blue-700"
            }`}
            title="View call details"
            aria-label="View call details"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default VoiceCallLogRow;