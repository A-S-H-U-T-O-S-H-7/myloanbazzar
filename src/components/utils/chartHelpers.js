
export const formatDateLabel = (item, index, isMonthly) => {
  // For MONTHLY view
  if (isMonthly) {
    if (item.month_label) {
      const parts = item.month_label.split('-');
      if (parts.length === 2) {
        const month = parts[0].slice(0, 3);
        const year = parts[1];
        return `${month} ${year}`;
      }
    }
    
    // Priority 2: date in YYYY-MM format
    if (item.date && typeof item.date === 'string' && item.date.length === 7) {
      const [year, month] = item.date.split('-');
      const date = new Date(parseInt(year), parseInt(month) - 1, 1);
      if (!isNaN(date.getTime())) {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${monthNames[date.getMonth()]} ${year}`;
      }
    }
    
    return `Month ${index + 1}`;
  }
  
  // For DAILY or CUSTOM view
  // Priority: period_label, then date, then collection_date, then disbursement_date
  const dateValue = item.period_label || item.date || item.collection_date || item.disbursement_date;
  
  if (dateValue) {
    try {
      // Handle YYYY-MM-DD format
      if (typeof dateValue === 'string' && dateValue.includes('-')) {
        const parts = dateValue.split('-');
        if (parts.length === 3) {
          const [year, month, day] = parts;
          const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
          if (!isNaN(date.getTime())) {
            const dayNum = String(date.getDate()).padStart(2, '0');
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            return `${dayNum} ${monthNames[date.getMonth()]}`;
          }
        }
        // Handle YYYY-MM format (fallback)
        if (parts.length === 2) {
          const [year, month] = parts;
          const date = new Date(parseInt(year), parseInt(month) - 1, 1);
          if (!isNaN(date.getTime())) {
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            return `${monthNames[date.getMonth()]} ${year}`;
          }
        }
      }
      
      // Try parsing as date
      const date = new Date(dateValue);
      if (!isNaN(date.getTime())) {
        const dayNum = String(date.getDate()).padStart(2, '0');
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${dayNum} ${monthNames[date.getMonth()]}`;
      }
      
      return dateValue;
    } catch (e) {
      return dateValue;
    }
  }
  
  return `Day ${index + 1}`;
};

/**
 * Get sortable date value from item for sorting
 * @param {Object} item - The data item
 * @returns {number} Timestamp for sorting
 */
export const getSortableDate = (item) => {
  const dateField = item.period_label || item.month_label || item.date || item.collection_date || item.disbursement_date;
  if (!dateField) return 0;
  
  // Handle month_label like "June-2026"
  if (typeof dateField === 'string' && dateField.includes('-')) {
    const parts = dateField.split('-');
    if (parts.length === 2 && isNaN(parts[0])) {
      const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                          'July', 'August', 'September', 'October', 'November', 'December'];
      const monthIndex = monthNames.indexOf(parts[0]);
      const year = parseInt(parts[1]);
      if (monthIndex !== -1 && !isNaN(year)) {
        return new Date(year, monthIndex, 1).getTime();
      }
    }
    // Handle YYYY-MM-DD or YYYY-MM format
    if (parts.length === 3) {
      const [year, month, day] = parts;
      const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      if (!isNaN(date.getTime())) return date.getTime();
    }
    if (parts.length === 2) {
      const [year, month] = parts;
      const date = new Date(parseInt(year), parseInt(month) - 1, 1);
      if (!isNaN(date.getTime())) return date.getTime();
    }
  }
  
  const date = new Date(dateField);
  if (!isNaN(date.getTime())) return date.getTime();
  
  return 0;
};


export const formatTooltipValue = (value, type = 'number') => {
  if (type === 'currency') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  }
  
  return new Intl.NumberFormat('en-IN').format(value);
};