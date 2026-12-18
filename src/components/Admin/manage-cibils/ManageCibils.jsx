'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import CibilTable from './CibilTable';
import { manageCibilAPI } from '@/lib/services/ManageCibilServices';
import { useThemeStore } from '@/lib/store/useThemeStore';

export default function ManageCibils() {
  const router = useRouter();
  const isDark = useThemeStore((state) => state.theme === 'dark');
  const [reports, setReports] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, last_page: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadReports() {
      setLoading(true);
      setError('');

      try {
        const response = await manageCibilAPI.getReports(
          { page: currentPage, per_page: itemsPerPage },
          controller.signal
        );
        if (controller.signal.aborted) return;
        if (response?.success === false || !Array.isArray(response?.data)) {
          throw new Error(response?.message || 'Unable to load CIBIL reports.');
        }

        setReports(response.data);
        setPagination(response.pagination || {
          total: response.data.length,
          last_page: response.data.length ? 1 : 0,
        });
      } catch (requestError) {
        if (controller.signal.aborted) return;
        setReports([]);
        setPagination({ total: 0, last_page: 0 });
        setError(
          requestError?.response?.data?.message ||
          requestError?.message ||
          'Unable to load CIBIL reports.'
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadReports();
    return () => controller.abort();
  }, [currentPage, itemsPerPage, refreshKey]);

  function handlePageSizeChange(size) {
    setItemsPerPage(size);
    setCurrentPage(1);
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark ? 'bg-gray-900' : 'bg-neutral-300'
    }`}>
      <div className="p-0 md:p-4">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Go back"
              className={`shrink-0 rounded-lg border p-2.5 transition-all hover:scale-105 sm:rounded-xl sm:p-3 ${
                isDark
                  ? 'border-emerald-600/30 bg-gray-800/50 hover:bg-gray-800'
                  : 'border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50'
              }`}
            >
              <ArrowLeft className={`h-4 w-4 sm:h-5 sm:w-5 ${
                isDark ? 'text-emerald-400' : 'text-emerald-600'
              }`} />
            </button>
            <h1 className={`truncate bg-gradient-to-r bg-clip-text text-xl font-bold text-transparent sm:text-2xl md:text-3xl ${
              isDark
                ? 'from-emerald-400 to-teal-400'
                : 'from-emerald-600 to-teal-600'
            }`}>
              Manage Cibils ({pagination.total || 0})
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
            disabled={loading}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:rounded-xl sm:px-4 ${
              isDark
                ? 'bg-gray-700 text-white hover:bg-gray-600'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="text-xs sm:text-sm">Refresh</span>
          </button>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <CibilTable
          reports={reports}
          loading={loading}
          isDark={isDark}
          currentPage={currentPage}
          totalPages={pagination.last_page || 0}
          totalItems={pagination.total || 0}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>
    </div>
  );
}
