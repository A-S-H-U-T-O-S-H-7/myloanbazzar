'use client'
import { useThemeStore } from '@/lib/store/useThemeStore';

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  onPageSizeChange,
  totalItems,
  itemsPerPage,
  pageSizeOptions = [10, 20, 50, 100, 150, 200],
  className = ""
}) => { 
  const { theme } = useThemeStore();

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const getVisiblePages = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const handlePageSizeChange = (e) => {
    const newSize = parseInt(e.target.value);
    onPageSizeChange(newSize);
  };

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 p-4 ${
      theme === "dark" ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'
    } border-t ${className}`}>
      
      <div className="flex items-center gap-4">
        {/* Page size selector */}
        <div className="flex items-center gap-2">
          <label 
            htmlFor="pageSize" 
            className={`text-sm ${
              theme === "dark" ? 'text-gray-400' : 'text-gray-600'
            }`}
          >
            Show:
          </label>
          <select
            id="pageSize"
            value={itemsPerPage}
            onChange={handlePageSizeChange}
            className={`px-2 py-1.5 rounded-lg text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
              theme === "dark" 
                ? 'bg-gray-700 text-gray-200 border-gray-600' 
                : 'bg-white text-gray-700 border-gray-300'
            }`}
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        {/* Items info */}
        <div className={`text-sm ${
          theme === "dark" ? 'text-gray-400' : 'text-gray-600'
        }`}>
          {totalItems > 0 ? (
            <>
              Showing <span className="font-medium">{startItem}-{endItem}</span> of{' '}
              <span className="font-medium">{totalItems}</span> results
            </>
          ) : (
            <span className="font-medium">No results</span>
          )}
        </div>
      </div>

      {/* Pagination buttons */}
      <div className="flex items-center space-x-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1 || totalItems === 0}
          className={`px-3 py-2 cursor-pointer rounded-lg text-sm font-medium transition-colors ${
            currentPage === 1 || totalItems === 0
              ? 'cursor-not-allowed opacity-50'
              : theme === "dark"
                ? 'hover:bg-gray-700'
                : 'hover:bg-gray-200'
          } ${
            theme === "dark"
              ? 'text-gray-300 border-gray-600'
              : 'text-gray-700 border-gray-300'
          } border`}
        >
          Previous
        </button>

        {totalItems > 0 ? (
          getVisiblePages().map((page, index) => (
            <button
              key={index}
              onClick={() => typeof page === 'number' && onPageChange(page)}
              disabled={page === '...'}
              className={`px-3 py-2 cursor-pointer rounded-lg text-sm font-medium transition-colors ${
                page === currentPage
                  ? 'bg-emerald-600 text-white'
                  : page === '...'
                    ? 'cursor-default'
                    : theme === "dark"
                      ? 'text-gray-300 hover:bg-gray-700'
                      : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {page}
            </button>
          ))
        ) : (
          <span className={`px-3 py-2 text-sm ${
            theme === "dark" ? 'text-gray-500' : 'text-gray-400'
          }`}>
            -
          </span>
        )}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages || totalItems === 0}
          className={`px-3 py-2 cursor-pointer rounded-lg text-sm font-medium transition-colors ${
            currentPage === totalPages || totalItems === 0
              ? 'cursor-not-allowed opacity-50'
              : theme === "dark"
                ? 'hover:bg-gray-700'
                : 'hover:bg-gray-200'
          } ${
            theme === "dark"
              ? 'text-gray-300 border-gray-600'
              : 'text-gray-700 border-gray-300'
          } border`}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;