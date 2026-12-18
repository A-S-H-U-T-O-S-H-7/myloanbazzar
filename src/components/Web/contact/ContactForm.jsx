import {
  FaPaperPlane,
  FaCheckCircle,
  FaIdCard,
  FaFileInvoiceDollar,
  FaExclamationTriangle
} from "react-icons/fa";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    loanNumber: "",
    crnId: "",
    message: ""
  });
  const [formStatus, setFormStatus] = useState({
    sending: false,
    success: false,
    error: false,
    errorMessage: ""
  });
  const [agreeToTerms, setAgreeToTerms] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({
    loanNumber: "",
    crnId: ""
  });

  const formItemVariants = {
    hidden: { x: 20, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.5 }
    }
  };

  // Validation functions
  const validateLoanNumber = (value) => {
    if (!value) return ""; // Optional field
    // First 5 characters must be uppercase alphabets, next 5 must be digits
    const loanPattern = /^[A-Z]{5}[0-9]{5}$/;
    if (!loanPattern.test(value)) {
      return "Loan number must be exactly 10 characters: first 5 uppercase letters, last 5 digits (e.g., ABCDE12345)";
    }
    return "";
  };

  const validateCrnId = (value) => {
  if (!value) return ""; 
  const crnPattern = /^[A-Z][0-9]{2}[A-Z]{2}[0-9]{3}$/;
  if (!crnPattern.test(value)) {
    return "CRN ID must be exactly 8 characters: 1 alphabet, 2 digits, 2 alphabets, 3 digits (e.g., S31AO109)";
  }
  return "";
};

  const handleChange = e => {
    const { name, value } = e.target;
    
    // Convert loan number to uppercase
    if (name === "loanNumber") {
      const upperValue = value.toUpperCase();
      setFormData(prev => ({
        ...prev,
        [name]: upperValue
      }));
      // Validate loan number
      const error = validateLoanNumber(upperValue);
      setFieldErrors(prev => ({
        ...prev,
        loanNumber: error
      }));
    } 
    // Convert CRN ID to uppercase
    else if (name === "crnId") {
      const upperValue = value.toUpperCase();
      setFormData(prev => ({
        ...prev,
        [name]: upperValue
      }));
      // Validate CRN ID
      const error = validateCrnId(upperValue);
      setFieldErrors(prev => ({
        ...prev,
        crnId: error
      }));
    } 
    else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Check if form is valid for submission
  const isFormValid = () => {
    // Check required fields
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.message.trim()) {
      return false;
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(formData.email)) {
      return false;
    }

    // Validate phone (10 digits)
    if (!/^\d{10}$/.test(formData.phone)) {
      return false;
    }

    // Validate loan number if provided
    if (formData.loanNumber.trim()) {
      const loanError = validateLoanNumber(formData.loanNumber);
      if (loanError) return false;
    }

    // Validate CRN ID if provided
    if (formData.crnId.trim()) {
      const crnError = validateCrnId(formData.crnId);
      if (crnError) return false;
    }

    // Check terms agreement
    if (!agreeToTerms) return false;

    return true;
  };

  const handleSubmit = async () => {
    // Basic validation
    if (!formData.name || !formData.email || !formData.phone || !formData.message) {
      setFormStatus({
        sending: false,
        success: false,
        error: true,
        errorMessage: "Please fill in all required fields."
      });
      return;
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(formData.email)) {
      setFormStatus({
        sending: false,
        success: false,
        error: true,
        errorMessage: "Please enter a valid email address."
      });
      return;
    }

    // Validate phone number (10 digits)
    if (!/^\d{10}$/.test(formData.phone)) {
      setFormStatus({
        sending: false,
        success: false,
        error: true,
        errorMessage: "Please enter a valid 10-digit phone number."
      });
      return;
    }

    // Validate loan number if provided
    if (formData.loanNumber.trim()) {
      const loanError = validateLoanNumber(formData.loanNumber);
      if (loanError) {
        setFormStatus({
          sending: false,
          success: false,
          error: true,
          errorMessage: loanError
        });
        return;
      }
    }

    // Validate CRN ID if provided
    if (formData.crnId.trim()) {
      const crnError = validateCrnId(formData.crnId);
      if (crnError) {
        setFormStatus({
          sending: false,
          success: false,
          error: true,
          errorMessage: crnError
        });
        return;
      }
    }

    // Check if user agrees to terms
    if (!agreeToTerms) {
      setFormStatus({
        sending: false,
        success: false,
        error: true,
        errorMessage: "Please agree to receive messages to continue."
      });
      return;
    }

    setFormStatus({
      sending: true,
      success: false,
      error: false,
      errorMessage: ""
    });

    try {
      // Prepare the request payload according to API specification
      const requestPayload = {
        provider_id: 1, 
        name: formData.name,
        email: formData.email,
        mobile: parseInt(formData.phone), 
        message: formData.message
      };

      // Add optional fields only if they have values
      if (formData.loanNumber.trim()) {
        requestPayload.loan_no = formData.loanNumber;
      }
      if (formData.crnId.trim()) {
        requestPayload.crnno = formData.crnId;
      }

      const response = await fetch('https://live.atdmoney.com/api/contact-us', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestPayload)
      });

      const responseData = await response.json();

      if (response.ok) {
        // Reset form data
        setFormData({ 
          name: "", 
          email: "", 
          phone: "", 
          loanNumber: "", 
          crnId: "", 
          message: "" 
        });

        // Reset agreement checkbox to default checked
        setAgreeToTerms(true);
        
        // Clear field errors
        setFieldErrors({
          loanNumber: "",
          crnId: ""
        });

        // Set success status
        setFormStatus({
          sending: false,
          success: true,
          error: false,
          errorMessage: ""
        });

        // Hide success message after 5 seconds
        setTimeout(() => {
          setFormStatus({
            sending: false,
            success: false,
            error: false,
            errorMessage: ""
          });
        }, 5000);
      } else {
        // Handle API error response
        setFormStatus({
          sending: false,
          success: false,
          error: true,
          errorMessage: responseData.message || "Failed to send message. Please try again."
        });
      }
    } catch (error) {
      // Handle network or other errors
      setFormStatus({
        sending: false,
        success: false,
        error: true,
        errorMessage: "Network error. Please check your connection and try again."
      });
    }
  };

  return (
    <div className="w-full md:w-3/5 px-4 py-6 sm:py-8 sm:px-4  lg:p-10 bg-gray-50 relative">
      
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-30 z-0 overflow-hidden">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <path
            d="M0 0H100V100H0V0Z"
            fill="url(#paint0_radial)"
            fillOpacity="0.1"
          />
          <defs>
            <radialGradient
              id="paint0_radial"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(50 50) rotate(90) scale(50)"
            >
              <stop stopColor="#C42F0E" />
              <stop offset="1" stopColor="#C42F0E" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      <div className="relative z-10">
        <motion.h2
          variants={formItemVariants}
          className="text-2xl sm:text-3xl font-heading font-bold text-gray-800 mb-2"
        >
          Message Us
        </motion.h2>

        <motion.p
          variants={formItemVariants}
          className="text-gray-500 mb-6"
        >
          We'll respond to your inquiry within 24 hours
        </motion.p>

        {/* Success message */}
        {formStatus.success && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 bg-green-50 p-6 rounded-lg border border-green-100 flex flex-col items-center justify-center text-center"
          >
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-3">
              <FaCheckCircle className="text-3xl text-green-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">
              Message Sent Successfully!
            </h3>
            <p className="text-gray-600">
              Your feedback has been saved. We'll get back to you soon.
            </p>
          </motion.div>
        )}

        {/* Error message */}
        {formStatus.error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 border border-red-200 p-4 mb-6 rounded-lg flex items-start space-x-3"
          >
            <FaExclamationTriangle className="text-red-500 mt-1 flex-shrink-0" />
            <div>
              <h4 className="text-red-800 font-medium">Error</h4>
              <p className="text-red-700 text-sm">
                {formStatus.errorMessage}
              </p>
            </div>
          </motion.div>
        )}

        {!formStatus.success && (
          <div className="space-y-5 sm:space-y-6">
            {/* Name field */}
            <motion.div variants={formItemVariants}>
              <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className="w-full p-3 sm:p-4 text-gray-800 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-sm sm:text-base transition duration-200"
                required
              />
            </motion.div>

            {/* Two column layout for email and phone */}
            <motion.div variants={formItemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Email field */}
              <div>
                <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="w-full p-3 sm:p-4 text-gray-800 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-sm sm:text-base transition duration-200"
                  required
                />
              </div>

              {/* Phone field */}
              <div>
                <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  className="w-full p-3 sm:p-4 text-gray-800 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-sm sm:text-base transition duration-200"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  required
                />
              </div>
            </motion.div>

            {/* Two column layout for loan number and CRN ID */}
            <motion.div variants={formItemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Loan Number field */}
              <div>
                <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">
                  <FaFileInvoiceDollar className="inline-block mr-1" /> Loan Number
                  <span className="text-gray-400 text-xs ml-1">(Optional)</span>
                </label>
                <input
                  type="text"
                  name="loanNumber"
                  value={formData.loanNumber}
                  onChange={handleChange}
                  placeholder="e.g., ABCDE12345"
                  className={`w-full p-3 sm:p-4 text-gray-800 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-sm sm:text-base transition duration-200 ${
                    fieldErrors.loanNumber ? 'border-red-500' : 'border-gray-200'
                  }`}
                  maxLength={10}
                />
                {fieldErrors.loanNumber && (
                  <p className="mt-1 text-xs text-red-500">{fieldErrors.loanNumber}</p>
                )}
              </div>

              {/* CRN ID field */}
              <div>
                <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">
                  <FaIdCard className="inline-block mr-1" /> CRN ID
                  <span className="text-gray-400 text-xs ml-1">(Optional)</span>
                </label>
                <input
                  type="text"
                  name="crnId"
                  value={formData.crnId}
                  onChange={handleChange}
                  placeholder="e.g., S31AO109"
                  className={`w-full p-3 sm:p-4 text-gray-800 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-sm sm:text-base transition duration-200 ${
                    fieldErrors.crnId ? 'border-red-500' : 'border-gray-200'
                  }`}
                  maxLength={8}
                />
                {fieldErrors.crnId && (
                  <p className="mt-1 text-xs text-red-500">{fieldErrors.crnId}</p>
                )}
              </div>
            </motion.div>

            {/* Message field */}
            <motion.div variants={formItemVariants}>
              <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows="4"
                placeholder="Enter your message or inquiry"
                className="w-full p-3 sm:p-4 text-gray-800 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent text-sm sm:text-base transition duration-200 resize-vertical"
                required
              />
            </motion.div>

            {/* Terms and Conditions Checkbox */}
            <motion.div variants={formItemVariants} className="mt-2">
              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  checked={agreeToTerms}
                  onChange={(e) => setAgreeToTerms(e.target.checked)}
                  className="mt-1 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer flex-shrink-0"
                />
                <span className="text-sm text-gray-700 leading-relaxed">
                  I agree to receive messages from ATD Money and its representatives through WhatsApp, RCS, Email, and other communication channels.
                </span>
              </div>
            </motion.div>

            {/* Submit button */}
            <motion.button
              variants={formItemVariants}
              type="button"
              onClick={handleSubmit}
              disabled={!isFormValid() || formStatus.sending}
              className={`
                w-full p-3 sm:p-4 rounded-xl text-sm sm:text-base font-semibold transition duration-300
                ${(!isFormValid() || formStatus.sending)
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md hover:shadow-lg transform hover:translate-y-px"}
                flex items-center justify-center space-x-2
              `}
              whileHover={{ scale: (!isFormValid() || formStatus.sending) ? 1 : 1.02 }}
              whileTap={{ scale: (!isFormValid() || formStatus.sending) ? 1 : 0.98 }}
            >
              {formStatus.sending ? (
                <>
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <span>Send Message</span>
                  <FaPaperPlane className="ml-2" />
                </>
              )}
            </motion.button>
          </div>
        )}

        {/* Reset button after successful submission */}
        {formStatus.success && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            onClick={() => {
              setFormStatus({
                sending: false,
                success: false,
                error: false,
                errorMessage: ""
              });
              setFormData({
                name: "",
                email: "",
                phone: "",
                loanNumber: "",
                crnId: "",
                message: ""
              });
              setAgreeToTerms(true);
              setFieldErrors({
                loanNumber: "",
                crnId: ""
              });
            }}
            className="mt-6 p-3 w-full sm:w-auto bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition duration-200 font-medium flex items-center justify-center"
          >
            Send Another Message
          </motion.button>
        )}
      </div>
    </div>
  );
}