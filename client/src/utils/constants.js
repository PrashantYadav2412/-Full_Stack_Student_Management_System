export const DEPARTMENT_OPTIONS = [
  'Computer Science',
  'Data Science',
  'Information Technology',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Business Analytics',
  'Mathematics',
];

export const STATUS_OPTIONS = ['Active', 'On Leave', 'Probation', 'Graduated'];

export const SORT_OPTIONS = [
  { value: 'created_at:DESC', label: 'Newest Added' },
  { value: 'full_name:ASC', label: 'Name (A–Z)' },
  { value: 'full_name:DESC', label: 'Name (Z–A)' },
  { value: 'gpa:DESC', label: 'Highest GPA' },
  { value: 'gpa:ASC', label: 'Lowest GPA' },
  { value: 'attendance_pct:DESC', label: 'Highest Attendance' },
  { value: 'semester:ASC', label: 'Semester (Low–High)' },
  { value: 'student_code:ASC', label: 'Student ID (A–Z)' },
];

export const EMPTY_STUDENT_FORM = {
  student_code: '',
  full_name: '',
  email: '',
  phone: '',
  department: 'Computer Science',
  semester: '1',
  gpa: '3.50',
  attendance_pct: '95',
  status: 'Active',
  enrollment_date: new Date().toISOString().slice(0, 10),
  notes: '',
};
