export const ALLOWED_STATUSES = ['Active', 'On Leave', 'Probation', 'Graduated'];

export const SORT_COLUMN_MAP = {
  created_at: 'created_at',
  full_name: 'full_name',
  student_code: 'student_code',
  department: 'department',
  semester: 'semester',
  gpa: 'gpa',
  attendance_pct: 'attendance_pct',
  enrollment_date: 'enrollment_date',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CODE_REGEX = /^[A-Za-z0-9_-]{3,24}$/;
const PHONE_REGEX = /^[+\d\s().-]{7,24}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value) {
  if (!DATE_REGEX.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function toFiniteNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
  if (typeof value === 'string' && value.trim() !== '') {
    const num = Number(value);
    return Number.isFinite(num) ? num : NaN;
  }
  return NaN;
}

/**
 * Validates and normalizes an incoming student payload for POST/PUT requests.
 */
export function validateStudentPayload(payload) {
  const body = payload && typeof payload === 'object' ? payload : {};
  const errors = {};

  const studentCode = typeof body.student_code === 'string' ? body.student_code.trim().toUpperCase() : '';
  if (!studentCode) {
    errors.student_code = 'Student ID is required.';
  } else if (!CODE_REGEX.test(studentCode)) {
    errors.student_code = 'Student ID must be 3–24 characters using letters, numbers, hyphens, or underscores.';
  }

  const fullName = typeof body.full_name === 'string' ? body.full_name.trim().replace(/\s+/g, ' ') : '';
  if (!fullName) {
    errors.full_name = 'Full name is required.';
  } else if (fullName.length < 2 || fullName.length > 120) {
    errors.full_name = 'Full name must be between 2 and 120 characters.';
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (email.length > 160 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a valid email address (for example, alex@university.edu).';
  }

  let phone = null;
  if (body.phone !== undefined && body.phone !== null && String(body.phone).trim() !== '') {
    const trimmedPhone = String(body.phone).trim();
    if (!PHONE_REGEX.test(trimmedPhone)) {
      errors.phone = 'Enter a valid phone number (7–24 digits/symbols) or leave it blank.';
    } else {
      phone = trimmedPhone;
    }
  }

  const department = typeof body.department === 'string' ? body.department.trim().replace(/\s+/g, ' ') : '';
  if (!department) {
    errors.department = 'Department is required.';
  } else if (department.length < 2 || department.length > 80) {
    errors.department = 'Department must be between 2 and 80 characters.';
  }

  const semesterNum = toFiniteNumber(body.semester);
  if (!Number.isInteger(semesterNum) || semesterNum < 1 || semesterNum > 12) {
    errors.semester = 'Semester must be a whole number from 1 to 12.';
  }

  const gpaNum = toFiniteNumber(body.gpa);
  if (Number.isNaN(gpaNum) || gpaNum < 0 || gpaNum > 4) {
    errors.gpa = 'GPA must be between 0.00 and 4.00.';
  }

  const attendanceRaw = body.attendance_pct === undefined || body.attendance_pct === '' ? 100 : body.attendance_pct;
  const attendanceNum = toFiniteNumber(attendanceRaw);
  if (Number.isNaN(attendanceNum) || attendanceNum < 0 || attendanceNum > 100) {
    errors.attendance_pct = 'Attendance must be between 0 and 100%.';
  }

  const status = typeof body.status === 'string' && body.status.trim() !== '' ? body.status.trim() : 'Active';
  if (!ALLOWED_STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`;
  }

  const enrollmentDate = typeof body.enrollment_date === 'string' ? body.enrollment_date.trim() : '';
  if (!enrollmentDate) {
    errors.enrollment_date = 'Enrollment date is required.';
  } else if (!isValidIsoDate(enrollmentDate)) {
    errors.enrollment_date = 'Enrollment date must be a valid YYYY-MM-DD date.';
  }

  let notes = null;
  if (body.notes !== undefined && body.notes !== null && String(body.notes).trim() !== '') {
    const trimmedNotes = String(body.notes).trim();
    if (trimmedNotes.length > 1000) {
      errors.notes = 'Notes cannot exceed 1000 characters.';
    } else {
      notes = trimmedNotes;
    }
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    data: valid
      ? {
          student_code: studentCode,
          full_name: fullName,
          email,
          phone,
          department,
          semester: semesterNum,
          gpa: Number(gpaNum.toFixed(2)),
          attendance_pct: Number(attendanceNum.toFixed(2)),
          status,
          enrollment_date: enrollmentDate,
          notes,
        }
      : null,
  };
}

/**
 * Parses and sanitizes query parameters for student listing, filtering, sorting, and pagination.
 */
export function parseListQuery(query = {}) {
  const search = typeof query.search === 'string' ? query.search.trim().slice(0, 100) : '';
  const department =
    typeof query.department === 'string' && query.department.trim() !== '' && query.department.trim() !== 'all'
      ? query.department.trim().slice(0, 80)
      : '';

  const rawStatus = typeof query.status === 'string' ? query.status.trim() : '';
  const status = ALLOWED_STATUSES.includes(rawStatus) ? rawStatus : '';

  const rawSemester = Number.parseInt(String(query.semester ?? ''), 10);
  const semester = Number.isInteger(rawSemester) && rawSemester >= 1 && rawSemester <= 12 ? rawSemester : null;

  const sortBy = SORT_COLUMN_MAP[query.sortBy] ?? 'created_at';
  const sortOrder = String(query.sortOrder ?? '').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  const parsedPage = Number.parseInt(String(query.page ?? '1'), 10);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const parsedLimit = Number.parseInt(String(query.limit ?? '8'), 10);
  const limit = Number.isInteger(parsedLimit) ? Math.min(100, Math.max(1, parsedLimit)) : 8;

  return {
    search,
    department,
    status,
    semester,
    sortBy,
    sortOrder,
    page,
    limit,
  };
}
