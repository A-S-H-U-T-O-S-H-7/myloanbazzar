// components/Admin/legal/CaseStatusModal.js
"use client";
import React, { useState } from "react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { X, Scale, Calendar, IndianRupee } from "lucide-react";
import toast from "react-hot-toast";
import { legalService } from "@/lib/services/LegalService";

const validationSchema = Yup.object({
  status: Yup.string().required("Status is required"),
  closedDate: Yup.string().when("status", {
    is: (val) => val === "Closed",
    then: (schema) => schema.required("Close date is required when status is Closed"),
    otherwise: (schema) => schema.nullable(),
  }),
  closingAmount: Yup.string().when("status", {
    is: (val) => val === "Closed",
    then: (schema) => schema.required("Amount is required when status is Closed"),
    otherwise: (schema) => schema.nullable(),
  }),
});

const CaseStatusModal = ({ isOpen, onClose, legal, isDark, onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);

  const formatDateForInput = (dateString) => {
    if (!dateString || dateString === 'N/A') return '';
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  const getInitialValues = () => ({
    status: legal?.criminalCaseStatus === 'Closed' ? 'Closed' : 'Open',
    closedDate: formatDateForInput(legal?.criminalCloseDate),
    closingAmount: legal?.criminalCloseAmount || '',
  });

  const handleSubmit = async (values) => {
    setIsLoading(true);

    try {
      // Updated API payload as per your endpoint
      const updateData = {
        status: values.status,
        closed_date: values.status === 'Closed' ? values.closedDate : null,
        closing_amount: values.status === 'Closed' ? parseFloat(values.closingAmount) || 0 : null,
      };

      // Use the correct API endpoint: update-crminal-case/status/{legalId}
      const response = await legalService.updateCriminalCaseStatus(legal.id, updateData);

      if (response?.success) {
        toast.success(`Case status updated to ${values.status}`);
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error(response?.message || "Failed to update case status");
      }
    } catch (error) {
      console.error("Error updating case status:", error);
      toast.error(error.message || "Failed to update case status");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="fixed inset-0 bg-black/30 backdrop-blur-md"
        onClick={onClose}
      />
      
      <div className={`relative z-10 w-full max-w-md mx-4 rounded-xl shadow-2xl ${
        isDark ? "bg-gray-800" : "bg-white"
      }`}>
        <div className={`px-6 py-4 border-b flex items-center justify-between ${
          isDark ? "border-gray-700" : "border-gray-200"
        }`}>
          <div className="flex items-center space-x-3">
            <Scale className={`w-5 h-5 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
            <h3 className={`text-lg font-semibold ${isDark ? "text-gray-100" : "text-gray-900"}`}>
              Case Status - {legal?.customerName}
            </h3>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${
              isDark 
                ? "hover:bg-gray-700 text-gray-400 hover:text-gray-200"
                : "hover:bg-gray-100 text-gray-500 hover:text-gray-700"
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <Formik
          initialValues={getInitialValues()}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ values, errors, touched }) => (
            <Form>
              <div className="p-6 space-y-5">
                {/* Status Selection */}
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                    Case Status <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <Field
                        type="radio"
                        name="status"
                        value="Open"
                        className="w-4 h-4 text-emerald-600"
                      />
                      <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>Open</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <Field
                        type="radio"
                        name="status"
                        value="Closed"
                        className="w-4 h-4 text-emerald-600"
                      />
                      <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-700"}`}>Closed</span>
                    </label>
                  </div>
                  {errors.status && touched.status && (
                    <p className="mt-1 text-sm text-red-600">{errors.status}</p>
                  )}
                </div>

                {/* Close Date - Only show when status is Closed */}
                {values.status === 'Closed' && (
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                      <Calendar className="inline w-4 h-4 mr-2" />
                      Close Date <span className="text-red-500">*</span>
                    </label>
                    <Field
                      type="date"
                      name="closedDate"
                      className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                        isDark 
                          ? "bg-gray-700 border-gray-600 text-gray-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                          : "bg-white border-gray-300 text-gray-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      }`}
                    />
                    {errors.closedDate && touched.closedDate && (
                      <p className="mt-1 text-sm text-red-600">{errors.closedDate}</p>
                    )}
                  </div>
                )}

                {/* Amount - Only show when status is Closed */}
                {values.status === 'Closed' && (
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                      <IndianRupee className="inline w-4 h-4 mr-2" />
                      Amount (₹) <span className="text-red-500">*</span>
                    </label>
                    <Field
                      type="number"
                      name="closingAmount"
                      placeholder="Enter amount"
                      className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                        isDark 
                          ? "bg-gray-700 border-gray-600 text-gray-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                          : "bg-white border-gray-300 text-gray-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      }`}
                    />
                    {errors.closingAmount && touched.closingAmount && (
                      <p className="mt-1 text-sm text-red-600">{errors.closingAmount}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Buttons */}
              <div className={`px-6 py-4 border-t flex justify-end space-x-3 ${
                isDark ? "border-gray-700 bg-gray-800/50" : "border-gray-200 bg-gray-50/50"
              }`}>
                <button
                  type="button"
                  onClick={onClose}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    isDark
                      ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                      : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 ${
                    isLoading
                      ? isDark
                        ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : isDark
                        ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                        : "bg-emerald-500 hover:bg-emerald-600 text-white"
                  }`}
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Updating...</span>
                    </>
                  ) : (
                    <>
                      <Scale className="w-4 h-4" />
                      <span>Update Status</span>
                    </>
                  )}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default CaseStatusModal;