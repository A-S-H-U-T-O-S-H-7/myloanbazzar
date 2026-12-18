import { FileText } from 'lucide-react';
import Pagination from '../Pagination';
import CibilRow from './CibilRow';

const headers = [
  { label: 'SR. No', width: '85px' },
  { label: 'Equifax ID', width: '110px' },
  { label: 'Application ID', width: '120px' },
  { label: 'Customer Name', width: '180px' },
  { label: 'Email', width: '220px' },
  { label: 'Phone No.', width: '120px' },
  { label: 'Application Status', width: '150px' },
  { label: 'Report Generated At', width: '180px' },
  { label: 'Report', width: '100px' },
];

export default function CibilTable({
  reports,
  loading,
  isDark,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onPageSizeChange,
}) {
  const headerStyle = `border-r px-2 py-3 text-center text-sm font-bold ${
    isDark ? 'border-gray-600/80 text-gray-100' : 'border-gray-300/80 text-gray-700'
  }`;

  return (
    <div className={`overflow-hidden rounded-2xl border-2 shadow-2xl ${
      isDark
        ? 'border-emerald-600/50 bg-gray-800 shadow-emerald-900/20'
        : 'border-emerald-300 bg-white shadow-emerald-500/10'
    }`}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1200px]">
          <thead className={`border-b-2 ${
            isDark
              ? 'border-emerald-600/50 bg-gradient-to-r from-gray-900 to-gray-800'
              : 'border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50'
          }`}>
            <tr>
              {headers.map(({ label, width }) => (
                <th key={label} scope="col" className={headerStyle} style={{ minWidth: width }}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {reports.map((report, index) => (
              <CibilRow
                key={report.equifax_id ?? `${report.application_id}-${index}`}
                report={report}
                index={(currentPage - 1) * itemsPerPage + index + 1}
                rowIndex={index}
                isDark={isDark}
              />
            ))}
          </tbody>
        </table>
      </div>
      {loading && (
        <p role="status" className={`py-12 text-center text-sm ${
          isDark ? 'text-gray-400' : 'text-gray-500'
        }`}>
          Loading CIBIL reports...
        </p>
      )}
      {!loading && reports.length === 0 && (
        <div className={`flex flex-col items-center gap-3 py-12 text-center ${
          isDark ? 'text-gray-400' : 'text-gray-500'
        }`}>
          <FileText className="h-16 w-16 opacity-50" />
          <p className="text-lg font-medium">No CIBIL reports found</p>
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
