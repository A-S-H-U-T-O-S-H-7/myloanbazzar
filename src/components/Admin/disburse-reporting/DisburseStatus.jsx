import React, { useState } from "react";
import { X, Shield, CheckCircle, Loader } from "lucide-react";
import disbursementService from "@/lib/services/disbursementService";
import toast from "react-hot-toast";

const DisburseStatusModal = ({
  isOpen,
  onClose,
  onSubmit,
  isDark,
  customerName,
  disbursementData,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusResult, setStatusResult] = useState(null);

  const parseStatusPayload = (data) => {
    let parsed = data;
    if (typeof parsed === "string") {
      try {
        parsed = JSON.parse(parsed);
      } catch {
        parsed = {};
      }
    }
    return parsed?.ImpsResponse || {};
  };

  const handleSubmit = async () => {
    try {
      if (!disbursementData?.disburse_id) {
        throw new Error("Disbursement ID missing");
      }

      setIsSubmitting(true);
      const response = await disbursementService.checkTransactionStatus(
        disbursementData.disburse_id
      );

      if (!response.success) {
        throw new Error(response.message || "Failed to check transaction status");
      }

      const imps = parseStatusPayload(response.data);
      setStatusResult(imps);
      toast.success("Transaction status fetched successfully");

      if (onSubmit) {
        await onSubmit({
          disburse_id: disbursementData.disburse_id,
          status: imps,
        });
      }
    } catch (error) {
      console.error("Error checking transaction status:", error);
      toast.error(error.message || "Failed to check transaction status.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setStatusResult(null);
    onClose();
  };

  if (!isOpen) return null;

  const amountValue = parseFloat(disbursementData?.disbursedAmount || "0") || 0;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div
        className={`
        max-w-lg w-full rounded-2xl shadow-2xl border-2 
        ${isDark ? "bg-gray-800 border-orange-600/50" : "bg-white border-orange-300"}
      `}
      >
        <div
          className={`
          p-6 border-b rounded-t-2xl
          ${isDark ? "bg-gradient-to-r from-gray-900 to-gray-800 border-orange-600/50" : "bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200"}
        `}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div
                className={`
                p-2 rounded-lg
                ${isDark ? "bg-orange-900/30 text-orange-400" : "bg-orange-100 text-orange-600"}
              `}
              >
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h2
                  className={`
                  text-xl font-bold
                  ${isDark ? "text-white" : "text-gray-900"}
                `}
                >
                  Transaction Status
                </h2>
                <p
                  className={`
                  text-sm
                  ${isDark ? "text-gray-400" : "text-gray-600"}
                `}
                >
                  of {customerName || "Customer"}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className={`
                p-2 rounded-lg transition-colors duration-200
                ${isDark ? "hover:bg-gray-700 text-gray-400" : "hover:bg-gray-100 text-gray-500"}
              `}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-6">
            {disbursementData && (
              <div
                className={`
                p-4 rounded-xl border-2
                ${isDark ? "bg-gray-700/50 border-gray-600" : "bg-gray-50 border-gray-200"}
              `}
              >
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className={`font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                      Loan No:
                    </span>
                    <p className={`${isDark ? "text-orange-400" : "text-orange-600"} font-semibold`}>
                      {disbursementData.loanNo}
                    </p>
                  </div>
                  <div>
                    <span className={`font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                      Amount:
                    </span>
                    <p className={`${isDark ? "text-green-400" : "text-green-600"} font-semibold`}>
                      Rs {amountValue.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div
              className={`rounded-xl border p-4 ${
                isDark ? "border-gray-600 bg-gray-700/30" : "border-gray-200 bg-gray-50"
              }`}
            >
              <h3 className={`mb-3 text-sm font-semibold ${isDark ? "text-orange-300" : "text-orange-700"}`}>
                Latest Check Result
              </h3>

              {!statusResult ? (
                <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                  Click "Check Status" to fetch the latest transaction status for this disbursement.
                </p>
              ) : (
                <div className="space-y-2 text-sm">
                  <p className={isDark ? "text-gray-200" : "text-gray-800"}>
                    <span className="font-semibold">Status Code:</span>{" "}
                    {statusResult.CheckStatusCode || "N/A"}
                  </p>
                  <p className={isDark ? "text-gray-200" : "text-gray-800"}>
                    <span className="font-semibold">Status Message:</span>{" "}
                    {statusResult.CheckStatusMessage || "N/A"}
                  </p>
                  <p className={isDark ? "text-gray-200" : "text-gray-800"}>
                    <span className="font-semibold">Bank RRN:</span>{" "}
                    {statusResult.BankRRN || "N/A"}
                  </p>
                  <p className={isDark ? "text-gray-200" : "text-gray-800"}>
                    <span className="font-semibold">Tran Ref No:</span>{" "}
                    {statusResult.TranRefNo || "N/A"}
                  </p>
                  <p className={isDark ? "text-gray-200" : "text-gray-800"}>
                    <span className="font-semibold">Response:</span>{" "}
                    {statusResult.Response || "N/A"}
                  </p>
                </div>
              )}
            </div>

            <div className="flex space-x-4 pt-2">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className={`
                  flex-1 cursor-pointer py-3 px-4 rounded-xl font-medium transition-all duration-200
                  ${isDark
                    ? "bg-gray-700 hover:bg-gray-600 text-gray-300 border border-gray-600"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300"}
                  ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}
                `}
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className={`
                  flex-1 py-3 cursor-pointer px-4 rounded-xl font-medium transition-all duration-200
                  flex items-center justify-center space-x-2
                  ${
                    isSubmitting
                      ? "bg-gray-400 cursor-not-allowed text-gray-200"
                      : "bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white shadow-lg hover:shadow-xl"
                  }
                `}
              >
                {isSubmitting ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    <span>Checking...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Check Status</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DisburseStatusModal;
