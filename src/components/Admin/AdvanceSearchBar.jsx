"use client";
import { useState } from "react";

const AdvancedSearchBar = ({ 
  searchOptions, 
  onSearch, 
  isDark,
  placeholder = "Enter search term...",
  buttonText = "Search",
  compact = false,
  hideFieldSelect = false
}) => {
  const [selectedField, setSelectedField] = useState(searchOptions[0]?.value || "");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateValue, setDateValue] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const controlSpacing = compact ? "px-3 py-2 text-sm" : "px-3 md:px-4 py-2 md:py-3 text-sm md:text-base";
  const searchButtonSpacing = compact ? "px-4 py-2 text-sm" : "px-3 md:px-6 py-2 md:py-3 text-sm md:text-base";

  // Get the selected option object
  const selectedOption = searchOptions.find(opt => opt.value === selectedField);
  
  // Check if selected field has options (like payment_status)
  const hasOptions = selectedOption?.options && selectedOption.options.length > 0;
  const isDateField = selectedOption?.type === "date";

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!selectedField) return;
    
    let value = "";
    if (isDateField) {
      value = dateValue;
    } else if (hasOptions) {
      value = paymentStatus;
    } else {
      value = searchTerm;
    }
    
    if (!value.trim()) return;
    
    onSearch({
      field: selectedField,
      term: value.trim()
    });
  };

  const handleClear = () => {
    setSearchTerm("");
    setDateValue("");
    setPaymentStatus("");
    setSelectedField(searchOptions[0]?.value || "");
    onSearch({
      field: "",
      term: ""
    });
  };

  const handleFieldChange = (e) => {
    const newField = e.target.value;
    setSelectedField(newField);
    // Clear all input values when field changes
    setSearchTerm("");
    setDateValue("");
    setPaymentStatus("");
  };

  const isSearchEnabled = () => {
    if (!selectedField) return false;
    if (isDateField) {
      return dateValue.trim() !== "";
    }
    if (hasOptions) {
      return paymentStatus.trim() !== "";
    }
    return searchTerm.trim() !== "";
  };

  // Get the input placeholder
  const getPlaceholder = () => {
    if (hasOptions) return "Select payment status";
    if (isDateField) return "Select date";
    return placeholder;
  };

  // Render the input based on field type
  const renderInput = () => {
    if (isDateField) {
      return (
        <input
          type="date"
          value={dateValue}
          onChange={(e) => setDateValue(e.target.value)}
          className={`flex-1 min-w-0 ${controlSpacing} rounded-lg border-2 transition-all duration-200 font-medium ${
            isDark
              ? "bg-gray-800 border-emerald-600/50 text-white placeholder-gray-400 hover:border-emerald-500 focus:border-emerald-400"
              : "bg-white border-emerald-300 text-gray-900 placeholder-gray-500 hover:border-emerald-400 focus:border-emerald-500"
          } focus:ring-1 focus:ring-emerald-500/20 focus:outline-none`}
        />
      );
    }

    if (hasOptions) {
      return (
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className={`flex-1 min-w-0 ${controlSpacing} rounded-lg border-2 transition-all duration-200 font-medium ${
            isDark
              ? "bg-gray-800 border-emerald-600/50 text-white hover:border-emerald-500 focus:border-emerald-400"
              : "bg-white border-emerald-300 text-gray-900 hover:border-emerald-400 focus:border-emerald-500"
          } focus:ring-1 focus:ring-emerald-500/20 focus:outline-none`}
        >
          <option value="">Select {selectedOption?.label}</option>
          {selectedOption?.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );
    }

    return (
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder={placeholder}
        className={`flex-1 min-w-0 ${controlSpacing} rounded-lg border-2 transition-all duration-200 font-medium ${
          isDark
            ? "bg-gray-800 border-emerald-600/50 text-white placeholder-gray-400 hover:border-emerald-500 focus:border-emerald-400"
            : "bg-white border-emerald-300 text-gray-900 placeholder-gray-500 hover:border-emerald-400 focus:border-emerald-500"
        } focus:ring-1 focus:ring-emerald-500/20 focus:outline-none`}
      />
    );
  };

  return (
    <div className={`rounded-xl ${compact ? "h-full p-3 flex items-center" : "p-1"} transition-all duration-300 ${
      isDark 
        ? "bg-gradient-to-r from-emerald-600/20 to-teal-600/20 border border-emerald-600/30" 
        : "bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200"
    }`}>
      <form onSubmit={handleSubmit} className="flex w-full flex-col md:flex-row gap-2">
        {/* Search Field Dropdown */}
        {!hideFieldSelect && <select
          value={selectedField}
          onChange={handleFieldChange}
          className={`${controlSpacing} rounded-lg border-2 transition-all duration-200 font-medium flex-shrink-0 ${
            isDark
              ? "bg-gray-800 border-emerald-600/50 text-white hover:border-emerald-500 focus:border-emerald-400"
              : "bg-white border-emerald-300 text-gray-900 hover:border-emerald-400 focus:border-emerald-500"
          } focus:ring-1 focus:ring-emerald-500/20 focus:outline-none`}
        >
          {searchOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>}

        {/* Search Input and Buttons Container */}
        <div className="flex-1 min-w-0 flex flex-col sm:flex-row gap-2">
          {/* Search Input - Text, Date or Dropdown based on field type */}
          {renderInput()}

          {/* Buttons Container */}
          <div className="flex gap-2">
            {/* Search Button */}
            <button
              type="submit"
              disabled={!isSearchEnabled()}
              className={`flex-1 sm:flex-initial ${searchButtonSpacing} rounded-lg font-medium md:font-semibold transition-all duration-200 hover:scale-105 disabled:scale-100 disabled:opacity-50 disabled:cursor-not-allowed ${
                isDark
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white"
                  : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white"
              } shadow-lg hover:shadow-xl disabled:shadow-none`}
            >
              {buttonText}
            </button>

            {/* Clear Button - shows if any input has value */}
            {((!isDateField && !hasOptions && searchTerm) || 
              (isDateField && dateValue) || 
              (hasOptions && paymentStatus)) && (
              <button
                type="button"
                onClick={handleClear}
                className={`flex-1 sm:flex-initial ${controlSpacing} rounded-lg font-medium transition-all duration-200 hover:scale-105 ${
                  isDark
                    ? "bg-gray-700 hover:bg-gray-600 text-white border border-gray-600"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-800 border border-gray-300"
                }`}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default AdvancedSearchBar;
