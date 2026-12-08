import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({ pagination, onPageChange, onLimitChange }) {
  const { page, limit, total, totalPages } = pagination;
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);

  return (
    <div className="pagination-bar">
      <div>
        Showing <strong>{start}</strong>–<strong>{end}</strong> of <strong>{total}</strong> students
      </div>

      <div className="pagination-controls">
        <label htmlFor="page-size" className="visually-hidden">
          Rows per page
        </label>
        <select
          id="page-size"
          value={limit}
          onChange={(e) => onLimitChange(Number(e.target.value))}
          style={{ width: 'auto', minHeight: '38px', padding: '0.35rem 0.6rem' }}
        >
          <option value={8}>8 / page</option>
          <option value={15}>15 / page</option>
          <option value={25}>25 / page</option>
          <option value={50}>50 / page</option>
        </select>

        <button
          type="button"
          className="btn"
          style={{ minHeight: '38px', padding: '0.35rem 0.75rem' }}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span>Prev</span>
        </button>

        <span aria-live="polite" style={{ paddingInline: '0.35rem' }}>
          Page {page} of {totalPages}
        </span>

        <button
          type="button"
          className="btn"
          style={{ minHeight: '38px', padding: '0.35rem 0.75rem' }}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <span>Next</span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
