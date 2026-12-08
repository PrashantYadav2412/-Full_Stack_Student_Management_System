import { useEffect, useId, useRef } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';

export function StudentDetailDialog({ student, onClose, onEdit, onDelete }) {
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

  // Fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return undefined;

    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onDown = (e) => {
      pressedOutside = outside(e);
    };
    const onUp = (e) => {
      if (pressedOutside && outside(e)) {
        onClose();
      }
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      closedby="any"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (student) onClose();
      }}
    >
      <div className="dialog-header">
        <div>
          <h1 id={titleId} className="dialog-title">
            {student?.full_name ?? 'Student Profile'}
          </h1>
          {student && (
            <div className="mono-code" style={{ color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              {student.student_code} · {student.department}
            </div>
          )}
        </div>
        <button
          type="button"
          className="btn btn--ghost btn--icon"
          onClick={onClose}
          aria-label="Close student profile"
          autoFocus
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {student && (
        <>
          <div className="dialog-body">
            <dl className="detail-grid" style={{ margin: 0 }}>
              <div className="detail-item">
                <dt>Email</dt>
                <dd>{student.email}</dd>
              </div>
              <div className="detail-item">
                <dt>Phone</dt>
                <dd>{student.phone || 'Not provided'}</dd>
              </div>
              <div className="detail-item">
                <dt>Academic Status</dt>
                <dd>{student.status}</dd>
              </div>
              <div className="detail-item">
                <dt>Semester</dt>
                <dd>Semester {student.semester}</dd>
              </div>
              <div className="detail-item">
                <dt>Cumulative GPA</dt>
                <dd>{Number(student.gpa).toFixed(2)} / 4.00</dd>
              </div>
              <div className="detail-item">
                <dt>Attendance</dt>
                <dd>{Number(student.attendance_pct).toFixed(1)}%</dd>
              </div>
              <div className="detail-item">
                <dt>Enrollment Date</dt>
                <dd>{student.enrollment_date}</dd>
              </div>
              <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                <dt>Notes</dt>
                <dd style={{ fontWeight: 400 }}>{student.notes || 'No advisor notes recorded.'}</dd>
              </div>
            </dl>
          </div>

          <div className="dialog-footer">
            <button
              type="button"
              className="btn"
              onClick={() => {
                onClose();
                onDelete(student);
              }}
            >
              <Trash2 size={16} aria-hidden="true" />
              <span>Delete</span>
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                onClose();
                onEdit(student);
              }}
            >
              <Pencil size={16} aria-hidden="true" />
              <span>Edit Student</span>
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
