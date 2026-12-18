import { Filter, FlaskConical, MessageSquare, Pencil, Send } from 'lucide-react';
import Pagination from '../Pagination';

const display = (value) =>
  value === null || value === undefined || value === '' ? '—' : value;

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
};

function Status({ value, isDark }) {
  const normalized = String(value || '').toUpperCase();
  let colors = isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600';

  if (['SENT', 'COMPLETED', 'SUCCESS'].includes(normalized)) {
    colors = isDark ? 'bg-emerald-900/40 text-emerald-300' : 'bg-emerald-100 text-emerald-800';
  } else if (['FILTER', 'DISPATCH'].includes(normalized)) {
    colors = isDark ? 'bg-sky-900/40 text-sky-300' : 'bg-sky-100 text-sky-800';
  } else if (['PENDING', 'PROCESSING'].includes(normalized)) {
    colors = isDark ? 'bg-amber-900/40 text-amber-300' : 'bg-amber-100 text-amber-800';
  } else if (['FAILED', 'ERROR'].includes(normalized)) {
    colors = isDark ? 'bg-red-900/40 text-red-300' : 'bg-red-100 text-red-800';
  }

  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${colors}`}>
      {display(value)}
    </span>
  );
}

export default function SmsTable({
  items,
  loading,
  isDark,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onPageSizeChange,
  onEdit,
  sendingIds,
  onTest,
  onFilter,
  onSend,
}) {
  const actionButton = (enabled) => `inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
    enabled ? 'cursor-pointer' : 'cursor-not-allowed opacity-40'
  } ${
    isDark
      ? 'border-emerald-600/50 bg-gray-700 text-emerald-300 enabled:hover:bg-gray-600'
      : 'border-emerald-300 bg-emerald-50 text-emerald-700 enabled:hover:bg-emerald-100'
  }`;
  const headerStyle = `border-r px-2 py-3 text-center text-sm font-bold ${
    isDark ? 'border-gray-600/80 text-gray-100' : 'border-gray-300/80 text-gray-700'
  }`;
  const cell = `border-r px-2 py-4 text-center text-sm ${
    isDark ? 'border-gray-600/80 text-gray-100' : 'border-gray-400/60 text-black'
  }`;
  const headers = [
    { label: 'SR. No', width: '80px' },
    { label: 'Subject', width: '180px' },
    { label: 'Message', width: '380px' },
    { label: 'Status', width: '110px' },
    { label: 'Live', width: '80px' },
    { label: 'Delivery', width: '150px' },
    { label: 'Created By', width: '160px' },
    { label: 'Created At', width: '170px' },
    { label: 'Action', width: '330px' },
  ];

  return (
    <div
      className={`overflow-hidden rounded-2xl border-2 shadow-2xl ${
        isDark
          ? 'border-emerald-600/50 bg-gray-800 shadow-emerald-900/20'
          : 'border-emerald-300 bg-white shadow-emerald-500/10'
      }`}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-max" style={{ minWidth: '1000px' }}>
          <thead
            className={`border-b-2 ${
              isDark
                ? 'border-emerald-600/50 bg-gradient-to-r from-gray-900 to-gray-800'
                : 'border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50'
            }`}
          >
            <tr>
              {headers.map(({ label, width }) => (
                <th key={label} scope="col" className={headerStyle} style={{ minWidth: width }}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!loading && items.map((item, index) => {
              const isSending = sendingIds.includes(item.id);
              const canTest = item.canTest && !isSending;
              const canFilter = item.canFilter && !isSending;
              const canSend = item.canSend && !isSending;
              const rowBg = index % 2 === 0
                ? isDark ? 'bg-gray-700/30' : 'bg-neutral-200'
                : isDark ? 'bg-gray-800/30' : 'bg-neutral-200/60';
              return (
                <tr
                  key={item.id}
                  className={`border-b transition-all duration-200 hover:shadow-lg ${rowBg} ${
                    isDark ? 'border-emerald-700 hover:bg-gray-700/50' : 'border-emerald-300 hover:bg-neutral-300/70'
                  }`}
                >
                  <td className={cell}>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                  <td className={`${cell} font-semibold`}>{display(item.subject)}</td>
                  <td className={`${cell} max-w-[420px] text-left`}>
                    <p className="line-clamp-4 whitespace-pre-wrap break-words" title={item.message}>
                      {display(item.message)}
                    </p>
                  </td>
                  <td className={cell}><Status value={item.status} isDark={isDark} /></td>
                  <td className={cell}>{item.isLive ? 'Yes' : 'No'}</td>
                  <td className={`${cell} whitespace-nowrap text-xs`}>
                    <p>Total: <strong>{item.total_count ?? 0}</strong></p>
                    <p className="text-emerald-600">Success: <strong>{item.total_success ?? 0}</strong></p>
                    <p className="text-red-500">Failed: <strong>{item.total_failed ?? 0}</strong></p>
                  </td>
                  <td className={cell}>{display(item.createdBy)}</td>
                  <td className={cell}>{formatDate(item.created_at)}</td>
                  <td className={cell}>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        disabled={isSending}
                        aria-label={`Edit SMS ${item.subject}`}
                        className={actionButton(!isSending)}
                      >
                        <Pencil size={13} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onTest(item)}
                        disabled={!canTest}
                        title={item.canTest ? undefined : 'Available when status is PENDING'}
                        className={actionButton(canTest)}
                      >
                        <FlaskConical size={13} /> Test
                      </button>
                      <button
                        type="button"
                        onClick={() => onFilter(item)}
                        disabled={!canFilter}
                        title={item.canFilter ? undefined : 'Available when status is FILTER'}
                        className={actionButton(canFilter)}
                      >
                        <Filter size={13} /> Filter
                      </button>
                      <button
                        type="button"
                        onClick={() => onSend(item)}
                        disabled={!canSend}
                        title={item.canSend ? undefined : 'Available when status is DISPATCH'}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white transition-colors ${
                          canSend ? 'cursor-pointer bg-emerald-600 hover:bg-emerald-700' : 'cursor-not-allowed bg-emerald-600 opacity-40'
                        }`}
                      >
                        <Send size={13} /> {isSending ? 'Sending...' : 'Send'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {loading && (
        <p role="status" className={`py-12 text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Loading SMS...
        </p>
      )}
      {!loading && items.length === 0 && (
        <div className={`flex flex-col items-center gap-3 py-12 text-center ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          <MessageSquare className="h-16 w-16 opacity-50" />
          <p className="text-lg font-medium">No SMS found</p>
          <p className="text-sm">Create one with the &quot;Create SMS&quot; button</p>
        </div>
      )}
      {totalPages > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          pageSizeOptions={[10, 15, 20, 50, 100]}
        />
      )}
    </div>
  );
}
