// components/voice-campaigns/VoiceCampaignRow.jsx
"use client";
import React from "react";
import { Calendar, Clock, Globe, MapPin, Users, Edit, Trash2, Eye } from "lucide-react";

const VoiceCampaignRow = ({
  campaign,
  index,
  isDark,
  onView,
  onEdit,
  onDelete,
}) => {
  // Common cell styles
  const cellBase = "px-2 py-4 text-center border-r";
  const cellBorder = isDark ? "border-gray-600/80" : "border-gray-400/60";
  const cellStyle = `${cellBase} ${cellBorder}`;
  
  // Text styles
  const textPrimary = isDark ? "text-gray-100" : "text-black";
  const textSecondary = isDark ? "text-gray-200" : "text-gray-800";
  const textAccent = isDark ? "text-emerald-400" : "text-emerald-700";

  const getStatusBadge = (isActive) => {
    if (isActive) {
      return (
        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
          isDark ? "bg-green-900/50 text-green-300" : "bg-green-100 text-green-700"
        }`}>
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Active
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
        isDark ? "bg-gray-700/50 text-gray-300" : "bg-gray-200 text-gray-600"
      }`}>
        Inactive
      </span>
    );
  };

  const getCampaignTypeBadge = (type) => {
    const colors = {
      emi: isDark ? "bg-blue-900/50 text-blue-300" : "bg-blue-100 text-blue-700",
      edi: isDark ? "bg-purple-900/50 text-purple-300" : "bg-purple-100 text-purple-700",
      lead: isDark ? "bg-orange-900/50 text-orange-300" : "bg-orange-100 text-orange-700",
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
        colors[type?.toLowerCase()] || (isDark ? "bg-gray-700/50 text-gray-300" : "bg-gray-200 text-gray-600")
      }`}>
        {type?.toUpperCase() || 'N/A'}
      </span>
    );
  };

  return (
    <tr
      className={`border-b transition-all duration-200 hover:shadow-lg ${
        isDark
          ? "border-emerald-700 hover:bg-gray-700/50"
          : "border-emerald-300 hover:bg-neutral-300/70"
      } ${
        index % 2 === 0
          ? (isDark ? "bg-gray-700/30" : "bg-neutral-200")
          : (isDark ? "bg-gray-800/30" : "bg-neutral-200/60")
      }`}
    >
      {/* SR No */}
      <td className={cellStyle}>
        <span className={`font-medium ${textPrimary}`}>
          {index + 1}
        </span>
      </td>

      {/* Campaign Name */}
      <td className={cellStyle}>
        <span className={`font-medium text-sm ${textPrimary}`}>
          {campaign.name}
        </span>
      </td>

      {/* Campaign Type */}
      <td className={cellStyle}>
        {getCampaignTypeBadge(campaign.campaignType)}
      </td>

      {/* Description */}
      <td className={cellStyle}>
        <span className={`text-sm ${textSecondary} line-clamp-2 max-w-xs`}>
          {campaign.description}
        </span>
      </td>

      {/* Region */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-2">
          <MapPin className={`w-3 h-3 ${textAccent}`} />
          <span className={`text-sm ${textSecondary}`}>
            {campaign.region ? campaign.region.charAt(0).toUpperCase() + campaign.region.slice(1) : 'N/A'}
          </span>
        </div>
      </td>

      {/* Languages */}
      <td className={cellStyle}>
        <div className="flex flex-wrap items-center justify-center gap-1">
          <Globe className={`w-3 h-3 ${textAccent}`} />
          {campaign.languages?.length > 0 ? (
            campaign.languages.map((lang, idx) => (
              <span key={idx} className={`text-xs px-2 py-0.5 rounded-full ${
                isDark ? "bg-gray-700/50 text-gray-200" : "bg-gray-100 text-gray-600"
              }`}>
                {lang.charAt(0).toUpperCase() + lang.slice(1)}
              </span>
            ))
          ) : (
            <span className={`text-sm ${textSecondary}`}>N/A</span>
          )}
        </div>
      </td>

      {/* Start Date/Time */}
      <td className={cellStyle}>
        <div className="flex flex-col items-center gap-0.5">
          <div className="flex items-center space-x-2">
            <Calendar className={`w-3 h-3 ${textAccent}`} />
            <span className={`text-sm font-medium ${textSecondary}`}>
              {campaign.formattedStartDate}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Clock className={`w-3 h-3 ${textAccent}`} />
            <span className={`text-xs ${textSecondary}`}>
              {campaign.formattedStartTime}
            </span>
          </div>
        </div>
      </td>

      {/* End Date/Time */}
      <td className={cellStyle}>
        <div className="flex flex-col items-center gap-0.5">
          <div className="flex items-center space-x-2">
            <Calendar className={`w-3 h-3 ${textAccent}`} />
            <span className={`text-sm font-medium ${textSecondary}`}>
              {campaign.formattedEndDate}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Clock className={`w-3 h-3 ${textAccent}`} />
            <span className={`text-xs ${textSecondary}`}>
              {campaign.formattedEndTime}
            </span>
          </div>
        </div>
      </td>

      {/* Status */}
      <td className={cellStyle}>
        {getStatusBadge(campaign.isActive)}
      </td>

      {/* Created By */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center space-x-2">
          <Users className={`w-3 h-3 ${textAccent}`} />
          <span className={`text-sm ${textSecondary}`}>
            {campaign.createdBy}
          </span>
        </div>
      </td>

      {/* Actions */}
      <td className={cellStyle}>
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => onView(campaign)}
            className={`p-2 rounded-lg transition-all duration-200 hover:scale-110 ${
              isDark
                ? "bg-blue-900/50 hover:bg-blue-800 text-blue-300"
                : "bg-blue-100 hover:bg-blue-200 text-blue-700"
            }`}
            title="View Campaign"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => onEdit(campaign)}
            className={`p-2 rounded-lg transition-all duration-200 hover:scale-110 ${
              isDark
                ? "bg-amber-900/50 hover:bg-amber-800 text-amber-300"
                : "bg-amber-100 hover:bg-amber-200 text-amber-700"
            }`}
            title="Edit Campaign"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(campaign)}
            className={`p-2 rounded-lg transition-all duration-200 hover:scale-110 ${
              isDark
                ? "bg-red-900/50 hover:bg-red-800 text-red-300"
                : "bg-red-100 hover:bg-red-200 text-red-700"
            }`}
            title="Delete Campaign"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default VoiceCampaignRow;