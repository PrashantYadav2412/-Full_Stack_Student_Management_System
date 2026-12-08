import { ArrowDown, ArrowUp, ArrowUpDown, Eye, Pencil, Plus, Trash2, Users } from 'lucide-react';

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Active':
      return 'status-badge status-badge--active';
    case 'Probation':
      return 'status-badge status-badge--probation';
    case 'On Leave':
      return 'status-badge status-badge--on-leave';
    case 'Graduated':
      return 'status-badge status-badge--graduated';
    default:
      return 'status-badge';
  }
}

function SortHeaderButton({ column, label, sortBy, sortOrder, onSortColumn }) {
  const isSorted = sortBy === column;
  return (
    <button
      type="button"
      className="sort-btn"
      onClick={() => onSortColumn(column)}
      aria-label={`Sort by ${label}`}
    >
      <span>{label}</span>
      {isSorted ? (
        sortOrder === 'ASC' ? (
          <ArrowUp size={14} aria-hidden="true" />
        ) : (
          <ArrowDown size={14} aria-hidden="true" />
        )
      ) : (
        <ArrowUpDown size={14} aria-hidden="true" />
      )}
    </button>
  );
}

export function StudentTable({
  students,
  loading,
  total,
  sortBy,
  sortOrder,
  onSortColumn,
  onView,
  onEdit,
  onDelete,
  onAddStudent,
  hasActiveFilters,
  onResetFilters,
}) {
  if (loading && students.length === 0) {
    return (
      <div className="table-empty" role="status" aria-live="polite">
        <Users size={36} aria-hidden="true" />
        <h3>Loading student directory...</h3>
        <p>Fetching records from the database.</p>
      </div>
    );
  }

  if (!loading && students.length === 0) {
    return (
      <div className="table-empty">
        <Users size={36} aria-hidden="true" />
        <h3>{hasActiveFilters ? 'No matching students found' : 'No students enrolled yet'}</h3>
        <p>
          {hasActiveFilters
            ? 'Try adjusting your search query, department, or status filter.'
            : 'Add your first student record to start managing academic profiles.'}
        </p>
        {hasActiveFilters ? (
          <button type="button" className="btn" onClick={onResetFilters}>
            Clear filters
          </button>
        ) : (
          <button type="button" className="btn btn--primary" onClick={onAddStudent}>
            <Plus size={16} aria-hidden="true" />
            <span>Add First Student</span>
          </button>
        )}
      </div>
    );
  }

  const getAriaSort = (column) => {
    if (sortBy !== column) return 'none';
    return sortOrder === 'ASC' ? 'ascending' : 'descending';
  };

  return (
    <div tabIndex={0} role="region" aria-labelledby="student-table-caption" className="table-wrapper">
      <table className="student-table">
        <caption id="student-table-caption">
          Student directory — showing {students.length} of {total} matching record{total === 1 ? '' : 's'}
        </caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={getAriaSort('full_name')}>
              <SortHeaderButton
                column="full_name"
                label="Student"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSortColumn={onSortColumn}
              />
            </th>
            <th scope="col" aria-sort={getAriaSort('student_code')}>
              <SortHeaderButton
                column="student_code"
                label="Student ID"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSortColumn={onSortColumn}
              />
            </th>
            <th scope="col" aria-sort={getAriaSort('department')}>
              <SortHeaderButton
                column="department"
                label="Department"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSortColumn={onSortColumn}
              />
            </th>
            <th scope="col" aria-sort={getAriaSort('semester')}>
              <SortHeaderButton
                column="semester"
                label="Sem"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSortColumn={onSortColumn}
              />
            </th>
            <th scope="col" aria-sort={getAriaSort('gpa')}>
              <SortHeaderButton
                column="gpa"
                label="GPA"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSortColumn={onSortColumn}
              />
            </th>
            <th scope="col" aria-sort={getAriaSort('attendance_pct')}>
              <SortHeaderButton
                column="attendance_pct"
                label="Attendance"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSortColumn={onSortColumn}
              />
            </th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <th scope="row">
                <div className="student-primary">
                  <span className="student-primary__name">{student.full_name}</span>
                  <span className="student-primary__email">{student.email}</span>
                </div>
              </th>
              <td className="mono-code">{student.student_code}</td>
              <td>{student.department}</td>
              <td className="numeric-cell">Sem {student.semester}</td>
              <td className="numeric-cell">{Number(student.gpa).toFixed(2)}</td>
              <td className="numeric-cell">{Number(student.attendance_pct).toFixed(1)}%</td>
              <td>
                <span className={getStatusBadgeClass(student.status)}>{student.status}</span>
              </td>
              <td>
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon"
                    onClick={() => onView(student)}
                    aria-label={`View profile for ${student.full_name}`}
                    title="View details"
                  >
                    <Eye size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon"
                    onClick={() => onEdit(student)}
                    aria-label={`Edit ${student.full_name}`}
                    title="Edit student"
                  >
                    <Pencil size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon btn--danger-text"
                    onClick={() => onDelete(student)}
                    aria-label={`Delete ${student.full_name}`}
                    title="Delete student"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
