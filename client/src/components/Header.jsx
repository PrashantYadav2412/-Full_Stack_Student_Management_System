import { Download, GraduationCap, Moon, Plus, Sun } from 'lucide-react';

export function Header({
  dbStatus,
  resolvedTheme,
  onToggleTheme,
  onAddStudent,
  exportUrl,
  hasStudents,
}) {
  const isDbConnected = dbStatus === 'connected';

  return (
    <header className="app-header">
      <div className="brand-cluster">
        <div className="brand-mark" aria-hidden="true">
          <GraduationCap size={24} />
        </div>
        <div>
          <h1 className="brand-title">EduPulse Student Management</h1>
          <p className="brand-subtitle">
            Academic records, GPA tracking, search, and enrollment administration
          </p>
        </div>
      </div>

      <div className="header-actions">
        <div
          className={`db-pill ${isDbConnected ? 'db-pill--ok' : 'db-pill--error'}`}
          role="status"
          aria-live="polite"
          title={
            isDbConnected
              ? 'Express API connected to MySQL database'
              : 'MySQL database is currently disconnected'
          }
        >
          <span className="db-dot" aria-hidden="true" />
          <span>{isDbConnected ? 'MySQL Connected' : 'MySQL Disconnected'}</span>
        </div>

        <button
          type="button"
          className="btn"
          onClick={onToggleTheme}
          aria-label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {resolvedTheme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          <span>{resolvedTheme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>

        {hasStudents ? (
          <a className="btn" href={exportUrl} download="students-export.csv">
            <Download size={18} aria-hidden="true" />
            <span>Export CSV</span>
          </a>
        ) : (
          <button type="button" className="btn" disabled>
            <Download size={18} aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        )}

        <button type="button" className="btn btn--primary" onClick={onAddStudent}>
          <Plus size={18} aria-hidden="true" />
          <span>Add Student</span>
        </button>
      </div>
    </header>
  );
}
