// components/voice-campaign-customers/VoiceCustomerFormModal.jsx
"use client";
import React, { useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { X } from "lucide-react";

const VoiceCustomerFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  customer,
  isDark,
  isLoading,
  campaignId
}) => {
  // Options
  const languageOptions = [
    { value: 'hindi', label: 'Hindi' },
    { value: 'english', label: 'English' },
    { value: 'bengali', label: 'Bengali' },
    { value: 'telugu', label: 'Telugu' },
    { value: 'marathi', label: 'Marathi' },
    { value: 'tamil', label: 'Tamil' },
    { value: 'gujarati', label: 'Gujarati' },
    { value: 'kannada', label: 'Kannada' },
    { value: 'malayalam', label: 'Malayalam' },
    { value: 'punjabi', label: 'Punjabi' },
    { value: 'odia', label: 'Odia' },
    { value: 'assamese', label: 'Assamese' }
  ];

  const paymentStatusOptions = [
    { value: 'bounced', label: 'Bounced' },
    { value: 'pending', label: 'Pending' },
    { value: 'partial', label: 'Partial' },
    { value: 'paid', label: 'Paid' },
    { value: 'received', label: 'Received' }
  ];

  // Validation Schema
  const validationSchema = Yup.object({
    campaignId: Yup.string()
      .required('Campaign ID is required'),
    first_name: Yup.string()
      .required('First name is required')
      .min(2, 'First name must be at least 2 characters'),
    last_name: Yup.string(),
    language: Yup.string()
      .required('Language is required')
      .oneOf(languageOptions.map(opt => opt.value), 'Invalid language'),
    phone_number: Yup.string()
      .required('Phone number is required')
      .matches(/^[0-9]{10}$/, 'Phone number must be exactly 10 digits'),
    loan_id: Yup.string()
      .required('Loan ID is required'),
    loan_amount: Yup.number()
      .required('Loan amount is required')
      .positive('Loan amount must be greater than 0'),
    emi_amount: Yup.number()
      .required('EMI amount is required')
      .positive('EMI amount must be greater than 0'),
    loan_period: Yup.number()
      .required('Loan period is required')
      .positive('Loan period must be greater than 0')
      .integer('Loan period must be a whole number'),
    current_emi: Yup.number()
      .required('Current EMI is required')
      .positive('Current EMI must be greater than 0'),
    emi_due_date: Yup.string()
      .required('EMI due date is required'),
    payment_status: Yup.string()
      .required('Payment status is required')
      .oneOf(paymentStatusOptions.map(opt => opt.value), 'Invalid payment status'),
    loan_id_last_four: Yup.string()
      .matches(/^[0-9]{0,4}$/, 'Must be up to 4 digits'),
    total_amount_overdue: Yup.number()
      .min(0, 'Total overdue cannot be negative')
  });

  // Formik
  const formik = useFormik({
    initialValues: {
      campaignId: campaignId || "",
      loan_id: "",
      first_name: "",
      last_name: "",
      language: "hindi",
      phone_number: "",
      loan_amount: "",
      emi_amount: "",
      loan_period: "",
      current_emi: "",
      emi_due_date: "",
      payment_status: "pending",
      loan_id_last_four: "",
      total_amount_overdue: ""
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: (values) => {
      // Convert number fields to numbers before submitting
      const submitData = {
        ...values,
        loan_amount: parseFloat(values.loan_amount) || 0,
        emi_amount: parseFloat(values.emi_amount) || 0,
        loan_period: parseInt(values.loan_period) || 0,
        current_emi: parseFloat(values.current_emi) || 0,
        total_amount_overdue: parseFloat(values.total_amount_overdue) || 0
      };
      onSubmit(submitData);
    }
  });

  // Set form values when customer prop changes
  useEffect(() => {
    if (customer) {
      formik.setValues({
        campaignId: customer.campaignId || campaignId || "",
        loan_id: customer.loanId || "",
        first_name: customer.firstName || "",
        last_name: customer.lastName || "",
        language: customer.language || "hindi",
        phone_number: customer.phoneNumber || "",
        loan_amount: customer.loanAmount || "",
        emi_amount: customer.emiAmount || "",
        loan_period: customer.loanPeriod || "",
        current_emi: customer.currentEmi || "",
        emi_due_date: customer.emiDueDate || "",
        payment_status: customer.paymentStatus || "pending",
        loan_id_last_four: customer.loanIdLastFour || "",
        total_amount_overdue: customer.totalAmountOverdue || ""
      });
    } else {
      // Reset form for new customer
      const today = new Date().toISOString().split('T')[0];
      formik.setValues({
        campaignId: campaignId || "",
        loan_id: "",
        first_name: "",
        last_name: "",
        language: "hindi",
        phone_number: "",
        loan_amount: "",
        emi_amount: "",
        loan_period: "",
        current_emi: "",
        emi_due_date: today,
        payment_status: "pending",
        loan_id_last_four: "",
        total_amount_overdue: ""
      });
    }
    formik.setErrors({});
    formik.setTouched({});
  }, [customer, campaignId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className={`relative w-full max-w-2xl rounded-2xl shadow-2xl ${
        isDark ? "bg-gray-800 border border-emerald-600/30" : "bg-white border border-emerald-200"
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b ${
          isDark ? "border-gray-700" : "border-emerald-200"
        }`}>
          <h2 className={`text-xl font-bold ${
            isDark ? "text-white" : "text-gray-800"
          }`}>
            {customer ? 'Edit Customer' : 'Add New Customer'}
          </h2>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${
              isDark ? "hover:bg-gray-700 text-gray-400 hover:text-white" : "hover:bg-emerald-100 text-gray-500 hover:text-emerald-600"
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={formik.handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Campaign ID */}
            <div className="md:col-span-2">
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Campaign ID *
              </label>
              <input
                type="text"
                name="campaignId"
                value={formik.values.campaignId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter Campaign ID (e.g., PjEornmGLFpvOTHqYNMgklSxo)"
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                } ${formik.touched.campaignId && formik.errors.campaignId ? 'border-red-500' : ''}`}
              />
              {formik.touched.campaignId && formik.errors.campaignId && (
                <p className="mt-1 text-sm text-red-500">{formik.errors.campaignId}</p>
              )}
            </div>

            {/* First Name */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                First Name *
              </label>
              <input
                type="text"
                name="first_name"
                value={formik.values.first_name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter first name"
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                } ${formik.touched.first_name && formik.errors.first_name ? 'border-red-500' : ''}`}
              />
              {formik.touched.first_name && formik.errors.first_name && (
                <p className="mt-1 text-sm text-red-500">{formik.errors.first_name}</p>
              )}
            </div>

            {/* Last Name */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Last Name
              </label>
              <input
                type="text"
                name="last_name"
                value={formik.values.last_name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter last name"
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                }`}
              />
            </div>

            {/* Phone Number */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Phone Number *
              </label>
              <input
                type="tel"
                name="phone_number"
                value={formik.values.phone_number}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter phone number"
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                } ${formik.touched.phone_number && formik.errors.phone_number ? 'border-red-500' : ''}`}
              />
              {formik.touched.phone_number && formik.errors.phone_number && (
                <p className="mt-1 text-sm text-red-500">{formik.errors.phone_number}</p>
              )}
            </div>

            {/* Language */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Language *
              </label>
              <select
                name="language"
                value={formik.values.language}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white"
                    : "bg-white border-gray-300 text-gray-900"
                } ${formik.touched.language && formik.errors.language ? 'border-red-500' : ''}`}
              >
                {languageOptions.map(lang => (
                  <option key={lang.value} value={lang.value}>{lang.label}</option>
                ))}
              </select>
              {formik.touched.language && formik.errors.language && (
                <p className="mt-1 text-sm text-red-500">{formik.errors.language}</p>
              )}
            </div>

            {/* Loan ID */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Loan ID *
              </label>
              <input
                type="text"
                name="loan_id"
                value={formik.values.loan_id}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter loan ID"
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                } ${formik.touched.loan_id && formik.errors.loan_id ? 'border-red-500' : ''}`}
              />
              {formik.touched.loan_id && formik.errors.loan_id && (
                <p className="mt-1 text-sm text-red-500">{formik.errors.loan_id}</p>
              )}
            </div>

            {/* Loan Amount */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Loan Amount *
              </label>
              <input
                type="number"
                name="loan_amount"
                value={formik.values.loan_amount}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                step="0.01"
                placeholder="Enter loan amount"
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                } ${formik.touched.loan_amount && formik.errors.loan_amount ? 'border-red-500' : ''}`}
              />
              {formik.touched.loan_amount && formik.errors.loan_amount && (
                <p className="mt-1 text-sm text-red-500">{formik.errors.loan_amount}</p>
              )}
            </div>

            {/* EMI Amount */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                EMI Amount *
              </label>
              <input
                type="number"
                name="emi_amount"
                value={formik.values.emi_amount}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                step="0.01"
                placeholder="Enter EMI amount"
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                } ${formik.touched.emi_amount && formik.errors.emi_amount ? 'border-red-500' : ''}`}
              />
              {formik.touched.emi_amount && formik.errors.emi_amount && (
                <p className="mt-1 text-sm text-red-500">{formik.errors.emi_amount}</p>
              )}
            </div>

            {/* Loan Period */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Loan Period (months) *
              </label>
              <input
                type="number"
                name="loan_period"
                value={formik.values.loan_period}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter loan period"
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                } ${formik.touched.loan_period && formik.errors.loan_period ? 'border-red-500' : ''}`}
              />
              {formik.touched.loan_period && formik.errors.loan_period && (
                <p className="mt-1 text-sm text-red-500">{formik.errors.loan_period}</p>
              )}
            </div>

            {/* Current EMI */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Current EMI *
              </label>
              <input
                type="number"
                name="current_emi"
                value={formik.values.current_emi}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                step="0.01"
                placeholder="Enter current EMI"
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                } ${formik.touched.current_emi && formik.errors.current_emi ? 'border-red-500' : ''}`}
              />
              {formik.touched.current_emi && formik.errors.current_emi && (
                <p className="mt-1 text-sm text-red-500">{formik.errors.current_emi}</p>
              )}
            </div>

            {/* EMI Due Date */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                EMI Due Date *
              </label>
              <input
                type="date"
                name="emi_due_date"
                value={formik.values.emi_due_date}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white"
                    : "bg-white border-gray-300 text-gray-900"
                } ${formik.touched.emi_due_date && formik.errors.emi_due_date ? 'border-red-500' : ''}`}
              />
              {formik.touched.emi_due_date && formik.errors.emi_due_date && (
                <p className="mt-1 text-sm text-red-500">{formik.errors.emi_due_date}</p>
              )}
            </div>

            {/* Loan ID Last Four */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Loan ID Last Four
              </label>
              <input
                type="text"
                name="loan_id_last_four"
                value={formik.values.loan_id_last_four}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                maxLength={4}
                placeholder="Last 4 digits"
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                } ${formik.touched.loan_id_last_four && formik.errors.loan_id_last_four ? 'border-red-500' : ''}`}
              />
              {formik.touched.loan_id_last_four && formik.errors.loan_id_last_four && (
                <p className="mt-1 text-sm text-red-500">{formik.errors.loan_id_last_four}</p>
              )}
            </div>

            {/* Total Overdue */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Total Overdue Amount
              </label>
              <input
                type="number"
                name="total_amount_overdue"
                value={formik.values.total_amount_overdue}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                step="0.01"
                placeholder="Enter overdue amount"
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                }`}
              />
            </div>

            {/* Payment Status */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Payment Status *
              </label>
              <select
                name="payment_status"
                value={formik.values.payment_status}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  isDark
                    ? "bg-gray-700 border-gray-600 text-white"
                    : "bg-white border-gray-300 text-gray-900"
                } ${formik.touched.payment_status && formik.errors.payment_status ? 'border-red-500' : ''}`}
              >
                {paymentStatusOptions.map(status => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </select>
              {formik.touched.payment_status && formik.errors.payment_status && (
                <p className="mt-1 text-sm text-red-500">{formik.errors.payment_status}</p>
              )}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className={`px-6 py-2.5 rounded-lg font-medium transition-all ${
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
              className={`px-6 py-2.5 rounded-lg font-medium text-white transition-all ${
                isDark
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500"
                  : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500"
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isLoading ? 'Saving...' : customer ? 'Update Customer' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VoiceCustomerFormModal;