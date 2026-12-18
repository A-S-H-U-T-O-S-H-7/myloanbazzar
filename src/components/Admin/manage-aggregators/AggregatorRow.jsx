import { Fragment, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { manageAggregatorAPI } from '@/lib/services/ManageAggregatorServices';
import AADataModal from './AADataModal';

const display = (value) =>
  value === null || value === undefined || value === '' ? '—' : value;

const formatDate = (value) => {
  if (!value) return '—';

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
};

const detailHeaders = [
  'Request ID',
  'Fair Use ID',
  'Purpose Code',
  'Consent Status',
  'Consent Handle',
  'Message',
  'Created At',
  'Data',
];

// Field names differ between consent records, so fall back to the alternates.
const getFetchPayload = (item, status) => ({
  fair_use_id: status.fair_use_id,
  consent_id: status.consent_id ?? status.consent_handle,
  txn_id: status.txn_id ?? status.request_id,
  user_id: item.application?.user_id ?? item.application?.user?.id ?? item.user_id,
});

function Status({ value, isDark }) {
  const normalized = String(value || '').toUpperCase();
  let colors = isDark
    ? 'bg-gray-700 text-gray-300'
    : 'bg-gray-100 text-gray-600';

  if (['READY', 'ACTIVE', 'FULL_DATA', 'SUCCESS'].includes(normalized)) {
    colors = isDark
      ? 'bg-emerald-900/40 text-emerald-300'
      : 'bg-emerald-100 text-emerald-800';
  } else if (['PENDING', 'PROCESSING'].includes(normalized)) {
    colors = isDark
      ? 'bg-amber-900/40 text-amber-300'
      : 'bg-amber-100 text-amber-800';
  } else if (['FAILED', 'REJECTED', 'DENIED', 'ERROR'].includes(normalized)) {
    colors = isDark
      ? 'bg-red-900/40 text-red-300'
      : 'bg-red-100 text-red-800';
  }

  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${colors}`}>
      {display(value)}
    </span>
  );
}

export default function AggregatorRow({
  item,
  index,
  rowIndex,
  isDark,
  expanded,
  onToggle,
}) {
  const [fetchingIds, setFetchingIds] = useState([]);
  const [statement, setStatement] = useState(null);

  const handleFetchData = async (status) => {
    const payload = getFetchPayload(item, status);
    const missing = Object.keys(payload).filter((key) => !payload[key]);
    if (missing.length) {
      toast.error(`Cannot fetch data: missing ${missing.join(', ')}.`);
      return;
    }

    setFetchingIds((ids) => [...ids, status.id]);
    try {
      const response = await manageAggregatorAPI.fetchAggregatorData(payload);
      const report = response?.data?.data ?? response?.data;
      if (response?.success === false || !report) {
        throw new Error(response?.message || 'No aggregator data was returned.');
      }
      setStatement(report);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to fetch aggregator data.');
    } finally {
      setFetchingIds((ids) => ids.filter((id) => id !== status.id));
    }
  };

  const cell = `border-r px-2 py-4 text-center text-sm ${
    isDark
      ? 'border-gray-600/80 text-gray-100'
      : 'border-gray-400/60 text-black'
  }`;
  const detailCell = `border-r px-2 py-2 text-center ${
    isDark ? 'border-sky-700/70' : 'border-sky-200'
  }`;

  // Match the normal row striping and hover colors in CompletedRow.
  const normalRowBg = rowIndex % 2 === 0
    ? isDark ? 'bg-gray-700/30' : 'bg-neutral-200'
    : isDark ? 'bg-gray-800/30' : 'bg-neutral-200/60';
  const normalHoverBg = isDark
    ? 'hover:bg-gray-700/50'
    : 'hover:bg-neutral-300/70';

  return (
    <Fragment>
      <tr
        className={`border-b transition-all duration-200 hover:shadow-lg ${normalRowBg} ${normalHoverBg} ${
          isDark ? 'border-emerald-700' : 'border-emerald-300'
        }`}
      >
        <td className={cell}>{index}</td>
        <td className={cell}>{display(item.id)}</td>
        <td className={cell}>{display(item.application_id)}</td>
        <td className={cell}>{display(item.crnNo)}</td>
        <td className={cell}>{display(item.customerName)}</td>
        <td className={cell}>{display(item.phone)}</td>
        <td className={cell}>
          <Status value={item.consent_status} isDark={isDark} />
        </td>
        <td className={cell}>
          <Status value={item.status} isDark={isDark} />
        </td>
        <td className={cell}>{formatDate(item.created_at)}</td>
        <td className={cell}>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-label={`${expanded ? 'Hide' : 'View'} details for aggregator ${item.id}`}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg
              border px-3 py-1.5 text-xs font-semibold transition-colors ${
              isDark
                ? 'border-emerald-600/50 bg-gray-700 text-emerald-300 hover:bg-gray-600'
                : 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            {expanded ? 'Hide Details' : 'View Details'}
            {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
          </button>
        </td>
      </tr>

      {expanded && (
        <tr
          className={`border-b ${
            isDark
              ? 'border-sky-700 bg-sky-950/40 text-gray-100'
              : 'border-sky-200 bg-sky-100 text-gray-800'
          }`}
        >
          <td colSpan={10} className="p-4">
            <div className="mb-4 grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3">
              <p><strong>Email:</strong> {display(item.email)}</p>
              <p>
                <strong>Multi consent UUID:</strong>{' '}
                <span className="break-all">
                  {display(item.multi_consent_uuid)}
                </span>
              </p>
              <p><strong>Message:</strong> {display(item.message)}</p>
            </div>

            <h2
              className={`mb-2 text-sm font-bold ${
                isDark ? 'text-sky-300' : 'text-sky-800'
              }`}
            >
              Individual Consent Statuses
            </h2>

            {item.aggregatorStatuses.length ? (
              <div
                className={`overflow-x-auto rounded-lg border ${
                  isDark ? 'border-sky-700' : 'border-sky-200'
                }`}
              >
                <table className="w-full min-w-[1000px] text-sm">
                  <thead
                    className={
                      isDark
                        ? 'bg-sky-900 text-sky-100'
                        : 'bg-sky-200 text-sky-900'
                    }
                  >
                    <tr>
                      {detailHeaders.map((label) => (
                        <th key={label} scope="col" className={detailCell}>
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {item.aggregatorStatuses.map((status) => (
                      <tr
                        key={status.id}
                        className={
                          isDark
                            ? 'border-t border-sky-700'
                            : 'border-t border-sky-200'
                        }
                      >
                        <td className={detailCell}>{display(status.request_id)}</td>
                        <td className={detailCell}>{display(status.fair_use_id)}</td>
                        <td className={detailCell}>{display(status.purpose_code)}</td>
                        <td className={detailCell}>
                          <Status value={status.consent_status} isDark={isDark} />
                        </td>
                        <td className={`${detailCell} break-all`}>
                          {display(status.consent_handle)}
                        </td>
                        <td className={detailCell}>{display(status.message)}</td>
                        <td className={detailCell}>{formatDate(status.created_at)}</td>
                        <td className={detailCell}>
                          {status.fair_use_id === 'CT001' ? '—' : (
                          <button
                            type="button"
                            onClick={() => handleFetchData(status)}
                            disabled={fetchingIds.includes(status.id)}
                            className={`cursor-pointer whitespace-nowrap rounded border px-3 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                              isDark
                                ? 'border-sky-700 bg-sky-900/50 text-sky-200 hover:bg-sky-800'
                                : 'border-sky-300 bg-white text-sky-800 hover:bg-sky-50'
                            }`}
                          >
                            {fetchingIds.includes(status.id) ? 'Fetching...' : 'Fetch Data'}
                          </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm">No individual consent statuses available.</p>
            )}
          </td>
        </tr>
      )}

      <AADataModal
        data={statement}
        title={`${display(item.customerName)} · Application ${display(item.application_id)}`}
        isDark={isDark}
        onClose={() => setStatement(null)}
      />
    </Fragment>
  );
}
