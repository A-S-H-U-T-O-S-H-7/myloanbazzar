'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, RefreshCw } from 'lucide-react';
import SmsTable from './SmsTable';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import SmsFormModal from './SmsFormModal';
import SmsTestModal from './SmsTestModal';
import SmsFilterModal from './SmsFilterModal';
import { smsAPI, formatSmsForUI } from '@/lib/services/SmsServices';
import { useThemeStore } from '@/lib/store/useThemeStore';

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
));

export default function ManageSms() {
  const router = useRouter();
  const isDark = useThemeStore((state) => state.theme === 'dark');
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, last_page: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  // null = closed, {} = create, { sms } = edit
  const [form, setForm] = useState(null);
  const [testSms, setTestSms] = useState(null);
  const [filterSms, setFilterSms] = useState(null);
  const [sendingIds, setSendingIds] = useState([]);

  const fetchSms = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const response = await smsAPI.getSmsList({ page: currentPage, per_page: itemsPerPage });
      if (signal?.aborted) return;
      if (response?.success === false || !Array.isArray(response?.data)) {
        throw new Error(response?.message || 'Unable to load SMS.');
      }
      setItems(response.data.map(formatSmsForUI));
      setPagination(response.pagination || { total: response.data.length, last_page: 1 });
    } catch (err) {
      if (signal?.aborted) return;
      setItems([]);
      setPagination({ total: 0, last_page: 0 });
      setError(err?.response?.data?.message || err?.message || 'Unable to load SMS.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    const controller = new AbortController();
    fetchSms(controller.signal);
    return () => controller.abort();
  }, [fetchSms, refreshKey]);

  const handlePageSizeChange = (size) => {
    setItemsPerPage(size);
    setCurrentPage(1);
  };

  const reload = useCallback(() => setRefreshKey((value) => value + 1), []);

  const handleSaved = () => {
    setForm(null);
    reload();
  };

  const handleSend = async (sms) => {
    const result = await Swal.fire({
      title: 'Send SMS',
      html: `Send <strong>${escapeHtml(sms.subject)}</strong> to the filtered customers?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#059669',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Send!',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      background: isDark ? '#1f2937' : '#ffffff',
      color: isDark ? '#f9fafb' : '#111827',
    });
    if (!result.isConfirmed) return;

    setSendingIds((ids) => [...ids, sms.id]);
    try {
      const response = await smsAPI.dispatchSms(sms.id);
      if (response?.success === false) throw new Error(response?.message);
      const total = response?.total ? ` (${response.total} customers)` : '';
      toast.success(`${response?.message || 'SMS scheduled.'}${total}`);
      reload();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to send SMS.');
    } finally {
      setSendingIds((ids) => ids.filter((id) => id !== sms.id));
    }
  };

  const closeForm = useCallback(() => setForm(null), []);
  const closeTest = useCallback(() => setTestSms(null), []);
  const closeFilter = useCallback(() => setFilterSms(null), []);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'bg-gray-900' : 'bg-neutral-300'}`}>
      <div className="p-0 md:p-4">
        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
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
              <ArrowLeft className={`h-4 w-4 sm:h-5 sm:w-5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
            </button>
            <h1
              className={`truncate bg-gradient-to-r bg-clip-text text-xl font-bold text-transparent sm:text-2xl md:text-3xl ${
                isDark ? 'from-emerald-400 to-teal-400' : 'from-emerald-600 to-teal-600'
              }`}
            >
              Send SMS ({pagination.total || 0})
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRefreshKey((value) => value + 1)}
              disabled={loading}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:rounded-xl sm:px-4 ${
                isDark ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="text-xs sm:text-sm">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setForm({})}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 font-medium text-white transition-colors hover:bg-emerald-700 sm:rounded-xl sm:px-4"
            >
              <Plus className="h-4 w-4" />
              <span className="text-xs sm:text-sm">Create SMS</span>
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <SmsTable
          items={items}
          loading={loading}
          isDark={isDark}
          currentPage={currentPage}
          totalPages={pagination.last_page || 0}
          totalItems={pagination.total || 0}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
          onEdit={(sms) => setForm({ sms })}
          sendingIds={sendingIds}
          onTest={setTestSms}
          onFilter={setFilterSms}
          onSend={handleSend}
        />
      </div>

      <SmsFormModal
        open={form !== null}
        sms={form?.sms}
        isDark={isDark}
        onClose={closeForm}
        onSaved={handleSaved}
      />
      <SmsTestModal sms={testSms} isDark={isDark} onClose={closeTest} onTested={reload} />
      <SmsFilterModal sms={filterSms} isDark={isDark} onClose={closeFilter} onFiltered={reload} />
    </div>
  );
}
