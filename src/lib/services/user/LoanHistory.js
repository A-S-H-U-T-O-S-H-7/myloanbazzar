import { userRequest } from '@/utils/userAxiosInstance';

// The customer is authenticated by the HttpOnly cookie session (CRM staff viewing a profile:
// their view token is added by userRequest). `token` is no longer used; kept for callers.
export const fetchLoanHistory = async (token) => {
  try {
    const response = await userRequest({ method: 'GET', url: '/user/loans/history' });

    if (!response.ok) {
      throw new Error(`Failed to fetch loan history: ${response.status}`);
    }

    return response.data;
  } catch (error) {
    console.error('Error fetching loan history:', error);
    throw error;
  }
};
