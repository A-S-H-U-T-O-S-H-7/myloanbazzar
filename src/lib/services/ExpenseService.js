// lib/services/ExpenseService.js
import api from "@/utils/axiosInstance";

export const expenseService = {
  addExpense: async (expenseData) => {
    try {
      const formattedData = {
        month: getMonthNumber(expenseData.month),
        year: parseInt(expenseData.year),
        salary: parseFloat(expenseData.salary) || 0,
        mobile_expenses: parseFloat(expenseData.mobileExpenses) || 0,
        convence: parseFloat(expenseData.convence) || 0,
        interest: parseFloat(expenseData.interest) || 0,
        electricity: parseFloat(expenseData.electricity) || 0,
        rent: parseFloat(expenseData.rent) || 0,
        promotion: parseFloat(expenseData.promotionAdvertisement) || 0,
        cibil: parseFloat(expenseData.cibil) || 0,
        others: parseFloat(expenseData.others) || 0
      };
      const response = await api.post('/crm/expenses/add', formattedData);
      return response;
    } catch (error) {
      console.error('Error adding expense:', error);
      throw error;
    }
  },

  getExpenses: async (params = {}) => {
    try {
      const response = await api.get('/crm/expenses/manage', { params });
      return response;
    } catch (error) {
      console.error('Error fetching expenses:', error);
      throw error;
    }
  },

  getExpenseById: async (expenseId) => {
    try {
      const response = await api.get(`/crm/expenses/edit/${expenseId}`);
      return response;
    } catch (error) {
      console.error('Error fetching expense:', error);
      throw error;
    }
  },

  updateExpense: async (expenseId, expenseData) => {
    try {
      const formattedData = {
        month: getMonthNumber(expenseData.month),
        year: String(expenseData.year),
        salary: parseFloat(expenseData.salary) || 0,
        mobile_expenses: parseFloat(expenseData.mobileExpenses) || 0,
        convence: parseFloat(expenseData.convence) || 0,
        interest: parseFloat(expenseData.interest) || 0,
        electricity: parseFloat(expenseData.electricity) || 0,
        rent: parseFloat(expenseData.rent) || 0,
        promotion: parseFloat(expenseData.promotionAdvertisement) || 0,
        cibil: parseFloat(expenseData.cibil) || 0,
        others: parseFloat(expenseData.others) || 0
      };
      const response = await api.put(`/crm/expenses/update/${expenseId}`, formattedData);
      return response;
    } catch (error) {
      console.error('Error updating expense:', error);
      throw error;
    }
  },

  getProfitLoss: async (params = {}) => {
    try {
      const response = await api.get('/crm/expenses/profit-loss', { params });
      return response;
    } catch (error) {
      console.error('Error fetching profit-loss data:', error);
      throw error;
    }
  },

  validateExpenseData: (formData) => {
    const errors = {};
    if (!formData.month?.trim()) errors.month = 'Month is required';
    if (!formData.year) errors.year = 'Year is required';
    if (!formData.salary || parseFloat(formData.salary) < 0) errors.salary = 'Valid salary amount is required';
    const numericFields = ['mobileExpenses', 'convence', 'interest', 'electricity', 'rent', 'promotionAdvertisement', 'cibil', 'others'];
    numericFields.forEach(field => {
      const value = parseFloat(formData[field]);
      if (formData[field] && value < 0) errors[field] = 'Amount cannot be negative';
    });
    return { isValid: Object.keys(errors).length === 0, errors };
  }
};

const getMonthNumber = (monthName) => {
  if (!monthName) return '01';
  const months = {
    'january': '01', 'february': '02', 'march': '03', 'april': '04',
    'may': '05', 'june': '06', 'july': '07', 'august': '08',
    'september': '09', 'october': '10', 'november': '11', 'december': '12'
  };
  return months[monthName.toLowerCase()] || '01';
};

const getMonthName = (monthNumber) => {
  const months = {
    '01': 'January', '02': 'February', '03': 'March', '04': 'April',
    '05': 'May', '06': 'June', '07': 'July', '08': 'August',
    '09': 'September', '10': 'October', '11': 'November', '12': 'December'
  };
  return months[monthNumber] || monthNumber;
};

export const formatExpenseForUI = (expense) => {
  return {
    id: expense.id,
    month: getMonthName(expense.month),
    year: parseInt(expense.year),
    salary: parseFloat(expense.salary) || 0,
    mobileExpenses: parseFloat(expense.mobile_expenses) || 0,
    convence: parseFloat(expense.convence) || 0,
    interest: parseFloat(expense.interest) || 0,
    electricity: parseFloat(expense.electricity) || 0,
    rent: parseFloat(expense.rent) || 0,
    promotionAdvertisement: parseFloat(expense.promotion) || 0,
    cibil: parseFloat(expense.cibil) || 0,
    others: parseFloat(expense.others) || 0,
    total: parseFloat(expense.total) || 0,
    created_at: expense.created_at,
    added_by: expense.added_by
  };
};

// Format profit-loss data for UI - ONLY use actual API data
export const formatProfitLossForUI = (apiResponse) => {
  if (!apiResponse || !apiResponse.success) return null;

  const expenseData = apiResponse.expense_data || {};
  const reportsData = apiResponse.data || {};
  
  const totalExpense = parseFloat(reportsData.total_expense) || 0;
  const totalEarning = parseFloat(reportsData.total_earning) || 0;
  const profitLoss = totalEarning - totalExpense;
  const reports = reportsData.reports || [];

  // Format expense breakdown from expense_data
  const expenseBreakdown = {
    salary: parseFloat(expenseData.salary) || 0,
    mobileExpenses: parseFloat(expenseData.mobile_expenses) || 0,
    convence: parseFloat(expenseData.convence) || 0,
    interest: parseFloat(expenseData.interest) || 0,
    electricity: parseFloat(expenseData.electricity) || 0,
    rent: parseFloat(expenseData.rent) || 0,
    promotion: parseFloat(expenseData.promotion) || 0,
    cibil: parseFloat(expenseData.cibil) || 0,
    others: parseFloat(expenseData.others) || 0
  };

  return {
    expenseData: expenseData,
    expenseBreakdown: expenseBreakdown,
    reports: reports,
    totalExpenses: totalExpense,
    totalCollection: totalEarning,
    profitLoss: profitLoss,
    month: getMonthName(expenseData.month),
    year: expenseData.year,
    addedBy: expenseData.added_by || 'N/A'
  };
};