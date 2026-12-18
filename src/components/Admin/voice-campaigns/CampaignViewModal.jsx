// components/voice-campaigns/CampaignViewModal.jsx
"use client";
import React from "react";
import { X, Calendar, Clock, Globe, MapPin, Users, FileText, Tag, Languages } from "lucide-react";

const CampaignViewModal = ({ isOpen, onClose, campaign, isDark }) => {
  if (!isOpen || !campaign) return null;

  const getStatusBadge = (isActive) => {
    if (isActive) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Active
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-gray-200 text-gray-600">
        Inactive
      </span>
    );
  };

  const getCampaignTypeBadge = (type) => {
    const colors = {
      emi: "bg-blue-100 text-blue-700",
      edi: "bg-purple-100 text-purple-700",
      lead: "bg-orange-100 text-orange-700",
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
        colors[type?.toLowerCase()] || "bg-gray-200 text-gray-600"
      }`}>
        {type?.toUpperCase() || 'N/A'}
      </span>
    );
  };

  const InfoItem = ({ icon: Icon, label, value, className = "" }) => (
    <div className={`flex items-start gap-3 p-3 rounded-lg ${className} ${
      isDark ? "bg-gray-700/50" : "bg-gray-50"
    }`}>
      <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
        isDark ? "text-emerald-400" : "text-emerald-600"
      }`} />
      <div>
        <p className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          {label}
        </p>
        <p className={`text-sm font-medium ${isDark ? "text-white" : "text-gray-900"}`}>
          {value || 'N/A'}
        </p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className={`relative w-full max-w-2xl rounded-2xl shadow-2xl ${
        isDark ? "bg-gray-800 border border-emerald-600/30" : "bg-white border border-emerald-200"
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b ${
          isDark ? "border-gray-700" : "border-emerald-200"
        }`}>
          <div className="flex items-center gap-3">
            <h2 className={`text-xl font-bold ${
              isDark ? "text-white" : "text-gray-800"
            }`}>
              Campaign Details
            </h2>
            {getStatusBadge(campaign.isActive)}
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${
              isDark ? "hover:bg-gray-700 text-gray-400 hover:text-white" : "hover:bg-emerald-100 text-gray-500 hover:text-emerald-600"
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          <div className="space-y-4">
            {/* Campaign Name & Type */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className={`text-lg font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                  {campaign.name}
                </h3>
                <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                  {campaign.description || 'No description'}
                </p>
              </div>
              <div className="flex-shrink-0">
                {getCampaignTypeBadge(campaign.campaignType)}
              </div>
            </div>

            {/* Grid Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <InfoItem
                icon={Tag}
                label="Campaign ID"
                value={campaign.camId || campaign.id}
              />
              <InfoItem
                icon={MapPin}
                label="Region"
                value={campaign.region ? campaign.region.charAt(0).toUpperCase() + campaign.region.slice(1) : 'N/A'}
              />
              <InfoItem
                icon={Calendar}
                label="Start Date"
                value={campaign.formattedStartDate}
              />
              <InfoItem
                icon={Clock}
                label="Start Time"
                value={campaign.formattedStartTime}
              />
              <InfoItem
                icon={Calendar}
                label="End Date"
                value={campaign.formattedEndDate}
              />
              <InfoItem
                icon={Clock}
                label="End Time"
                value={campaign.formattedEndTime}
              />
              <InfoItem
                icon={Users}
                label="Created By"
                value={campaign.createdBy}
                className="col-span-1"
              />
              <InfoItem
                icon={Calendar}
                label="Created At"
                value={campaign.formattedCreatedAt}
                className="col-span-1"
              />
            </div>

            {/* Languages */}
            <div className={`p-3 rounded-lg ${
              isDark ? "bg-gray-700/50" : "bg-gray-50"
            }`}>
              <div className="flex items-start gap-3">
                <Languages className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                  isDark ? "text-emerald-400" : "text-emerald-600"
                }`} />
                <div className="flex-1">
                  <p className={`text-xs font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    Languages
                  </p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {campaign.languages?.length > 0 ? (
                      campaign.languages.map((lang, idx) => (
                        <span
                          key={idx}
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            isDark
                              ? "bg-gray-600 text-gray-200"
                              : "bg-gray-200 text-gray-700"
                          }`}
                        >
                          {lang.charAt(0).toUpperCase() + lang.slice(1)}
                        </span>
                      ))
                    ) : (
                      <span className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                        No languages selected
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={`flex justify-end p-6 border-t ${
          isDark ? "border-gray-700" : "border-emerald-200"
        }`}>
          <button
            onClick={onClose}
            className={`px-6 py-2.5 rounded-lg font-medium transition-all ${
              isDark
                ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                : "bg-gray-200 hover:bg-gray-300 text-gray-700"
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CampaignViewModal;