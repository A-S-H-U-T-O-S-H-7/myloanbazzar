import { Field, ErrorMessage, useField } from "formik";

// Add validation helper functions
const validateAddress = (value) => {
  if (!value) return undefined;
  
  // Check for special characters (allow only letters, numbers, spaces, hyphens, commas, and periods)
  const specialCharRegex = /[^a-zA-Z0-9\s\-.,]/;
  if (specialCharRegex.test(value)) {
    return "Special characters like #, @, $, %, etc. are not allowed. Only hyphens (-) and commas (,) are permitted.";
  }
  
  // Check length
  if (value.length > 200) {
    return "Address cannot exceed 200 characters";
  }
  
  return undefined;
};

const FormField = ({ 
  name, 
  label, 
  type = "text", 
  placeholder, 
  required = false, 
  as = "input",
  rows,
  maxLength,
  options = [],
  className = "",
  onChange, 
  disabled = false,
  normalize,
  validate // Add custom validate prop
}) => {
  const [field, meta, helpers] = useField({
    name,
    validate: validate || (type === 'text' && name.includes('address') ? validateAddress : undefined)
  }); 
  
  const baseClasses = "w-full px-4 py-3 border-2 border-gray-200 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1 focus:border-transparent hover:border-teal-300";
  
  const disabledClasses = disabled 
    ? "bg-gray-100 text-gray-500 cursor-not-allowed opacity-75 border-gray-300" 
    : "bg-white/50 backdrop-blur-sm";

  // Handle input change with sanitization
  const handleChange = (e) => {
    let value = e.target.value;
    
    // For address fields, sanitize the input
    if (name.includes('address') || name.includes('houseNo')) {
      // Remove special characters except hyphen and comma
      value = value.replace(/[^a-zA-Z0-9\s\-.,]/g, '');
      
      // Limit to 200 characters
      if (value.length > 200) {
        value = value.slice(0, 200);
      }
    }
    
    // Apply normalization if provided
    if (normalize) {
      value = normalize(value);
    }
    
    helpers.setValue(value);
    
    // Call original onChange if provided
    if (onChange) {
      onChange(e);
    }
  };

  // Handle paste events to sanitize pasted content
  const handlePaste = (e) => {
    if (name.includes('address') || name.includes('houseNo')) {
      e.preventDefault();
      let pastedText = e.clipboardData.getData('text');
      
      // Remove special characters except hyphen and comma
      pastedText = pastedText.replace(/[^a-zA-Z0-9\s\-.,]/g, '');
      
      // Limit to 200 characters
      if (pastedText.length > 200) {
        pastedText = pastedText.slice(0, 200);
      }
      
      // Insert sanitized text
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const currentValue = field.value || '';
      const newValue = currentValue.substring(0, start) + pastedText + currentValue.substring(end);
      
      helpers.setValue(newValue);
      
      // Update cursor position
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + pastedText.length;
      }, 0);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <label className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      {as === "select" ? (
        <Field name={name}>
          {({ field, form }) => (
            <select
              {...field}
              onChange={onChange ? (e) => onChange(e, form.setFieldValue) : field.onChange}
              disabled={disabled}
              className={`${baseClasses} ${disabledClasses}`}
            >
              <option value="">{placeholder}</option>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </Field>
      ) : as === "textarea" ? (
        <Field
          name={name}
          as="textarea"
          rows={rows}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={200} // Add maxLength for textarea
          onPaste={handlePaste}
          className={`${baseClasses} ${disabledClasses} resize-none`}
        />
      ) : (
        <input
          {...field}
          type={type}
          placeholder={placeholder}
          maxLength={type !== 'email' && (name.includes('address') || name.includes('houseNo')) ? 200 : maxLength}
          disabled={disabled}
          onChange={handleChange}
          onPaste={handlePaste}
          className={`${baseClasses} ${disabledClasses} ${
            meta.touched && meta.error ? 'border-red-500 focus:ring-red-500' : ''
          }`}
        />
      )}
      
      <ErrorMessage name={name} component="p" className="text-red-500 text-sm" />
      
      {/* Show character count for address fields */}
      {(name.includes('address') || name.includes('houseNo')) && (
        <div className="text-xs text-gray-400 text-right">
          {field.value?.length || 0}/200 characters
        </div>
      )}
    </div>
  );
};

export default FormField;