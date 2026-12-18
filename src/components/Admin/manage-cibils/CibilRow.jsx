import CibilScoreDocument from '../documents/CibilScoreDocument';
import { getStatusName } from '@/utils/applicationStatus';

const display = (value) =>
  value === null || value === undefined || value === '' ? '—' : value;

function formatDate(value) {
  if (!value) return '—';

  // The API returns a date and time without a timezone. Keep the displayed
  // time in the same timezone as the API instead of converting it implicitly.
  const [datePart, timePart] = String(value).split(' ');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) return value;
  const [year, month, day] = datePart.split('-');
  return `${day}/${month}/${year}${timePart ? ` ${timePart}` : ''}`;
}

export default function CibilRow({ report, index, rowIndex, isDark }) {
  const cell = `border-r px-2 py-4 text-center text-sm ${
    isDark ? 'border-gray-600/80 text-gray-100' : 'border-gray-400/60 text-black'
  }`;
  const rowColor = rowIndex % 2 === 0
    ? isDark ? 'bg-gray-700/30' : 'bg-neutral-200'
    : isDark ? 'bg-gray-800/30' : 'bg-neutral-200/60';
  const name = [report.first_name, report.last_name].filter(Boolean).join(' ');
  const status = getStatusName(report.application_status);

  return (
    <tr className={`border-b transition-all duration-200 hover:shadow-lg ${rowColor} ${
      isDark
        ? 'border-emerald-700 hover:bg-gray-700/50'
        : 'border-emerald-300 hover:bg-neutral-300/70'
    }`}>
      <td className={cell}>{index}</td>
      <td className={cell}>{display(report.equifax_id)}</td>
      <td className={cell}>{display(report.application_id)}</td>
      <td className={cell}>{display(name)}</td>
      <td className={cell}>{display(report.email)}</td>
      <td className={cell}>{display(report.mobile)}</td>
      <td className={cell}>
        <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
          isDark ? 'bg-emerald-900/40 text-emerald-300' : 'bg-emerald-100 text-emerald-800'
        }`}>
          {display(status)}
        </span>
      </td>
      <td className={cell}>{formatDate(report.report_generated_at)}</td>
      <td className={cell}>
        <div className="flex items-center justify-center">
          <CibilScoreDocument
            fileName={report.cibil_score_report}
            hasDoc={Boolean(report.cibil_score_report)}
            applicationId={report.application_id}
            isDark={isDark}
          />
        </div>
      </td>
    </tr>
  );
}
