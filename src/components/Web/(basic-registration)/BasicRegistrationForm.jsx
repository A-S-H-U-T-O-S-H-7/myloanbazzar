"use client";
import React, { useState, useCallback, useRef } from "react";
import { Formik, Form, Field } from "formik";
import { BeatLoader } from "react-spinners";
import { ArrowRight, Building2, CalendarDays, Check, ChevronLeft, CreditCard, Fingerprint, IndianRupee, Lock, Smartphone, User, X } from "lucide-react";
import { useRouter } from 'next/navigation';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from "@/lib/firebase";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Components
import InputField from "./InputField";
import { EmailVerification } from "./EmailVerification";
import { TermsAndConditions } from "./TermsAndConditions";
import { ErrorToast } from "./ErrorToast";
import { FormLayout, FormSection } from "./FormLayout";
import { RegistrationValidationSchema, formatPanNumber, formatAadharNumber, formatMobileNumber } from "./ValidationSchema";

// Custom DatePicker Component with portal for proper z-index
const DOBDatePicker = ({ field, form, ...props }) => {
  const handleChange = (date) => {
    if (date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      form.setFieldValue(field.name, `${year}-${month}-${day}`);
    } else {
      form.setFieldValue(field.name, '');
    }
  };

  const hasError = form.errors[field.name] && form.touched[field.name];
  const hasSuccess = form.touched[field.name] && field.value && !form.errors[field.name];

  return (
    <div className="mb-4 relative group z-10">
      <label htmlFor={field.name} className="block text-[13px] font-semibold text-slate-700 mb-1.5">
        {props.label} <span className="text-[#E43A13]">*</span>
      </label>
      <div className={`relative flex h-12 items-center gap-3 px-3.5 rounded-xl bg-white border shadow-sm transition-all duration-200 focus-within:ring-4 ${
        hasError ? 
          "border-red-400 focus-within:ring-red-100" : 
          hasSuccess ? 
            "border-green-500 focus-within:ring-green-100" : 
            "border-[#EADBCF] hover:border-[#E8B48C] focus-within:border-[#E3680C] focus-within:ring-[#E3680C]/15"
      }`}>
        <CalendarDays
          aria-hidden="true"
          className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${hasError ? "text-red-400" : "text-[#E3680C]/60 group-focus-within:text-[#E3680C]"}`}
        />
        <DatePicker
          id={field.name}
          selected={field.value ? new Date(field.value) : null}
          onChange={handleChange}
          maxDate={new Date(new Date().setFullYear(new Date().getFullYear() - 18))}
          minDate={new Date(new Date().setFullYear(new Date().getFullYear() - 100))}
          showYearDropdown
          showMonthDropdown
          dropdownMode="select"
          yearDropdownItemNumber={100}
          scrollableYearDropdown
          dateFormat="dd/MM/yyyy"
          className="w-full bg-transparent h-11 outline-none text-slate-800 placeholder-slate-400 text-sm cursor-pointer"
          placeholderText="Select your date of birth"
          name={field.name}
          withPortal
          portalId="root-portal"
          wrapperClassName="w-full"
          popperClassName="z-[9999]"
          popperPlacement="bottom-start"
        />
        {form.touched[field.name] && field.value && (
          hasError ? 
            <X className="w-5 h-5 text-red-400 flex-shrink-0" /> : 
            <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
        )}
      </div>
      {hasError && (
        <p className="text-red-500 text-xs mt-1.5 ml-1">{form.errors[field.name]}</p>
      )}
    </div>
  );
};

// Custom Debounce Hook
const useDebounce = (callback, delay) => {
  const timeoutRef = useRef(null);
  
  return useCallback((...args) => {
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => callback(...args), delay);
  }, [callback, delay]);
};

const BasicRegistrationForm = ({ onNext, onError, userData, onBack }) => {
  const [loading, setLoading] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [mobileCheckStatus, setMobileCheckStatus] = useState({ checking: false, exists: false, checked: false });
  const [panCheckStatus, setPanCheckStatus] = useState({ checking: false, exists: false, checked: false });
  const router = useRouter();

  // API check functions
  const checkMobileExists = async (mobile) => {
    if (mobile.length !== 10) {
      setMobileCheckStatus({ checking: false, exists: false, checked: false });
      return;
    }
    
    setMobileCheckStatus({ checking: true, exists: false, checked: false });
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_ATD_API}/api/user/check-mobile`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ mobile: parseInt(mobile) })
      });
      
      const result = await response.json();
      const exists = !result.success;
      
      setMobileCheckStatus({
        checking: false,
        exists: exists,
        checked: true
      });

      if (exists) {
        setError("This mobile number is already registered with us.");
      }
    } catch (error) {
      console.error('Mobile check error:', error);
      setMobileCheckStatus({ checking: false, exists: false, checked: false });
    }
  };

  const checkPanExists = async (panno) => {
    if (panno.length !== 10) {
      setPanCheckStatus({ checking: false, exists: false, checked: false });
      return;
    }
    
    setPanCheckStatus({ checking: true, exists: false, checked: false });
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_ATD_API}/api/user/check-pan`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ panno: panno })
      });
      
      const result = await response.json();
      const exists = !result.success;
      
      setPanCheckStatus({
        checking: false,
        exists: exists,
        checked: true
      });

      if (exists) {
        setError("This PAN number is already registered with us.");
      }
    } catch (error) {
      console.error('PAN check error:', error);
      setPanCheckStatus({ checking: false, exists: false, checked: false });
    }
  };

  // Debounced API calls
  const debouncedMobileCheck = useDebounce(checkMobileExists, 500);
  const debouncedPanCheck = useDebounce(checkPanExists, 500);

  const isExistingUserError = (errorMessage) => {
    const existingUserKeywords = [
      'already been taken',
      'mobile has already been taken',
      'panno has already been taken', 
      'email has already been taken',
      'mobile number is already registered',
      'PAN number is already registered'
    ];
    return existingUserKeywords.some(keyword => 
      errorMessage.toLowerCase().includes(keyword.toLowerCase())
    );
  };

  const formatErrorMessage = (errorMessage) => {
    if (!isExistingUserError(errorMessage)) return errorMessage;
    
    const fields = [];
    if (errorMessage.includes('mobile has already been taken') || errorMessage.includes('mobile number is already registered')) fields.push('mobile');
    if (errorMessage.includes('panno has already been taken') || errorMessage.includes('PAN number is already registered')) fields.push('PAN');
    if (errorMessage.includes('email has already been taken')) fields.push('email');
    
    if (fields.length > 0) {
      return `Sorry!! The ${fields.join(', ')} ${fields.length > 1 ? 'have' : 'has'} already been taken.`;
    }
    return errorMessage;
  };

  const handleGoogleVerify = async (setFieldValue) => {
    try {
      setGoogleLoading(true);
      setError("");
      
      const googleProvider = new GoogleAuthProvider();
      googleProvider.addScope('email');
      googleProvider.addScope('profile');
      googleProvider.setCustomParameters({
        prompt: 'select_account'
      });
      
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      if (!user) throw new Error('No user data received from Google');
      
      const userEmail = user.email || (user.providerData && user.providerData[0]?.email);
      if (!userEmail) throw new Error('No email found in Google account');
      
      setVerifiedEmail(userEmail);
      setIsEmailVerified(true);
      setFieldValue('email', userEmail);
      
    } catch (error) {
      let userMessage = '';
      
      if (error.code) {
        switch (error.code) {
          case 'auth/popup-closed-by-user':
            userMessage = 'Sign-in was cancelled. Please try again.';
            break;
          case 'auth/popup-blocked':
            userMessage = 'Popup was blocked. Please allow popups and try again.';
            break;
          case 'auth/network-request-failed':
            userMessage = 'Network error. Please check your connection and try again.';
            break;
          default:
            userMessage = `Authentication failed: ${error.message}`;
        }
      } else {
        userMessage = `Failed to verify email: ${error.message}`;
      }
      
      setError(userMessage);
    } finally {
      setGoogleLoading(false);
    }
  };

  const onSubmit = async (values) => {
    setLoading(true);
    setError("");
    
    try {
      const requestData = {
        is_salaried: 1,
        fname: values.firstName,
        lname: values.lastName,
        dob: values.dob,
        mobile: parseInt(values.phoneNumber),
        panno: values.panNumber,
        aadharno: parseInt(values.aadharNumber),
        companyname: values.companyName,
        netsalary: parseInt(values.netSalary),
        email: verifiedEmail || values.email,
        provider: 1
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_ATD_API}/api/registration/otp/send`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        onNext("otp", { 
          ...values, 
          email: verifiedEmail || values.email,
          phoneNumber: values.phoneNumber 
        });
      } else {
        if (result.errors) {
          const errorMessages = Object.entries(result.errors)
            .map(([ field, messages]) => `${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('\n');
          setError(`Sorry!!\n${errorMessages}`);
        } else {
          setError(result.message || `Registration failed (${response.status}). Please check your details and try again.`);
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError("An error occurred during registration. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormLayout>
      <ErrorToast 
        error={error} 
        setError={setError} 
        isExistingUserError={isExistingUserError} 
        formatErrorMessage={formatErrorMessage} 
      />
      
      <Formik
        initialValues={{
          firstName: userData?.firstName || "",
          lastName: userData?.lastName || "",
          phoneNumber: userData?.phoneNumber || "",
          email: userData?.email || "",
          panNumber: userData?.panNumber || "",
          aadharNumber: userData?.aadharNumber || "",
          companyName: userData?.companyName || "",
          netSalary: userData?.netSalary || "",
          dob: userData?.dob || "",
          agreeToTerms: userData?.agreeToTerms || false
        }}
        validationSchema={RegistrationValidationSchema}
        onSubmit={onSubmit}
      >
        {({ isValid, values, setFieldValue }) => {
          const requiredFields = [
            values.firstName, values.lastName, values.phoneNumber, values.email,
            values.panNumber, values.aadharNumber, values.companyName, values.netSalary, values.dob
          ];
          const allFieldsFilled = requiredFields.every(field => field !== "" && field !== null && field !== undefined);
          const hasApiErrors = mobileCheckStatus.exists || panCheckStatus.exists;
          const isFormReady = isValid && values.agreeToTerms && isEmailVerified && allFieldsFilled && !hasApiErrors;
          
          return (
            <Form className="space-y-7">
              <div>
                <h2 className="text-2xl md:text-[28px] font-extrabold text-[#3A0C0C] tracking-tight">
                  Create your account
                </h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Fill in your details exactly as they appear on your PAN card.
                </p>
              </div>

              <FormSection step={1} title="Personal details">
                <InputField 
                  name="firstName" 
                  label="First Name (As per Pancard)"
                  placeholder="Enter your first name" 
                  icon={User}
                  maxLength={50}
                  mobileCheckStatus={mobileCheckStatus}
                  panCheckStatus={panCheckStatus}
                  setMobileCheckStatus={setMobileCheckStatus}
                  setPanCheckStatus={setPanCheckStatus}
                  setError={setError}
                  debouncedMobileCheck={debouncedMobileCheck}
                  debouncedPanCheck={debouncedPanCheck}
                />
                <InputField 
                  name="lastName" 
                  label="Last Name (As per Pancard)"
                  placeholder="Enter your last name" 
                  icon={User}
                  maxLength={50}
                  mobileCheckStatus={mobileCheckStatus}
                  panCheckStatus={panCheckStatus}
                  setMobileCheckStatus={setMobileCheckStatus}
                  setPanCheckStatus={setPanCheckStatus}
                  setError={setError}
                  debouncedMobileCheck={debouncedMobileCheck}
                  debouncedPanCheck={debouncedPanCheck}
                />
                <Field 
                  name="dob" 
                  label="Date of Birth"
                  component={DOBDatePicker}
                />
                <InputField 
                  name="phoneNumber" 
                  label="Mobile Number"
                  placeholder="Enter 10-digit mobile number" 
                  icon={Smartphone}
                  inputMode="numeric"
                  formatFunction={formatMobileNumber} 
                  maxLength={10}
                  showMobileWarning={true}
                  mobileCheckStatus={mobileCheckStatus}
                  panCheckStatus={panCheckStatus}
                  setMobileCheckStatus={setMobileCheckStatus}
                  setPanCheckStatus={setPanCheckStatus}
                  setError={setError}
                  debouncedMobileCheck={debouncedMobileCheck}
                  debouncedPanCheck={debouncedPanCheck}
                />
              </FormSection>

              <FormSection step={2} title="KYC details">
                <InputField 
                  name="panNumber" 
                  label="PAN Number"
                  placeholder="ABCDE1234F" 
                  icon={CreditCard}
                  formatFunction={formatPanNumber} 
                  maxLength={10}
                  mobileCheckStatus={mobileCheckStatus}
                  panCheckStatus={panCheckStatus}
                  setMobileCheckStatus={setMobileCheckStatus}
                  setPanCheckStatus={setPanCheckStatus}
                  setError={setError}
                  debouncedMobileCheck={debouncedMobileCheck}
                  debouncedPanCheck={debouncedPanCheck}
                />
                <InputField 
                  name="aadharNumber" 
                  label="Aadhar Number"
                  placeholder="Enter 12-digit Aadhar number" 
                  icon={Fingerprint}
                  inputMode="numeric"
                  formatFunction={formatAadharNumber} 
                  maxLength={12}
                  mobileCheckStatus={mobileCheckStatus}
                  panCheckStatus={panCheckStatus}
                  setMobileCheckStatus={setMobileCheckStatus}
                  setPanCheckStatus={setPanCheckStatus}
                  setError={setError}
                  debouncedMobileCheck={debouncedMobileCheck}
                  debouncedPanCheck={debouncedPanCheck}
                />
              </FormSection>

              <FormSection step={3} title="Employment details">
                <InputField 
                  name="companyName" 
                  label="Company Name"
                  placeholder="Enter your company name"
                  icon={Building2}
                  mobileCheckStatus={mobileCheckStatus}
                  panCheckStatus={panCheckStatus}
                  setMobileCheckStatus={setMobileCheckStatus}
                  setPanCheckStatus={setPanCheckStatus}
                  setError={setError}
                  debouncedMobileCheck={debouncedMobileCheck}
                  debouncedPanCheck={debouncedPanCheck}
                />
                <InputField 
                  name="netSalary" 
                  label="Net Monthly Salary"
                  placeholder="Enter amount in rupees" 
                  icon={IndianRupee}
                  type="number"
                  mobileCheckStatus={mobileCheckStatus}
                  panCheckStatus={panCheckStatus}
                  setMobileCheckStatus={setMobileCheckStatus}
                  setPanCheckStatus={setPanCheckStatus}
                  setError={setError}
                  debouncedMobileCheck={debouncedMobileCheck}
                  debouncedPanCheck={debouncedPanCheck}
                />
              </FormSection>

              <FormSection step={4} title="Verify &amp; agree" columns={false}>
                <EmailVerification 
                  isEmailVerified={isEmailVerified} 
                  verifiedEmail={verifiedEmail} 
                  googleLoading={googleLoading} 
                  handleGoogleVerify={() => handleGoogleVerify(setFieldValue)} 
                />
                <TermsAndConditions />
              </FormSection>

              <div>
                <div className="flex flex-col-reverse sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={onBack}
                    className="flex items-center justify-center gap-2 px-6 py-3.5 bg-white text-slate-700 rounded-xl font-semibold border border-[#EADBCF] hover:border-[#E3680C] hover:text-[#E3680C] transition-all duration-200"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>
                  
                  <button
                    type="submit"
                    disabled={loading || !isFormReady}
                    className={`group flex-1 py-4 rounded-xl font-bold transition-all duration-300 text-base flex items-center justify-center gap-2 ${
                      loading || !isFormReady
                        ? "bg-slate-200 text-slate-400 cursor-not-allowed" 
                        : "bg-gradient-to-r from-[#E3680C] to-[#E43A13] text-white shadow-lg shadow-[#E3680C]/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#E3680C]/40 cursor-pointer"
                    }`}
                  >
                    {loading ? (
                      <>
                        <BeatLoader color="#fff" size={8}/>
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign Up Now</span>
                        <ArrowRight className="w-5 h-5 transition-transform group-enabled:group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </div>
                {!loading && !isFormReady && (
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
                    <Lock className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                    Fill in every field, verify your email and accept the terms to continue.
                  </p>
                )}
              </div>
            </Form>
          );
        }}
      </Formik>
    </FormLayout>
  );
};

export default BasicRegistrationForm;