import { RotateCcw, Search } from 'lucide-react';
import { DEPARTMENT_OPTIONS, SORT_OPTIONS, STATUS_OPTIONS } from '../utils/constants.js';

export function SearchFilterBar({
  filters,
  availableDepartments,
  onSearchChange,
  onFilterChange,
  onSortChange,
  onReset,
  searchInputRef,
}) {
  const departments = Array.from(new Set([...DEPARTMENT_OPTIONS, ...availableDepartments])).sort();
  const hasActiveFilters =
    filters.search !== '' ||
    filters.department !== 'all' ||
    filters.status !== 'all' ||
    `${filters.sortBy}:${filters.sortOrder}` !== 'created_at:DESC';

  const handleSubmit = (event) => {
    event.preventDefault();
  };

  return (
    <div className="search-toolbar">
      <search>
        <form className="search-form" onSubmit={handleSubmit} aria-label="Search and filter students">
          <div className="control-group">
            <label htmlFor="student-search">Search students</label>
            <div className="control-input-wrap">
              <Search size={16} className="control-input-icon" aria-hidden="true" />
              <input
                ref={searchInputRef}
                id="student-search"
                name="search"
                type="search"
                className="has-leading-icon"
                placeholder="Search name, ID, email, or department..."
                value={filters.search}
                onChange={(e) => onSearchChange(e.target.value)}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
              />
            </div>
          </div>

          <div className="control-group">
            <label htmlFor="filter-department">Department</label>
            <select
              id="filter-department"
              name="department"
              value={filters.department}
              onChange={(e) => onFilterChange('department', e.target.value)}
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="filter-status">Status</label>
            <select
              id="filter-status"
              name="status"
              value={filters.status}
              onChange={(e) => onFilterChange('status', e.target.value)}
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="sort-students">Sort by</label>
            <select
              id="sort-students"
              name="sort"
              value={`${filters.sortBy}:${filters.sortOrder}`}
              onChange={(e) => onSortChange(e.target.value)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="search-actions">
            <button
              type="button"
              className="btn"
              onClick={onReset}
              disabled={!hasActiveFilters}
              title="Reset search and filters"
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </form>
      </search>
    </div>
  );
}
