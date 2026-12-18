import React from "react";

const UPICollectionRow = ({ item, index, isDark }) => {
  const getStatusColor = (status) => {
    if (status?.toUpperCase() === "SUCCESS") {
      return isDark ? "text-green-400 bg-green-900/30" : "text-green-700 bg-green-100";
    } else if (status?.toUpperCase() === "FAILED" || status?.toUpperCase() === "FAILURE") {
      return isDark ? "text-red-400 bg-red-900/30" : "text-red-700 bg-red-100";
    } else if (status?.toUpperCase() === "PENDING") {
      return isDark ? "text-yellow-400 bg-yellow-900/30" : "text-yellow-700 bg-yellow-100";
    }
    return isDark ? "text-gray-400 bg-gray-800" : "text-gray-600 bg-gray-100";
  };

  return (
    <tr
      className={`border-b transition-colors ${
        index % 2 === 0
          ? isDark
            ? "bg-gray-800/50 border-gray-700"
            : "bg-white border-gray-200"
          : isDark
          ? "bg-gray-800/80 border-gray-700"
          : "bg-emerald-50/30 border-gray-200"
      } hover:${isDark ? "bg-gray-700" : "bg-emerald-50"}`}
    >
      <td className={`px-2 py-3 text-center text-sm border-r ${isDark ? "text-gray-300 border-gray-700" : "text-gray-600 border-gray-200"}`}>
        {item.sn || index + 1}
      </td>
      <td className={`px-2 py-3 text-sm border-r ${isDark ? "text-gray-300 border-gray-700" : "text-gray-600 border-gray-200"}`}>
        {item.paymentDate || "N/A"}
      </td>
      <td className={`px-2 py-3 text-sm font-medium border-r ${isDark ? "text-gray-300 border-gray-700" : "text-gray-600 border-gray-200"}`}>
        {item.crnNo || "N/A"}
      </td>
      <td className={`px-2 py-3 text-sm font-medium border-r ${isDark ? "text-gray-300 border-gray-700" : "text-gray-600 border-gray-200"}`}>
        {item.loanNo || "N/A"}
      </td>
      <td className={`px-2 py-3 text-sm font-semibold border-r ${isDark ? "text-emerald-300 border-gray-700" : "text-emerald-700 border-gray-200"}`}>
        {item.customerName || "N/A"}
      </td>
      <td className={`px-2 py-3 text-sm font-mono border-r ${isDark ? "text-gray-300 border-gray-700" : "text-gray-600 border-gray-200"}`}>
        {item.bankRRN || "N/A"}
      </td>
      <td className={`px-2 py-3 text-sm border-r ${isDark ? "text-gray-300 border-gray-700" : "text-gray-600 border-gray-200"}`}>
        {item.payerName || "N/A"}
      </td>
      <td className={`px-2 py-3 text-sm border-r ${isDark ? "text-gray-300 border-gray-700" : "text-gray-600 border-gray-200"}`}>
        {item.payerMobile || "N/A"}
      </td>
      <td className={`px-2 py-3 text-sm font-mono border-r ${isDark ? "text-blue-300 border-gray-700" : "text-blue-600 border-gray-200"}`}>
        {item.payerVA || "N/A"}
      </td>
      <td className={`px-2 py-3 text-sm font-bold border-r ${isDark ? "text-emerald-400 border-gray-700" : "text-emerald-600 border-gray-200"}`}>
        ₹{parseFloat(item.payerAmount || 0).toFixed(2)}
      </td>
      <td className={`px-2 py-3 text-sm border-r ${isDark ? "border-gray-700" : "border-gray-200"}`}>
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(item.txnStatus)}`}>
          {item.txnStatus || "N/A"}
        </span>
      </td>
      <td className={`px-2 py-3 text-sm border-r ${isDark ? "text-gray-300 border-gray-700" : "text-gray-600 border-gray-200"}`}>
        {item.txnCompletionDate || "N/A"}
      </td>
      <td className={`px-2 py-3 text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}>
        {item.createdAt || "N/A"}
      </td>
    </tr>
  );
};

export default UPICollectionRow;