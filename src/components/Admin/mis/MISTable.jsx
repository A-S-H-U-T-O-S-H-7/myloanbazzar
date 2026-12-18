// components/mis/MISTable.jsx
"use client";
import React, { useMemo } from "react";
import { FileText, Database } from "lucide-react";
import MISTableRow from "./MISTableRow";
import { formatCurrency } from "@/lib/services/MISService";

const MISTable = ({ 
  data, 
  isDark, 
  loading 
}) => {
  const headerStyle = `px-3 py-3 text-center text-sm font-bold border-r ${
    isDark ? "text-gray-100 border-gray-600/40" : "text-gray-700 border-gray-300/40"
  }`;

  const footerStyle = `px-3 py-3 text-center text-sm font-bold border-r ${
    isDark ? "text-emerald-400 bg-gray-800/80 border-gray-600/40" : "text-emerald-700 bg-gray-100/80 border-gray-300/40"
  }`;

  const tableHeaders = [
    { label: "SR No", width: "70px", summable: false },
    { label: "Loan No", width: "130px", summable: false },
    { label: "Customer Details", width: "230px", summable: false },
    { label: "Sanction Amount", width: "100px", summable: true },
    { label: "Process Fee", width: "100px", summable: true },
    { label: "Process %", width: "60px", summable: false },
    { label: "GST", width: "80px", summable: true },
    { label: "Disbursement Amount", width: "100px", summable: true },
    { label: "ROI / Tenure", width: "100px", summable: false },
    { label: "Due Date", width: "110px", summable: false },
    { label: "Ledger Balance", width: "100px", summable: true },
    { label: "Collection", width: "100px", summable: true },
    { label: "Last Collection Date", width: "120px", summable: false },
    // { label: "Overdue", width: "120px", summable: false },
    { label: "Principal Amount", width: "100px", summable: true },
    { label: "Normal Interest", width: "100px", summable: true },
    { label: "Penalty", width: "100px", summable: true },
    { label: "Penalty Interest", width: "100px", summable: true },
    { label: "Total Overdue Amount", width: "100px", summable: true },
    { label: "Loan Status", width: "100px", summable: false }
  ];

  // Calculate sums for each column
  const columnSums = useMemo(() => {
    const sums = {
      sanctionAmount: 0,
      processFee: 0,
      gst: 0,
      disbursementAmount: 0,
      totalAmount: 0,
      ledgerBalance: 0,
      collection: 0,
      principalAmount: 0,
      normalInterest: 0,
      penalty: 0,
      penaltyInterest: 0,
      totalOverdueAmount: 0
    };

    data.forEach(record => {
      const netProcessFee = (parseFloat(record.process_fee) || 0) - (parseFloat(record.gst) || 0);
      const disbursementAmt = (parseFloat(record.approved_amount) || 0) - (parseFloat(record.process_fee) || 0);      
      sums.sanctionAmount += parseFloat(record.approved_amount) || 0;
      sums.processFee += netProcessFee;
      sums.gst += parseFloat(record.gst) || 0;
      sums.disbursementAmount += disbursementAmt;
      sums.totalAmount += parseFloat(record.total_amount) || 0;
      sums.ledgerBalance += parseFloat(record.ledger_balance) || 0;
      sums.collection += parseFloat(record.total_collection) || 0;
      sums.principalAmount += parseFloat(record.principal_amount) || 0;
      sums.normalInterest += parseFloat(record.normal_interest) || 0;
      sums.penalty += parseFloat(record.penalty_amount) || 0;
      sums.penaltyInterest += parseFloat(record.penal_interest) || 0;
    });

    return sums;
  }, [data]);

  if (loading && data.length === 0) {
    return (
      <div className={`rounded-2xl border-2 overflow-hidden ${
        isDark ? "bg-gray-800 border-emerald-600/50" : "bg-white border-emerald-300"
      }`}>
        <div className="p-12 text-center">
          <Database className="w-12 h-12 mx-auto mb-4 animate-pulse opacity-50" />
          <p className={`text-lg ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            Loading MIS data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl shadow-2xl border-2 overflow-hidden ${
      isDark
        ? "bg-gray-800 border-emerald-600/50 shadow-emerald-900/20"
        : "bg-white border-emerald-300 shadow-emerald-500/10"
    }`}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-max" style={{ minWidth: "1700px" }}>
          <thead className={`border-b-2 ${
            isDark
              ? "bg-gradient-to-r from-gray-900 to-gray-800 border-emerald-600/50"
              : "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300"
          }`}>
            <tr>
              {tableHeaders.map((header, index) => (
                <th 
                  key={index}
                  className={headerStyle}
                  style={{ minWidth: header.width }}
                >
                  {header.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((record, index) => (
              <MISTableRow
                key={record.application_id}
                record={record}
                index={index}
                isDark={isDark}
              />
            ))}
          </tbody>
          <tfoot className={`border-t-2 ${
            isDark ? "border-emerald-600/50 bg-gray-900/50" : "border-emerald-300 bg-gray-50/80"
          }`}>
            <tr>
              <td className={footerStyle} colSpan="3">
                <span className="font-bold">Total</span>
              </td>
              <td className={footerStyle}>
                <span className="font-bold">{formatCurrency(columnSums.sanctionAmount)}</span>
              </td>
              <td className={footerStyle}>
                <span className="font-bold">{formatCurrency(columnSums.processFee)}</span>
              </td>
              <td className={footerStyle}>-</td>
              <td className={footerStyle}>
                <span className="font-bold">{formatCurrency(columnSums.gst)}</span>
              </td>
              <td className={footerStyle}>
                <span className="font-bold">{formatCurrency(columnSums.disbursementAmount)}</span>
              </td>
              
              <td className={footerStyle}>-</td>
              <td className={footerStyle}>-</td>
              <td className={footerStyle}>
                <span className="font-bold">{formatCurrency(columnSums.ledgerBalance)}</span>
              </td>
              <td className={footerStyle}>
                <span className="font-bold">{formatCurrency(columnSums.collection)}</span>
              </td>
              <td className={footerStyle}>-</td>
              {/* <td className={footerStyle}>-</td> */}
              <td className={footerStyle}>
                <span className="font-bold">{formatCurrency(columnSums.principalAmount)}</span>
              </td>
              <td className={footerStyle}>
                <span className="font-bold">{formatCurrency(columnSums.normalInterest)}</span>
              </td>
              <td className={footerStyle}>
                <span className="font-bold">{formatCurrency(columnSums.penalty)}</span>
              </td>
              <td className={footerStyle}>
                <span className="font-bold">{formatCurrency(columnSums.penaltyInterest)}</span>
              </td>
              <td className={footerStyle}>
                <span className="font-bold">{formatCurrency(columnSums.totalAmount)}</span>
              </td>
              <td className={footerStyle}>-</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Empty State */}
      {data.length === 0 && (
        <div className={`text-center py-12 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          <div className="flex flex-col items-center space-y-4">
            <FileText className="w-16 h-16 opacity-50" />
            <p className="text-lg font-medium">No disbursement data found</p>
            <p className="text-sm">Select a date range and click Apply</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MISTable;