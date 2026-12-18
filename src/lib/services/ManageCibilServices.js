import api from '@/utils/axiosInstance';

export const manageCibilAPI = {
  getReports: (params = {}, signal) =>
    api.get('/crm/equifax/manage', {
      params,
      signal,
      headers: { Accept: 'application/json' },
    }),
  generateReport: (applicationId) =>
    api.get(`/crm/equifax/report/${encodeURIComponent(applicationId)}`, {
      headers: { Accept: 'text' },
    }),
};
