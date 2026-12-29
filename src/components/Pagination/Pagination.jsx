import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Build a compact list of page numbers and ellipsis markers so large
 * catalogs render cleanly without horizontal overflow.
 */
export function getPaginationItems(currentPage, totalPages, compact = false) {
  const safeTotal = Math.max(1, Number(totalPages) || 1);
  const safeCurrent = Math.min(Math.max(1, Number(currentPage) || 1), safeTotal);

  if (compact) {
    if (safeTotal <= 5) {
      return Array.from({ length: safeTotal }, (_, i) => i + 1);
    }
    if (safeCurrent <= 2) {
      return [1, 2, 3, 'ellipsis-end', safeTotal];
    }
    if (safeCurrent >= safeTotal - 1) {
      return [1, 'ellipsis-start', safeTotal - 2, safeTotal - 1, safeTotal];
    }
    return [1, 'ellipsis-start', safeCurrent, 'ellipsis-end', safeTotal];
  }

  if (safeTotal <= 9) {
    return Array.from({ length: safeTotal }, (_, i) => i + 1);
  }

  if (safeCurrent <= 3) {
    const startPages = safeCurrent === 3 ? [1, 2, 3, 4] : [1, 2, 3];
    return [...startPages, 'ellipsis-end', safeTotal - 2, safeTotal - 1, safeTotal];
  }

  if (safeCurrent >= safeTotal - 2) {
    const endPages =
      safeCurrent === safeTotal - 2
        ? [safeTotal - 3, safeTotal - 2, safeTotal - 1, safeTotal]
        : [safeTotal - 2, safeTotal - 1, safeTotal];
    return [1, 2, 3, 'ellipsis-start', ...endPages];
  }

  const items = [1];
  const leftSibling = Math.max(2, safeCurrent - 1);
  const rightSibling = Math.min(safeTotal - 1, safeCurrent + 1);

  if (leftSibling > 3) {
    items.push('ellipsis-start');
  } else if (leftSibling === 3) {
    items.push(2);
  }

  for (let p = leftSibling; p <= rightSibling; p += 1) {
    items.push(p);
  }

  if (rightSibling < safeTotal - 2) {
    items.push('ellipsis-end');
  } else if (rightSibling === safeTotal - 2) {
    items.push(safeTotal - 1);
  }

  items.push(safeTotal);
  return items;
}

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const desktopItems = getPaginationItems(currentPage, totalPages, false);
  const mobileItems = getPaginationItems(currentPage, totalPages, true);

  const handleSelect = (pageNum) => {
    if (pageNum < 1 || pageNum > totalPages || pageNum === currentPage) return;
    onPageChange(pageNum);
  };

  const renderPageItems = (items) =>
    items.map((item) => {
      if (typeof item !== 'number') {
        return (
          <span
            key={item}
            aria-hidden="true"
            className="min-w-[28px] h-9 px-1 inline-flex items-center justify-center text-[13px] font-semibold text-gray-400 select-none shrink-0"
          >
            &hellip;
          </span>
        );
      }

      const isActive = item === currentPage;
      return (
        <button
          key={item}
          type="button"
          onClick={() => handleSelect(item)}
          aria-label={`Page ${item}`}
          aria-current={isActive ? 'page' : undefined}
          className={`min-w-[36px] sm:min-w-[40px] h-9 sm:h-10 px-2.5 rounded-lg text-[13px] font-semibold inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            isActive
              ? 'bg-[#154377] border border-[#154377] text-white shadow-xs'
              : 'border border-gray-200 bg-white text-gray-700 hover:border-[#FF4800] hover:text-[#FF4800]'
          }`}
        >
          {item}
        </button>
      );
    });

  return (
    <nav
      aria-label="Product catalog pagination"
      className="mt-8 pt-6 border-t border-gray-100 w-full max-w-full overflow-hidden"
    >
      <div className="flex items-center justify-center gap-1.5 sm:gap-2">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => handleSelect(currentPage - 1)}
          aria-label="Previous page"
          className={`h-9 sm:h-10 px-2.5 sm:px-4 rounded-lg border text-[12.5px] sm:text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors ${
            currentPage <= 1
              ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
              : 'border-gray-200 bg-white text-gray-700 hover:border-[#FF4800] hover:text-[#FF4800] cursor-pointer'
          }`}
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {/* Desktop / Tablet pagination window */}
        <div className="hidden sm:flex items-center gap-1.5 flex-wrap justify-center">
          {renderPageItems(desktopItems)}
        </div>

        {/* Mobile compact pagination window */}
        <div className="flex sm:hidden items-center gap-1 justify-center">
          {renderPageItems(mobileItems)}
        </div>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => handleSelect(currentPage + 1)}
          aria-label="Next page"
          className={`h-9 sm:h-10 px-2.5 sm:px-4 rounded-lg border text-[12.5px] sm:text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors ${
            currentPage >= totalPages
              ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
              : 'border-gray-200 bg-white text-gray-700 hover:border-[#FF4800] hover:text-[#FF4800] cursor-pointer'
          }`}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </nav>
  );
}
