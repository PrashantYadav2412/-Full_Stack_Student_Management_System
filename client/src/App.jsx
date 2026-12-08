import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { studentsApi } from './api/studentsApi.js';
import { DeleteConfirmDialog } from './components/DeleteConfirmDialog.jsx';
import { Header } from './components/Header.jsx';
import { Pagination } from './components/Pagination.jsx';
import { SearchFilterBar } from './components/SearchFilterBar.jsx';
import { StatsGrid } from './components/StatsGrid.jsx';
import { StudentDetailDialog } from './components/StudentDetailDialog.jsx';
import { StudentFormDialog } from './components/StudentFormDialog.jsx';
import { StudentTable } from './components/StudentTable.jsx';
import { ToastRegion } from './components/ToastRegion.jsx';
import { useTheme } from './hooks/useTheme.js';

const DEFAULT_FILTERS = {
  search: '',
  department: 'all',
  status: 'all',
  sortBy: 'created_at',
  sortOrder: 'DESC',
  page: 1,
  limit: 8,
};

const DEFAULT_STATS = {
  totalStudents: 0,
  activeStudents: 0,
  probationStudents: 0,
  graduatedStudents: 0,
  averageGpa: 0,
  averageAttendance: 0,
  departments: [],
};

export default function App() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const searchInputRef = useRef(null);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 8, total: 0, totalPages: 1 });
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [loading, setLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState('checking');
  const [dbErrorMessage, setDbErrorMessage] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState([]);

  const anyModalOpen = formOpen || Boolean(viewingStudent) || Boolean(deletingStudent);

  const pushToast = useCallback((title, message = '', type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    if (type !== 'error') {
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    }
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const queryParams = useMemo(
    () => ({
      search: debouncedSearch,
      department: filters.department,
      status: filters.status,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
      page: filters.page,
      limit: filters.limit,
    }),
    [
      debouncedSearch,
      filters.department,
      filters.status,
      filters.sortBy,
      filters.sortOrder,
      filters.page,
      filters.limit,
    ]
  );

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await studentsApi.list(queryParams);
      setStudents(data.items ?? []);
      setPagination(data.pagination ?? { page: 1, limit: filters.limit, total: 0, totalPages: 1 });
      setStats(data.stats ?? DEFAULT_STATS);
      setDbStatus('connected');
      setDbErrorMessage('');
    } catch (error) {
      if (error?.status === 503 || !error?.status) {
        setDbStatus('disconnected');
        setDbErrorMessage(
          error?.message ||
            'Cannot connect to the backend/MySQL database. Start the Express server and MySQL, then retry.'
        );
      } else {
        pushToast('Failed to load students', error.message, 'error');
      }
    } finally {
      setLoading(false);
    }
  }, [queryParams, filters.limit, pushToast]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (
        event.key === '/' &&
        !anyModalOpen &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [anyModalOpen]);

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setFormOpen(true);
  };

  const handleSaveStudent = async (payload) => {
    setSubmitting(true);
    try {
      if (editingStudent?.id) {
        const res = await studentsApi.update(editingStudent.id, payload);
        setFormOpen(false);
        setEditingStudent(null);
        await loadStudents();
        pushToast('Student updated', `${res.student.full_name} (${res.student.student_code}) saved.`);
      } else {
        const res = await studentsApi.create(payload);
        setFormOpen(false);
        await loadStudents();
        pushToast('Student enrolled', `${res.student.full_name} (${res.student.student_code}) added.`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async (student) => {
    setDeleting(true);
    try {
      await studentsApi.remove(student.id);
      setDeletingStudent(null);
      if (students.length === 1 && filters.page > 1) {
        setFilters((prev) => ({ ...prev, page: prev.page - 1 }));
      } else {
        await loadStudents();
      }
      pushToast('Student removed', `${student.full_name} (${student.student_code}) was deleted.`);
    } catch (error) {
      pushToast('Delete failed', error.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleSortColumn = (column) => {
    setFilters((prev) => ({
      ...prev,
      page: 1,
      sortBy: column,
      sortOrder: prev.sortBy === column && prev.sortOrder === 'ASC' ? 'DESC' : 'ASC',
    }));
  };

  const handleSortSelect = (value) => {
    const [sortBy, sortOrder] = value.split(':');
    setFilters((prev) => ({ ...prev, page: 1, sortBy, sortOrder }));
  };

  const handleResetFilters = () => {
    setFilters((prev) => ({ ...DEFAULT_FILTERS, limit: prev.limit }));
  };

  const hasActiveFilters =
    filters.search !== '' ||
    filters.department !== 'all' ||
    filters.status !== 'all' ||
    `${filters.sortBy}:${filters.sortOrder}` !== 'created_at:DESC';

  const availableDepartments = (stats.departments ?? []).map((item) => item.department);
  const exportUrl = studentsApi.getExportUrl(queryParams);

  return (
    <div className="app-shell">
      <Header
        dbStatus={dbStatus}
        resolvedTheme={resolvedTheme}
        onToggleTheme={toggleTheme}
        onAddStudent={handleOpenAdd}
        exportUrl={exportUrl}
        hasStudents={pagination.total > 0}
      />

      {dbErrorMessage && (
        <div className="banner" role="alert">
          <div className="banner__content">
            <AlertCircle size={20} style={{ color: 'var(--danger)', flexShrink: 0 }} aria-hidden="true" />
            <div>
              <strong>Database connection required:</strong> {dbErrorMessage}{' '}
              <span>
                Update <code>server/.env</code> with your MySQL credentials and run{' '}
                <code>npm run db:seed</code>.
              </span>
            </div>
          </div>
          <button type="button" className="btn" onClick={loadStudents}>
            <RefreshCw size={16} aria-hidden="true" />
            <span>Retry connection</span>
          </button>
        </div>
      )}

      <main style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <StatsGrid stats={stats} />

        <section aria-label="Student Directory" className="panel">
          <SearchFilterBar
            filters={filters}
            availableDepartments={availableDepartments}
            onSearchChange={(search) => setFilters((prev) => ({ ...prev, page: 1, search }))}
            onFilterChange={(key, value) =>
              setFilters((prev) => ({ ...prev, page: 1, [key]: value }))
            }
            onSortChange={handleSortSelect}
            onReset={handleResetFilters}
            searchInputRef={searchInputRef}
          />

          <StudentTable
            students={students}
            loading={loading}
            total={pagination.total}
            sortBy={filters.sortBy}
            sortOrder={filters.sortOrder}
            onSortColumn={handleSortColumn}
            onView={setViewingStudent}
            onEdit={handleOpenEdit}
            onDelete={setDeletingStudent}
            onAddStudent={handleOpenAdd}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
          />

          <Pagination
            pagination={pagination}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
            onLimitChange={(limit) => setFilters((prev) => ({ ...prev, page: 1, limit }))}
          />
        </section>
      </main>

      <StudentFormDialog
        open={formOpen}
        student={editingStudent}
        onClose={() => {
          setFormOpen(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveStudent}
        submitting={submitting}
      />

      <StudentDetailDialog
        student={viewingStudent}
        onClose={() => setViewingStudent(null)}
        onEdit={handleOpenEdit}
        onDelete={setDeletingStudent}
      />

      <DeleteConfirmDialog
        student={deletingStudent}
        deleting={deleting}
        onCancel={() => setDeletingStudent(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastRegion toasts={toasts} hiddenByModal={anyModalOpen} onDismiss={dismissToast} />
    </div>
  );
}
