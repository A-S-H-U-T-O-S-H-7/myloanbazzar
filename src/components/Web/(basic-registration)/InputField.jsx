import React, { useCallback } from "react";
import { Field, ErrorMessage } from "formik";
import { Check, X, Info } from "lucide-react";

const InputField = ({ 
  name, 
  label, 
  placeholder, 
  icon: Icon,
  inputMode,
  type = "text", 
  formatFunction, 
  maxLength, 
  showMobileWarning = false,
  mobileCheckStatus,
  panCheckStatus,
  setMobileCheckStatus,
  setPanCheckStatus,
  setError,
  debouncedMobileCheck,
  debouncedPanCheck
}) => {
  const handleChange = useCallback((e, form) => {
    let value = e.target.value;
    
    if (formatFunction) {
      value = formatFunction(value);
      e.target.value = value;
    }
    
    form.handleChange(e);
    
    // Reset status when user starts typing again
    if (name === 'phoneNumber' && mobileCheckStatus.exists && value !== form.values[name]) {
      setMobileCheckStatus({ checking: false, exists: false, checked: false });
      setError('');
    }
    if (name === 'panNumber' && panCheckStatus.exists && value !== form.values[name]) {
      setPanCheckStatus({ checking: false, exists: false, checked: false });
      setError('');
    }
    
    // API checks
    if (name === 'phoneNumber') {
      if (value.length === 10) {
        debouncedMobileCheck(value);
      } else if (value.length !== 10) {
        setMobileCheckStatus({ checking: false, exists: false, checked: false });
      }
    }
    
    if (name === 'panNumber') {
      if (value.length === 10) {
        debouncedPanCheck(value);
      } else if (value.length !== 10) {
        setPanCheckStatus({ checking: false, exists: false, checked: false });
      }
    }
  }, [name, formatFunction, mobileCheckStatus, panCheckStatus, debouncedMobileCheck, debouncedPanCheck, setMobileCheckStatus, setPanCheckStatus, setError]);

  const getFieldStatus = (name, meta) => {
    if (name === 'phoneNumber') return mobileCheckStatus;
    if (name === 'panNumber') return panCheckStatus;
    return { checking: false, exists: false, checked: false };
  };

  return (
    <Field name={name}>
      {({ field, form, meta }) => {
        const fieldStatus = getFieldStatus(name, meta);
        const hasError = meta.touched && (meta.error || fieldStatus.exists);
        const hasSuccess = meta.touched && field.value && !meta.error && !fieldStatus.exists && fieldStatus.checked;
        
        return (
          <div className="mb-4 relative group">
            <label htmlFor={name} className="block text-[13px] font-semibold text-slate-700 mb-1.5">
              {label} <span className="text-[#E43A13]">*</span>
            </label>
            <div className={`flex h-12 items-center gap-3 px-3.5 rounded-xl bg-white border shadow-sm transition-all duration-200 focus-within:ring-4 ${
              hasError ? 
                "border-red-400 focus-within:ring-red-100" : 
                hasSuccess ? 
                  "border-green-500 focus-within:ring-green-100" : 
                  "border-[#EADBCF] hover:border-[#E8B48C] focus-within:border-[#E3680C] focus-within:ring-[#E3680C]/15"
            }`}>
              {Icon && (
                <Icon
                  aria-hidden="true"
                  className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${
                    hasError ? "text-red-400" : "text-[#E3680C]/60 group-focus-within:text-[#E3680C]"
                  }`}
                />
              )}
              <input
                {...field}
                id={name}
                type={type}
                inputMode={inputMode}
                maxLength={maxLength}
                placeholder={placeholder}
                aria-invalid={hasError ? true : undefined}
                className="flex-1 min-w-0 bg-transparent h-full outline-none text-slate-800 placeholder-slate-400 text-sm"
                onChange={(e) => handleChange(e, form)}
              />
              {fieldStatus.checking ? (
                <div className="w-5 h-5 border-2 border-[#E3680C] border-t-transparent rounded-full animate-spin flex-shrink-0" />
              ) : (
                meta.touched && field.value && (
                  (meta.error || fieldStatus.exists)
                    ? <X className="w-5 h-5 text-red-400 flex-shrink-0" />
                    : <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                )
              )}
            </div>
            
            <ErrorMessage name={name} component="p" className="text-red-500 text-xs mt-1.5 ml-1" />
            
            {fieldStatus.exists && (
              <p className="text-red-500 text-xs mt-1.5 ml-1">
                This {name === 'phoneNumber' ? 'mobile number' : 'PAN number'} is already registered.
              </p>
            )}
            
            {showMobileWarning && (
              <div className="flex items-center gap-2 mt-2 rounded-lg bg-[#FFF5DC] px-3 py-2 ring-1 ring-[#F8D77A]/60">
                <Info className="w-4 h-4 text-[#B66A00] flex-shrink-0" />
                <p className="text-xs text-[#8A4F00] font-medium">
                  Only provide Aadhar registered mobile number
                </p>
              </div>
            )}
          </div>
        );
      }}
    </Field>
  );
};

export default React.memo(InputField);