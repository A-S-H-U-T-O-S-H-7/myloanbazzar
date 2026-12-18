import { useState } from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';
import { TokenManager } from '@/utils/tokenManager';
import BankAggregatorConnection from './BankAggregatorConnection';

const LoanApplicationModal = ({
  isOpen,
  onClose,
  onSuccess,
  userId,
  loanStatus,
  previousApplicationId,
}) => {
  const aggregatorRequired = Number(loanStatus) !== 13;
  const [loanAmount, setLoanAmount] = useState('');
  const [tenure, setTenure] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [applicationCreated, setApplicationCreated] = useState(false);
  const [aggregatorConnected, setAggregatorConnected] = useState(false);
  const [newApplicationId, setNewApplicationId] = useState(null);

  const tenureOptions = [
    { value: 10, label: '10 Days' },
    { value: 20, label: '20 Days' },
    { value: 30, label: '30 Days' },
    { value: 95, label: '95 Days' } 
  ];

  const validateForm = () => {
    const newErrors = {};

    if (!loanAmount.trim()) {
      newErrors.loanAmount = 'Loan amount is required';
    } else if (isNaN(loanAmount) || parseFloat(loanAmount) < 3000 || parseFloat(loanAmount) > 50000) {
      newErrors.loanAmount = 'Loan amount must be between ₹3,000 and ₹50,000';
    }

    if (!tenure) {
      newErrors.tenure = 'Please select a tenure period';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const createApplication = async () => {
    if (applicationCreated) return newApplicationId;
    if (!validateForm()) {
      throw new Error('Enter a valid loan amount and tenure.');
    }

    const tokenData = TokenManager.getToken();
    if (!tokenData?.token) {
      throw new Error('You are not logged in. Please log in again.');
    }
    if (!userId) {
      throw new Error('User information not available. Please refresh the page.');
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const response = await fetch(`https://live.atdmoney.com/api/user/apply/loan/${userId}`, {
        method: 'PUT',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${tokenData.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          loan_amount: parseInt(loanAmount, 10),
          tenure: parseInt(tenure, 10),
          enquiry_type: 'Desktop',
        }),
      });
      const result = await response.json();

      if (!response.ok || !result?.success) {
        if (result?.message?.includes('not authenticated')) {
          TokenManager.clearAllTokens();
          throw new Error('Session expired. Please log in again.');
        }
        throw new Error(result?.message || 'Failed to create your loan application. Please try again.');
      }

      const id = result?.application_id || result?.data?.application_id ||
        result?.data?.application?.id || null;
      setNewApplicationId(id);
      setApplicationCreated(true);
      return id;
    } catch (error) {
      const message = error instanceof TypeError
        ? 'Network error. Please check your connection and try again.'
        : error.message;
      setErrors({ submit: message });
      throw new Error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 1: create the new application. Step 2 (bank aggregator) opens only after this,
  // so the aggregator is always linked to the new application, not the previous loan.
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || applicationCreated || !validateForm()) return;

    try {
      await createApplication();
      setErrors({});
      if (!aggregatorRequired) setSuccess(true);
    } catch (error) {
      setErrors({ submit: error.message });
    }
  };

  // Step 2: finish once the bank account is connected.
  const handleFinish = () => {
    if (!aggregatorConnected) {
      setErrors({ submit: 'Connect your bank account before finishing the application.' });
      return;
    }
    setErrors({});
    setSuccess(true);
  };

  const resetForm = () => {
    setLoanAmount('');
    setTenure('');
    setErrors({});
    setSuccess(false);
    setApplicationCreated(false);
    setAggregatorConnected(false);
    setNewApplicationId(null);
    setIsSubmitting(false);
  };

  const handleClose = () => {
    if (success) {
      onSuccess?.();
      resetForm();
    } else if (!applicationCreated) {
      resetForm();
    }
    onClose();
    if (success) window.location.reload();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-md bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90dvh] overflow-y-auto transform transition-all">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">
            {success ? 'Application Submitted!' : 'Apply for New Loan'}
          </h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={isSubmitting}
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Steps */}
        {!success && aggregatorRequired && (
          <div className="flex items-center gap-2 px-6 pt-5 text-xs font-semibold">
            {['Loan Details', 'Connect Bank'].map((label, index) => {
              const active = (applicationCreated ? 1 : 0) >= index;
              return (
                <div key={label} className="flex flex-1 items-center gap-2">
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${active ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                    {applicationCreated && index === 0 ? <CheckCircle className="h-4 w-4" /> : index + 1}
                  </span>
                  <span className={active ? 'text-gray-800' : 'text-gray-400'}>{label}</span>
                  {index === 0 && <span className={`h-0.5 flex-1 rounded ${applicationCreated ? 'bg-purple-500' : 'bg-gray-200'}`} />}
                </div>
              );
            })}
          </div>
        )}

        {/* Content */}
        <div className="p-6">
          {success ? (
            // Success State
            <div className="space-y-5">
              <div className="text-center py-4">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Successfully Applied!
              </h3>
              <p className="text-gray-600">
                Your loan application has been submitted successfully. We'll review your application and get back to you soon.
              </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="w-full cursor-pointer rounded-xl bg-gray-100 px-4 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-200"
              >
                Done
              </button>
            </div>
          ) : (
            // Form State
            <form onSubmit={handleSubmit} className="space-y-6">
              {!applicationCreated ? (
                <>
                {/* Loan Amount Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Loan Amount (₹)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(e.target.value)}
                      placeholder="Enter amount between 3,000 - 50,000"
                      className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                        errors.loanAmount 
                          ? 'border-red-300 focus:ring-red-200 bg-red-50' 
                          : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
                      }`}
                      disabled={isSubmitting || applicationCreated}
                    />
                    {errors.loanAmount && (
                      <div className="absolute right-3 top-3">
                        <AlertCircle className="w-5 h-5 text-red-500" />
                      </div>
                    )}
                  </div>
                  {errors.loanAmount && (
                    <p className="mt-2 text-sm text-red-600 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.loanAmount}
                    </p>
                  )}
                  <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>Min: ₹3,000</span>
                    <span>Max: ₹50,000</span>
                  </div>
                </div>

                {/* Tenure Dropdown */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Loan Tenure
                  </label>
                  <div className="relative">
                    <select
                      value={tenure}
                      onChange={(e) => setTenure(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all appearance-none ${
                        errors.tenure 
                          ? 'border-red-300 focus:ring-red-200 bg-red-50' 
                          : 'border-gray-300 focus:ring-blue-200 focus:border-blue-500'
                      }`}
                      disabled={isSubmitting || applicationCreated}
                    >
                      <option value="">Select Tenure</option>
                      {tenureOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-3 top-3 pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                  {errors.tenure && (
                    <p className="mt-2 text-sm text-red-600 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.tenure}
                    </p>
                  )}
                </div>

                </>
              ) : (
                <>
                  {/* Step 1 summary */}
                  <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                    <CheckCircle className="h-5 w-5 shrink-0 text-green-600" />
                    <p>
                      Loan of <strong>₹{Number(loanAmount).toLocaleString('en-IN')}</strong> for{' '}
                      <strong>{tenure} days</strong> applied. Now connect your bank account to finish.
                    </p>
                  </div>

                  <BankAggregatorConnection
                    applicationId={newApplicationId}
                    previousApplicationId={previousApplicationId}
                    required={aggregatorRequired}
                    onComplete={setAggregatorConnected}
                  />
                </>
              )}

              {/* Submit Error */}
              {errors.submit && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                    {errors.submit}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
                  disabled={isSubmitting}
                >
                  {applicationCreated ? 'Close' : 'Cancel'}
                </button>
                {!applicationCreated ? (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:transform-none disabled:hover:shadow-lg"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center justify-center">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Applying...
                      </div>
                    ) : (
                      'Apply Now'
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinish}
                    disabled={!aggregatorConnected}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:transform-none disabled:hover:shadow-lg"
                  >
                    Finish
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoanApplicationModal;
