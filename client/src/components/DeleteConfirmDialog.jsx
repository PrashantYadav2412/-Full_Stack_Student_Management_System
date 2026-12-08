import { useEffect, useId, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export function DeleteConfirmDialog({ student, deleting, onCancel, onConfirm }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (student && !dialog.open) {
      dialog.showModal();
    } else if (!student && dialog.open) {
      dialog.close();
    }
  }, [student]);

  return (
    <dialog
      ref={dialogRef}
      className="dialog--sm"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (!deleting) onCancel();
      }}
    >
      <div className="dialog-header">
        <h1 id={titleId} className="dialog-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertTriangle size={20} style={{ color: 'var(--danger)' }} aria-hidden="true" />
          <span>Delete Student Record?</span>
        </h1>
        <button
          type="button"
          className="btn btn--ghost btn--icon"
          onClick={onCancel}
          disabled={deleting}
          aria-label="Close confirmation dialog"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {student && (
        <>
          <div className="dialog-body">
            <p style={{ marginTop: 0 }}>
              You are about to permanently delete <strong>{student.full_name}</strong> (
              <span className="mono-code">{student.student_code}</span>) from the database.
            </p>
            <p style={{ marginBottom: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              This action cannot be undone.
            </p>
          </div>

          <div className="dialog-footer">
            <button
              type="button"
              className="btn"
              onClick={onCancel}
              disabled={deleting}
              autoFocus
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => onConfirm(student)}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete Student'}
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
