import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { DEPARTMENT_OPTIONS, EMPTY_STUDENT_FORM, STATUS_OPTIONS } from '../utils/constants.js';

function toFormState(student) {
  if (!student) {
    return { ...EMPTY_STUDENT_FORM };
  }
  return {
    student_code: student.student_code ?? '',
    full_name: student.full_name ?? '',
    email: student.email ?? '',
    phone: student.phone ?? '',
    department: student.department ?? 'Computer Science',
    semester: String(student.semester ?? 1),
    gpa: Number(student.gpa ?? 0).toFixed(2),
    attendance_pct: String(student.attendance_pct ?? 100),
    status: student.status ?? 'Active',
    enrollment_date: student.enrollment_date ?? new Date().toISOString().slice(0, 10),
    notes: student.notes ?? '',
  };
}

function validateFormValues(values) {
  const errors = {};

  if (!/^[A-Za-z0-9_-]{3,24}$/.test(values.student_code.trim())) {
    errors.student_code = 'Use 3–24 letters, numbers, hyphens, or underscores (e.g. STU-2026-013).';
  }
  if (values.full_name.trim().length < 2 || values.full_name.trim().length > 120) {
    errors.full_name = 'Enter the student’s full name (2–120 characters).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
    errors.email = 'Enter an email address in the format name@university.edu.';
  }
  if (values.phone.trim() && !/^[+\d\s().-]{7,24}$/.test(values.phone.trim())) {
    errors.phone = 'Enter 7–24 digits/phone symbols or leave blank.';
  }
  if (values.department.trim().length < 2) {
    errors.department = 'Please select or enter a department.';
  }
  const sem = Number(values.semester);
  if (!Number.isInteger(sem) || sem < 1 || sem > 12) {
    errors.semester = 'Semester must be a whole number from 1 to 12.';
  }
  const gpa = Number(values.gpa);
  if (values.gpa === '' || Number.isNaN(gpa) || gpa < 0 || gpa > 4) {
    errors.gpa = 'GPA must be between 0.00 and 4.00.';
  }
  const attendance = Number(values.attendance_pct);
  if (values.attendance_pct === '' || Number.isNaN(attendance) || attendance < 0 || attendance > 100) {
    errors.attendance_pct = 'Attendance must be between 0 and 100%.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.enrollment_date)) {
    errors.enrollment_date = 'Select a valid enrollment date.';
  }
  if (values.notes.trim().length > 1000) {
    errors.notes = 'Notes cannot exceed 1000 characters.';
  }

  return errors;
}

