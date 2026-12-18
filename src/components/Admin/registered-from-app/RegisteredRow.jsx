import React from "react";
import { Calendar, Mail } from "lucide-react";

const RegisteredAppRow = ({ item, index, isDark }) => {
  return (
    <tr
      className={`border-b transition-all duration-200 hover:shadow-lg ${
        isDark
          ? "border-emerald-700 hover:bg-gray-700/50"
          : "border-emerald-300 hover:bg-emerald-50/50"
      } ${
        index % 2 === 0
          ? isDark 
            ? "bg-gray-700/50" 
            : "bg-gray-100"
          : ""
      }`} 
    >
      {/* SN */}
      <td className={`px-4 py-3 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
          isDark
            ? "bg-emerald-900/50 text-emerald-300 border border-emerald-700"
            : "bg-emerald-100 text-emerald-800 border border-emerald-200"
        }`}>
          {item.sn}
        </div>
      </td>

      {/* Name */}
      <td className={`px-4 py-3 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <div className="flex items-center space-x-2">
          <span className={`text-sm font-medium ${
            isDark ? "text-gray-200" : "text-gray-800"
          }`}>
            {item.name}
          </span>
        </div>
      </td>

      {/* Email */}
      <td className={`px-4 py-3 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <div className="flex items-center space-x-2">
          <Mail className={`w-4 h-4 ${
            isDark ? "text-blue-400" : "text-blue-600"
          }`} />
          <span className={`text-sm font-medium ${
            isDark ? "text-blue-400" : "text-blue-600"
          } hover:underline cursor-pointer`}>
            {item.email}
          </span>
        </div>
      </td>

      {/* Phone */}
      <td className={`px-4 py-3 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <span className={`text-sm font-medium ${
          isDark ? "text-white" : "text-black"
        }`}>
          {item.phone}
        </span>
      </td>

      {/* City */}
      <td className={`px-4 py-3 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <span className={`text-sm font-medium ${isDark ? "text-white" : "text-black"}`}>
          {item.city}
        </span>
      </td>

      {/* State */}
      <td className={`px-4 py-3 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <span className={`text-sm font-medium ${isDark ? "text-white" : "text-black"}`}>
          {item.state}
        </span>
      </td>

      {/* Enquiry Type */}
      <td className={`px-4 py-3 border-r ${isDark ? "border-gray-600/80" : "border-gray-300/90"}`}>
        <span className={`text-sm font-medium ${
          isDark ? "text-emerald-400" : "text-emerald-700"
        }`}>
          {item.enquiryType}
        </span>
      </td>

      {/* Application Date */}
      <td className="px-4 py-3">
        <div className="flex items-center space-x-2">
          <Calendar className={`w-4 h-4 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
          <span className={`text-sm font-medium ${
            isDark ? "text-gray-400" : "text-gray-600"
          }`}>
            {item.downloadDate}
          </span>
        </div>
      </td>
    </tr>
  );
};

export default RegisteredAppRow;