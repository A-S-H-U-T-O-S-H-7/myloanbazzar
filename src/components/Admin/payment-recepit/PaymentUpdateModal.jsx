import React, { useState, useEffect } from "react";
import { X, ArrowRight } from "lucide-react";

const PaymentUpdateModal = ({ isOpen, onClose, payment, onUpdate, isDark }) => {
  const [formData, setFormData] = useState({
    transferredAmount: "",
    referenceId: ""
  });

  useEffect(() => {
    if (payment) {
      setFormData({
        transferredAmount: payment.receivedAmount || "",
        referenceId: payment.bankReference || ""
      });
    }
  }, [payment]);

  const calculateCommission = (amount) => {
    const numAmount = parseFloat(amount) || 0;
    return (numAmount * 0.01).toFixed(2); // 1% commission
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (payment && formData.transferredAmount) {
      onUpdate(payment.id, {
        receivedAmount: formData.transferredAmount,
        bankReference: formData.referenceId,
        commission: calculateCommission(formData.transferredAmount)
      });
      onClose();
      setFormData({ transferredAmount: "", referenceId: "" });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full overflow-hidden max-w-md mx-4 rounded-2xl shadow-2xl border-2 ${
        isDark ? "bg-gray-800 border-emerald-600/50" : "bg-white border-emerald-300"
      }`}>
        <div className={`px-6 py-4 border-b-2 ${
          isDark ? "border-emerald-600/50 bg-gradient-to-r from-gray-900 to-gray-800" : "border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50"
        }`}>
          <div className="flex items-center justify-between">
            <h2 className={`text-lg font-bold ${isDark ? "text-gray-100" : "text-gray-700"}`}>
              Update Payment
            </h2>
            <button onClick={onClose} className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${
              isDark ? "hover:bg-gray-700 text-gray-400 hover:text-gray-200" : "hover:bg-gray-100 text-gray-500 hover:text-gray-700"
            }`}>
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {payment && (
          <div className={`px-6 py-3 border-b ${isDark ? "border-gray-700 bg-gray-750" : "border-gray-200 bg-gray-50"}`}>
            <p className={`text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}>
              <span className="font-medium">Loan:</span> {payment.loanNo} | <span className="font-medium">Name:</span> {payment.name}
            </p>
            <p className={`text-sm mt-1 ${isDark ? "text-gray-300" : "text-gray-600"}`}>
              <span className="font-medium">Outstanding:</span> ₹{payment.outstandingAmount} | <span className="font-medium">Payable:</span> ₹{payment.payableAmount}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? "text-gray-200" : "text-gray-700"}`}>
              Received Amount *
            </label>
            <input
              type="number"
              name="transferredAmount"
              value={formData.transferredAmount}
              onChange={handleInputChange}
              step="0.01"
              min="0"
              placeholder="Enter received amount"
              className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-200 focus:outline-none focus:ring-2 ${
                isDark ? "bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400 focus:border-emerald-500 focus:ring-emerald-500/20" : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-emerald-500 focus:ring-emerald-500/20"
              }`}
              required
            />
            {formData.transferredAmount && (
              <p className={`text-xs mt-1 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                Commission (1%): ₹{calculateCommission(formData.transferredAmount)}
              </p>
            )}
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? "text-gray-200" : "text-gray-700"}`}>
              Bank Reference ID
            </label>
            <input
              type="text"
              name="referenceId"
              value={formData.referenceId}
              onChange={handleInputChange}
              placeholder="Enter bank reference ID"
              className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-200 focus:outline-none focus:ring-2 ${
                isDark ? "bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400 focus:border-emerald-500 focus:ring-emerald-500/20" : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-emerald-500 focus:ring-emerald-500/20"
              }`}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                isDark ? "bg-gray-700 hover:bg-gray-600 text-gray-200" : "bg-gray-200 hover:bg-gray-300 text-gray-700"
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium rounded-lg transition-all duration-200 hover:scale-105 hover:shadow-lg flex items-center space-x-2"
            >
              <span>Update</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentUpdateModal;