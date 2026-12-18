import api from "@/utils/axiosInstance";

export const cibilExportAPI = {
  // Get CIBIL Export Data
  getCibilExportData: async (params = {}) => {
    try {
      // POST request with date range
      const response = await api.post("crm/cibil/export", params);
      return response;
    } catch (error) {
      console.error("Error fetching CIBIL export:", error);
      throw error;
    }
  },

  // Import CIBIL CSV File
  importCibilCSV: async (file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      // POST request with FormData
      const response = await api.post("crm/cibil/import", formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response;
    } catch (error) {
      console.error("Error importing CIBIL CSV:", error);
      throw error;
    }
  }
};

// Format data for CSV export (mapping API fields to CSV column names)
export const formatCibilExportForCSV = (apiData) => {
  if (!apiData || !Array.isArray(apiData)) {
    return [];
  }

  // Remove Excel text prefixes from any API field. The XLS export already
  // formats every CIBIL cell as text, so prefixes would appear as data.
  const rawValue = (value) => {
    if (value === null || value === undefined) return '';
    return typeof value === 'string' ? value.replace(/^\s*'+/, '') : value;
  };
  
  return apiData.map((item) => ({
    // Map API fields to CSV column names
    "S.N": rawValue(item.sn),
    "Consumer Name": rawValue(item.consumer_name),
    "Father Name": rawValue(item.father_name),
    "Date of Birth": rawValue(item.dob),
    "Gender": rawValue(item.gender),
    "Income Tax ID Number": rawValue(item.pan),
    "Passport Number": rawValue(item.passport_no),
    "Passport Issue Date": rawValue(item.passport_issue_date),
    "Passport Expiry Date": rawValue(item.passport_expiry_date),
    "Voter ID Number": rawValue(item.voter_id),
    "Driving License Number": rawValue(item.driving_license_no),
    "Driving License Issue Date": rawValue(item.dl_issue_date),
    "Driving License Expiry Date": rawValue(item.dl_expiry_date),
    "Ration Card Number": rawValue(item.ration_card),
    "Universal ID Number": rawValue(item.universal_id),
    "Additional ID #1": rawValue(item.additional_id_1),
    "Additional ID #2": rawValue(item.additional_id_2),
    "Telephone No.Mobile": rawValue(item.mobile),
    "Telephone No.Residence": rawValue(item.residence_phone),
    "Telephone No.Office": rawValue(item.office_phone),
    "Extension Office": rawValue(item.office_extension),
    "Telephone No.Other": rawValue(item.other_phone),
    "Extension Other": rawValue(item.other_extension),
    "Email ID 1": rawValue(item.email_1),
    "Email ID 2": rawValue(item.email_2),
    "Address Line 1": rawValue(item.address_1),
    "State Code 1": rawValue(item.state_code_1),
    "PIN Code 1": rawValue(item.pin_code_1),
    "Address Category 1": rawValue(item.address_category_1),
    "Residence Code 1": rawValue(item.residence_code_1),
    "Address Line 2": rawValue(item.address_2),
    "State Code 2": rawValue(item.state_code_2),
    "PIN Code 2": rawValue(item.pin_code_2),
    "Address Category 2": rawValue(item.address_category_2),
    "Residence Code 2": rawValue(item.residence_code_2),
    "Current/New Member Code": rawValue(item.member_code),
    "Current/New Member Short Name": rawValue(item.member_short_name),
    "Curr/New Account No": rawValue(item.account_no),
    "Account Type": rawValue(item.account_type),
    "Ownership Indicator": rawValue(item.ownership_indicator),
    "Date Opened/Disbursed": rawValue(item.date_opened),
    "Date of Last Payment": rawValue(item.last_payment_date),
    "Date Closed": rawValue(item.date_closed),
    "Date Reported": rawValue(item.date_reported),
    "High Credit/Sanctioned Amt": rawValue(item.sanctioned_amount),
    "Current Balance": rawValue(item.current_balance),
    "Amt Overdue": rawValue(item.amount_overdue),
    "No of Days Past Due": rawValue(item.dpd),
    "Loan No": rawValue(item.loan_no),
    "Status": rawValue(item.status),
    "Old Mbr Code": rawValue(item.old_member_code),
    "Old Mbr Short Name": rawValue(item.old_member_short_name),
    "Old Acc No": rawValue(item.old_account_no),
    "Old Acc Type": rawValue(item.old_account_type),
    "Old Ownership Indicator": rawValue(item.old_ownership_indicator),
    "Suit Filed / Wilful Default": rawValue(item.suit_filed_status),
    "Written-off and Settled Status": rawValue(item.written_off_status),
    "Asset Classification": rawValue(item.asset_classification),
    "Value of Collateral": rawValue(item.collateral_value),
    "Type of Collateral": rawValue(item.collateral_type),
    "Credit Limit": rawValue(item.credit_limit),
    "Cash Limit": rawValue(item.cash_limit),
    "Rate of Interest": rawValue(item.interest_rate),
    "RepaymentTenure": rawValue(item.repayment_tenure),
    "EMI Amount": rawValue(item.emi_amount),
    "Written- off Amount (Total)": rawValue(item.written_off_total),
    "Written- off Principal Amount": rawValue(item.written_off_principal),
    "Settlement Amt": rawValue(item.settlement_amount),
    "Payment Frequency": rawValue(item.payment_frequency),
    "Actual Payment Amt": rawValue(item.actual_payment_amount),
    "Occupation Code": rawValue(item.occupation_code),
    "Income": rawValue(item.income),
    "Net/Gross Income Indicator": rawValue(item.income_type),
    "Monthly/Annual Income Indicator": rawValue(item.income_period)
  }));
};

export const createCibilExportExcelData = (formattedData) => {
  if (!formattedData || formattedData.length === 0) {
    return [];
  }

  const headers = Object.keys(formattedData[0]);
  const rows = formattedData.map((item) => headers.map((header) => item[header] ?? ''));

  return [headers, ...rows];
};

// Create CSV content from formatted data
export const createCibilExportCSV = (formattedData) => {
  if (!formattedData || formattedData.length === 0) {
    return '';
  }
  
  // Define headers in the exact order from your HTML table
  const headers = [
    'S.N',
    'Consumer Name',
    'Father Name',
    'Date of Birth',
    'Gender',
    'Income Tax ID Number',
    'Passport Number',
    'Passport Issue Date',
    'Passport Expiry Date',
    'Voter ID Number',
    'Driving License Number',
    'Driving License Issue Date',
    'Driving License Expiry Date',
    'Ration Card Number',
    'Universal ID Number',
    'Additional ID #1',
    'Additional ID #2',
    'Telephone No.Mobile',
    'Telephone No.Residence',
    'Telephone No.Office',
    'Extension Office',
    'Telephone No.Other',
    'Extension Other',
    'Email ID 1',
    'Email ID 2',
    'Address Line 1',
    'State Code 1',
    'PIN Code 1',
    'Address Category 1',
    'Residence Code 1',
    'Address Line 2',
    'State Code 2',
    'PIN Code 2',
    'Address Category 2',
    'Residence Code 2',
    'Current/New Member Code',
    'Current/New Member Short Name',
    'Curr/New Account No',
    'Account Type',
    'Ownership Indicator',
    'Date Opened/Disbursed',
    'Date of Last Payment',
    'Date Closed',
    'Date Reported',
    'High Credit/Sanctioned Amt',
    'Current Balance',
    'Amt Overdue',
    'No of Days Past Due',
    'Loan No',
    'Status',
    'Old Mbr Code',
    'Old Mbr Short Name',
    'Old Acc No',
    'Old Acc Type',
    'Old Ownership Indicator',
    'Suit Filed / Wilful Default',
    'Written-off and Settled Status',
    'Asset Classification',
    'Value of Collateral',
    'Type of Collateral',
    'Credit Limit',
    'Cash Limit',
    'Rate of Interest',
    'RepaymentTenure',
    'EMI Amount',
    'Written- off Amount (Total)',
    'Written- off Principal Amount',
    'Settlement Amt',
    'Payment Frequency',
    'Actual Payment Amt',
    'Occupation Code',
    'Income',
    'Net/Gross Income Indicator',
    'Monthly/Annual Income Indicator'
  ];
  
  // CSV escape function
  const escapeCSV = (value) => {
    if (value === null || value === undefined) return '';
    
    const strValue = String(value);
    
    // Check if needs quoting
    const needsQuotes = strValue.includes(',') || 
                       strValue.includes('"') || 
                       strValue.includes('\n') || 
                       strValue.includes('\r');
    
    if (needsQuotes) {
      return `"${strValue.replace(/"/g, '""')}"`;
    }
    
    return strValue;
  };
  
  // Create rows
  const rows = formattedData.map(item => 
    headers.map(header => escapeCSV(item[header] ?? '')).join(',')
  );
  
  // Combine headers and rows
  return [headers.join(','), ...rows].join('\n');
};

// Download CSV file
export const downloadCSV = (csvContent, filename) => {
  try {
    // Add UTF-8 BOM for Excel compatibility
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // Create download link
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.href = url;
    link.download = filename;
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    setTimeout(() => URL.revokeObjectURL(url), 100);
    
    return true;
  } catch (error) {
    console.error("Error downloading CSV:", error);
    return false;
  }
};