export function StudentFormDialog({ open, student, onClose, onSave, submitting }) {
  const dialogRef = useRef(null);
  const formRef = useRef(null);
  const discardBtnRef = useRef(null);
  const titleId = useId();
  const deptListId = useId();
  const unsavedMsgId = useId();

  const [values, setValues] = useState(() => toFormState(student));
  const [initialSnapshot, setInitialSnapshot] = useState(() => JSON.stringify(toFormState(student)));
  const [touched, setTouched] = useState({});
  const [clientErrors, setClientErrors] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [formBannerError, setFormBannerError] = useState('');
  const [showUnsavedPrompt, setShowUnsavedPrompt] = useState(false);

  const isDirty = JSON.stringify(values) !== initialSnapshot;
  const isEditing = Boolean(student?.id);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      const next = toFormState(student);
      setValues(next);
      setInitialSnapshot(JSON.stringify(next));
      setTouched({});
      setClientErrors({});
      setServerErrors({});
      setFormBannerError('');
      setShowUnsavedPrompt(false);

      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, student]);

  const handleCloseAttempt = () => {
    if (submitting) return;
    if (isDirty && !showUnsavedPrompt) {
      setShowUnsavedPrompt(true);
      requestAnimationFrame(() => discardBtnRef.current?.focus());
      return;
    }
    setShowUnsavedPrompt(false);
    onClose();
  };

  const handleDialogCancel = (event) => {
    if (submitting) {
      event.preventDefault();
      return;
    }
    if (isDirty) {
      event.preventDefault();
      setShowUnsavedPrompt(true);
      requestAnimationFrame(() => discardBtnRef.current?.focus());
      return;
    }
    onClose();
  };

  const handleChange = (name, value) => {
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    setShowUnsavedPrompt(false);

    if (serverErrors[name]) {
      setServerErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }

    // Clear existing error during typing as soon as field becomes valid
    if (touched[name]) {
      const validation = validateFormValues(nextValues);
      setClientErrors((prev) => ({
        ...prev,
        [name]: validation[name] || '',
      }));
    }
  };

  const handleBlur = (name) => {
    if (values[name] === '' && !touched[name]) {
      return;
    }
    setTouched((prev) => ({ ...prev, [name]: true }));
    const validation = validateFormValues(values);
    setClientErrors((prev) => ({
      ...prev,
      [name]: validation[name] || '',
    }));
  };

  const getFieldError = (name) => serverErrors[name] || (touched[name] ? clientErrors[name] : '');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormBannerError('');

    const validation = validateFormValues(values);
    const allTouched = Object.keys(values).reduce((acc, key) => ({ ...acc, [key]: true }), {});
    setTouched(allTouched);
    setClientErrors(validation);

    if (Object.keys(validation).length > 0) {
      const firstInvalidKey = Object.keys(validation)[0];
      const target = formRef.current?.querySelector(`[name="${firstInvalidKey}"]`);
      target?.focus();
      return;
    }

    try {
      await onSave({
        ...values,
        student_code: values.student_code.trim().toUpperCase(),
        full_name: values.full_name.trim(),
        email: values.email.trim().toLowerCase(),
        phone: values.phone.trim(),
        department: values.department.trim(),
        semester: Number(values.semester),
        gpa: Number(values.gpa),
        attendance_pct: Number(values.attendance_pct),
        notes: values.notes.trim(),
      });
    } catch (error) {
      if (error?.fields && Object.keys(error.fields).length > 0) {
        setServerErrors(error.fields);
        const firstServerField = Object.keys(error.fields)[0];
        formRef.current?.querySelector(`[name="${firstServerField}"]`)?.focus();
      }
      setFormBannerError(error?.message || 'Unable to save student record.');
    }
  };

  const fieldProps = (name, hintId) => {
    const err = getFieldError(name);
    const errorId = `${titleId}-${name}-err`;
    const describedBy = [hintId, err ? errorId : ''].filter(Boolean).join(' ') || undefined;
    return {
      invalid: Boolean(err),
      errorText: err,
      errorId,
      inputProps: {
        name,
        'aria-invalid': err ? 'true' : 'false',
        'aria-describedby': describedBy,
        className: err ? 'user-invalid-fallback' : touched[name] && !err ? 'user-valid-fallback' : undefined,
      },
    };
  };

  const codeField = fieldProps('student_code', `${titleId}-code-hint`);
  const nameField = fieldProps('full_name');
  const emailField = fieldProps('email', `${titleId}-email-hint`);
  const phoneField = fieldProps('phone');
  const deptField = fieldProps('department');
  const semField = fieldProps('semester');
  const gpaField = fieldProps('gpa', `${titleId}-gpa-hint`);
  const attField = fieldProps('attendance_pct');
  const dateField = fieldProps('enrollment_date');
  const notesField = fieldProps('notes');

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      closedby={isDirty ? 'none' : 'closerequest'}
      onCancel={handleDialogCancel}
    >
      <div className="dialog-header">
        <h1 id={titleId} className="dialog-title">
          {isEditing ? `Edit Student — ${student.full_name}` : 'Add New Student'}
        </h1>
        <button
          type="button"
          className="btn btn--ghost btn--icon"
          onClick={handleCloseAttempt}
          aria-label="Close student form"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} noValidate>
        <div className="dialog-body">
          {formBannerError && (
            <div className="banner" role="alert" style={{ marginBottom: '1rem' }}>
              <span>{formBannerError}</span>
            </div>
          )}

          <div className="form-grid">
            <div className="field">
              <label htmlFor={`${titleId}-code`}>
                Student ID <span className="req-star" aria-hidden="true">*</span>
              </label>
              <span id={`${titleId}-code-hint`} className="hint">
                Format: STU-2026-013 (3–24 chars)
              </span>
              <input
                id={`${titleId}-code`}
                type="text"
                autoFocus
                required
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck={false}
                value={values.student_code}
                onChange={(e) => handleChange('student_code', e.target.value)}
                onBlur={() => handleBlur('student_code')}
                {...codeField.inputProps}
              />
              <div
                id={codeField.errorId}
                className={`error-msg ${codeField.invalid ? 'error-msg--visible' : ''}`}
              >
                {codeField.errorText}
              </div>
            </div>

            <div className="field">
              <label htmlFor={`${titleId}-name`}>
                Full Name <span className="req-star" aria-hidden="true">*</span>
              </label>
              <input
                id={`${titleId}-name`}
                type="text"
                required
                autoComplete="name"
                value={values.full_name}
                onChange={(e) => handleChange('full_name', e.target.value)}
                onBlur={() => handleBlur('full_name')}
                {...nameField.inputProps}
              />
              <div
                id={nameField.errorId}
                className={`error-msg ${nameField.invalid ? 'error-msg--visible' : ''}`}
              >
                {nameField.errorText}
              </div>
            </div>

            <div className="field">
              <label htmlFor={`${titleId}-email`}>
                University Email <span className="req-star" aria-hidden="true">*</span>
              </label>
              <span id={`${titleId}-email-hint`} className="hint">
                Format: name@university.edu
              </span>
              <input
                id={`${titleId}-email`}
                type="email"
                required
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={values.email}
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                {...emailField.inputProps}
              />
              <div
                id={emailField.errorId}
                className={`error-msg ${emailField.invalid ? 'error-msg--visible' : ''}`}
              >
                {emailField.errorText}
              </div>
            </div>

            <div className="field">
              <label htmlFor={`${titleId}-phone`}>Phone Number</label>
              <input
                id={`${titleId}-phone`}
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="+91 98765 43210"
                value={values.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                onBlur={() => handleBlur('phone')}
                {...phoneField.inputProps}
              />
              <div
                id={phoneField.errorId}
                className={`error-msg ${phoneField.invalid ? 'error-msg--visible' : ''}`}
              >
                {phoneField.errorText}
              </div>
            </div>

            <div className="field">
              <label htmlFor={`${titleId}-dept`}>
                Department <span className="req-star" aria-hidden="true">*</span>
              </label>
              <input
                id={`${titleId}-dept`}
                type="text"
                list={deptListId}
                required
                value={values.department}
                onChange={(e) => handleChange('department', e.target.value)}
                onBlur={() => handleBlur('department')}
                {...deptField.inputProps}
              />
              <datalist id={deptListId}>
                {DEPARTMENT_OPTIONS.map((dept) => (
                  <option key={dept} value={dept} />
                ))}
              </datalist>
              <div
                id={deptField.errorId}
                className={`error-msg ${deptField.invalid ? 'error-msg--visible' : ''}`}
              >
                {deptField.errorText}
              </div>
            </div>

            <div className="field">
              <label htmlFor={`${titleId}-status`}>
                Academic Status <span className="req-star" aria-hidden="true">*</span>
              </label>
              <select
                id={`${titleId}-status`}
                name="status"
                value={values.status}
                onChange={(e) => handleChange('status', e.target.value)}
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor={`${titleId}-sem`}>
                Semester (1–12) <span className="req-star" aria-hidden="true">*</span>
              </label>
              <input
                id={`${titleId}-sem`}
                type="number"
                min="1"
                max="12"
                step="1"
                required
                inputMode="numeric"
                value={values.semester}
                onChange={(e) => handleChange('semester', e.target.value)}
                onBlur={() => handleBlur('semester')}
                {...semField.inputProps}
              />
              <div
                id={semField.errorId}
                className={`error-msg ${semField.invalid ? 'error-msg--visible' : ''}`}
              >
                {semField.errorText}
              </div>
            </div>

            <div className="field">
              <label htmlFor={`${titleId}-gpa`}>
                GPA (0.00 – 4.00) <span className="req-star" aria-hidden="true">*</span>
              </label>
              <span id={`${titleId}-gpa-hint`} className="hint">
                4-point cumulative GPA scale
              </span>
              <input
                id={`${titleId}-gpa`}
                type="number"
                min="0"
                max="4"
                step="0.01"
                required
                inputMode="decimal"
                value={values.gpa}
                onChange={(e) => handleChange('gpa', e.target.value)}
                onBlur={() => handleBlur('gpa')}
                {...gpaField.inputProps}
              />
              <div
                id={gpaField.errorId}
                className={`error-msg ${gpaField.invalid ? 'error-msg--visible' : ''}`}
              >
                {gpaField.errorText}
              </div>
            </div>

            <div className="field">
              <label htmlFor={`${titleId}-att`}>
                Attendance (%) <span className="req-star" aria-hidden="true">*</span>
              </label>
              <input
                id={`${titleId}-att`}
                type="number"
                min="0"
                max="100"
                step="0.1"
                required
                inputMode="decimal"
                value={values.attendance_pct}
                onChange={(e) => handleChange('attendance_pct', e.target.value)}
                onBlur={() => handleBlur('attendance_pct')}
                {...attField.inputProps}
              />
              <div
                id={attField.errorId}
                className={`error-msg ${attField.invalid ? 'error-msg--visible' : ''}`}
              >
                {attField.errorText}
              </div>
            </div>

            <div className="field">
              <label htmlFor={`${titleId}-date`}>
                Enrollment Date <span className="req-star" aria-hidden="true">*</span>
              </label>
              <input
                id={`${titleId}-date`}
                type="date"
                required
                value={values.enrollment_date}
                onChange={(e) => handleChange('enrollment_date', e.target.value)}
                onBlur={() => handleBlur('enrollment_date')}
                {...dateField.inputProps}
              />
              <div
                id={dateField.errorId}
                className={`error-msg ${dateField.invalid ? 'error-msg--visible' : ''}`}
              >
                {dateField.errorText}
              </div>
            </div>

            <div className="field field--full">
              <label htmlFor={`${titleId}-notes`}>Academic Notes</label>
              <textarea
                id={`${titleId}-notes`}
                maxLength={1000}
                placeholder="Honors, advisor notes, scholarship or mentorship details..."
                value={values.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                onBlur={() => handleBlur('notes')}
                {...notesField.inputProps}
              />
              <div
                id={notesField.errorId}
                className={`error-msg ${notesField.invalid ? 'error-msg--visible' : ''}`}
              >
                {notesField.errorText}
              </div>
            </div>
          </div>

          <div
            className="unsaved-guard"
            style={{ visibility: showUnsavedPrompt ? 'visible' : 'hidden' }}
            aria-hidden={!showUnsavedPrompt}
          >
            <span id={unsavedMsgId}>You have unsaved changes. Discard them and close?</span>
          </div>
        </div>

        <div className="dialog-footer">
          {showUnsavedPrompt && (
            <button
              ref={discardBtnRef}
              type="button"
              className="btn btn--danger"
              aria-describedby={unsavedMsgId}
              onClick={onClose}
            >
              Discard changes
            </button>
          )}

          <button
            type="button"
            className="btn"
            onClick={handleCloseAttempt}
            disabled={submitting}
          >
            {showUnsavedPrompt ? 'Keep editing' : 'Cancel'}
          </button>

          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Student'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
