'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import AdvancedSearchBar from '../AdvanceSearchBar';
import DateFilter from '../DateFilter';
import AggregatorTable from './AggregatorTable';
import {
  manageAggregatorAPI,
  formatAggregatorForUI,
} from '@/lib/services/ManageAggregatorServices';
import { useThemeStore } from '@/lib/store/useThemeStore';

const searchOptions = [
  { value: 'crnno', label: 'CRN No.' },
  { value: 'name', label: 'Customer Name' },
  { value: 'phone', label: 'Phone' },
  { value: 'email', label: 'Email' },
];

export default function ManageAggregators() {
  const router = useRouter();
  const isDark = useThemeStore((state) => state.theme === 'dark');
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, last_page: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  const [search, setSearch] = useState({ field: '', term: '' });
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchAggregators = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const params = { page: currentPage, per_page: itemsPerPage };
      if (search.field && search.term) {
        params.search_by = search.field;
        params.search_value = search.term;
      }
      if (dateRange.start) params.from_date = dateRange.start;
      if (dateRange.end) params.to_date = dateRange.end;

      const response = await manageAggregatorAPI.getAggregators(params);
      if (signal?.aborted) return;
      if (response?.success === false || !Array.isArray(response?.data)) {
        throw new Error(response?.message || 'Unable to load aggregators.');
      }
      setItems(response.data.map(formatAggregatorForUI));
    setPagination(
      response.pagination || { total: response.data.length, last_page: 1 }
    );
      setExpandedId(null);
    } catch (err) {
      if (signal?.aborted) return;
      setItems([]);
      setPagination({ total: 0, last_page: 0 });
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Unable to load aggregators.'
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [currentPage, itemsPerPage, search, dateRange]);

  useEffect(() => {
    const controller = new AbortController();
    fetchAggregators(controller.signal);
    return () => controller.abort();
  }, [fetchAggregators, refreshKey]);

  const handleSearch = ({ field, term }) => {
    setCurrentPage(1);
    setSearch({ field, term });
  };

  const handleDateFilter = ({ dateRange: nextRange }) => {
    setCurrentPage(1);
    setDateRange(nextRange || { start: '', end: '' });
  };

  const handlePageSizeChange = (size) => {
    setItemsPerPage(size);
    setCurrentPage(1);
  };

  const handleToggleDetails = (id) => {
    setExpandedId((current) => (current === id ? null : id));
  };

  const activeSearchLabel = searchOptions.find(
    (option) => option.value === search.field
  )?.label;

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? 'bg-gray-900' : 'bg-neutral-300'
      }`}
    >
      <div className="p-0 md:p-4">
        <div className="mb-8">
          <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => router.back()}
                aria-label="Go back"
                className={`shrink-0 rounded-lg border p-2.5 transition-all
                  hover:scale-105 sm:rounded-xl sm:p-3 ${
                  isDark
                    ? 'border-emerald-600/30 bg-gray-800/50 hover:bg-gray-800'
                    : 'border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50'
                }`}
              >
                <ArrowLeft
                  className={`h-4 w-4 sm:h-5 sm:w-5 ${
                    isDark ? 'text-emerald-400' : 'text-emerald-600'
                  }`}
                />
              </button>
              <h1
                className={`truncate bg-gradient-to-r bg-clip-text text-xl
                  font-bold text-transparent sm:text-2xl md:text-3xl ${
                  isDark
                    ? 'from-emerald-400 to-teal-400'
                    : 'from-emerald-600 to-teal-600'
                }`}
              >
                Manage Aggregators ({pagination.total || 0})
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setRefreshKey((value) => value + 1)}
              disabled={loading}
              className={`flex items-center justify-center gap-2 rounded-lg
                px-3 py-2 font-medium transition-colors
                disabled:cursor-not-allowed disabled:opacity-50
                sm:rounded-xl sm:px-4 ${
                isDark
                  ? 'bg-gray-700 text-white hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
              />
              <span className="text-xs sm:text-sm">Refresh</span>
            </button>
          </div>
          <DateFilter
            isDark={isDark}
            onFilterChange={handleDateFilter}
            dateField="created_at"
            showSourceFilter={false}
          />
          <div className="mb-6 mt-5 md:grid md:grid-cols-2">
            <AdvancedSearchBar
              searchOptions={searchOptions}
              onSearch={handleSearch}
              isDark={isDark}
              placeholder="Search aggregators..."
            />
          </div>
          {(search.term || dateRange.start || dateRange.end) && (
            <div
              className={`mb-4 rounded-lg border p-4 ${
                isDark
                  ? 'border-emerald-600/30 bg-gray-800/50'
                  : 'border-emerald-200 bg-emerald-50/50'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span
                  className={`font-medium ${
                    isDark ? 'text-emerald-400' : 'text-emerald-600'
                  }`}
                >
                  Active Filters:
                </span>
                {search.term && (
                  <span
                    className={`rounded-full px-3 py-1 ${
                      isDark
                        ? 'bg-emerald-900/30 text-emerald-300'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {activeSearchLabel}: {search.term}
                  </span>
                )}
                {dateRange.start && (
                  <span
                    className={`rounded-full px-3 py-1 ${
                      isDark
                        ? 'bg-emerald-900/30 text-emerald-300'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    From: {dateRange.start}
                  </span>
                )}
                {dateRange.end && (
                  <span
                    className={`rounded-full px-3 py-1 ${
                      isDark
                        ? 'bg-emerald-900/30 text-emerald-300'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    To: {dateRange.end}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}
        <AggregatorTable
          items={items}
          loading={loading}
          isDark={isDark}
          currentPage={currentPage}
          totalPages={pagination.last_page || 0}
          totalItems={pagination.total || 0}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
          expandedId={expandedId}
          onToggle={handleToggleDetails}
        />
      </div>
    </div>
  );
}
