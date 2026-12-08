import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { parseListQuery, validateStudentPayload } from '../src/validators/studentValidator.js';

function createInMemoryStudentRepo(initialRecords = []) {
  let nextId = initialRecords.reduce((max, row) => Math.max(max, row.id), 0) + 1;
  const rows = initialRecords.map((row) => ({ ...row }));

  function duplicateError(field) {
    const err = new Error(`Duplicate entry for ${field}`);
    err.code = 'ER_DUP_ENTRY';
    err.sqlMessage =
      field === 'email'
        ? "Duplicate entry for key 'uq_students_email'"
        : "Duplicate entry for key 'uq_students_student_code'";
    return err;
  }

  return {
    async listStudents(filters) {
      let filtered = [...rows];
      if (filters.search) {
        const needle = filters.search.toLowerCase();
        filtered = filtered.filter(
          (item) =>
            item.full_name.toLowerCase().includes(needle) ||
            item.student_code.toLowerCase().includes(needle) ||
            item.email.toLowerCase().includes(needle) ||
            item.department.toLowerCase().includes(needle)
        );
      }
      if (filters.department) {
        filtered = filtered.filter((item) => item.department === filters.department);
      }
      if (filters.status) {
        filtered = filtered.filter((item) => item.status === filters.status);
      }
      if (filters.semester !== null) {
        filtered = filtered.filter((item) => item.semester === filters.semester);
      }

      filtered.sort((a, b) => {
        const aVal = a[filters.sortBy];
        const bVal = b[filters.sortBy];
        if (aVal === bVal) return b.id - a.id;
        const dir = filters.sortOrder === 'ASC' ? 1 : -1;
        return aVal > bVal ? dir : -dir;
      });

      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / filters.limit));
      const offset = (filters.page - 1) * filters.limit;
      const items = filtered.slice(offset, offset + filters.limit);

      const deptCounts = new Map();
      for (const item of rows) {
        deptCounts.set(item.department, (deptCounts.get(item.department) ?? 0) + 1);
      }

      const avgGpa =
        rows.length > 0 ? Number((rows.reduce((s, r) => s + r.gpa, 0) / rows.length).toFixed(2)) : 0;
      const avgAtt =
        rows.length > 0
          ? Number((rows.reduce((s, r) => s + r.attendance_pct, 0) / rows.length).toFixed(1))
          : 0;

      return {
        items,
        pagination: {
          page: Math.min(filters.page, totalPages),
          limit: filters.limit,
          total,
          totalPages,
        },
        stats: {
          totalStudents: rows.length,
          activeStudents: rows.filter((r) => r.status === 'Active').length,
          probationStudents: rows.filter((r) => r.status === 'Probation').length,
          graduatedStudents: rows.filter((r) => r.status === 'Graduated').length,
          averageGpa: avgGpa,
          averageAttendance: avgAtt,
          departments: [...deptCounts.entries()].map(([department, count]) => ({ department, count })),
        },
      };
    },

    async listStudentsForExport(filters) {
      const result = await this.listStudents({ ...filters, page: 1, limit: 1000 });
      return result.items;
    },

    async findById(id) {
      return rows.find((row) => row.id === id) ?? null;
    },

    async create(data) {
      if (rows.some((row) => row.student_code === data.student_code)) {
        throw duplicateError('student_code');
      }
      if (rows.some((row) => row.email === data.email)) {
        throw duplicateError('email');
      }
      const created = {
        id: nextId++,
        ...data,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      rows.push(created);
      return created;
    },

    async update(id, data) {
      const idx = rows.findIndex((row) => row.id === id);
      if (idx === -1) return null;
      if (rows.some((row) => row.id !== id && row.student_code === data.student_code)) {
        throw duplicateError('student_code');
      }
      if (rows.some((row) => row.id !== id && row.email === data.email)) {
        throw duplicateError('email');
      }
      rows[idx] = {
        ...rows[idx],
        ...data,
        updated_at: new Date().toISOString(),
      };
      return rows[idx];
    },

    async remove(id) {
      const idx = rows.findIndex((row) => row.id === id);
      if (idx === -1) return false;
      rows.splice(idx, 1);
      return true;
    },
  };
}

describe('Student validators', () => {
  it('accepts and normalizes a valid student payload', () => {
    const result = validateStudentPayload({
      student_code: 'stu-2026-101',
      full_name: '  Maya   Deshmukh ',
      email: 'MAYA@UNIVERSITY.EDU',
      phone: '+91 98765 00000',
      department: 'Computer Science',
      semester: '4',
      gpa: '3.789',
      attendance_pct: '93.25',
      status: 'Active',
      enrollment_date: '2025-08-01',
      notes: '  Honors track  ',
    });

    assert.equal(result.valid, true);
    assert.equal(result.data.student_code, 'STU-2026-101');
    assert.equal(result.data.full_name, 'Maya Deshmukh');
    assert.equal(result.data.email, 'maya@university.edu');
    assert.equal(result.data.semester, 4);
    assert.equal(result.data.gpa, 3.79);
  });

  it('rejects invalid GPA, email, date, and status', () => {
    const result = validateStudentPayload({
      student_code: 'x',
      full_name: 'A',
      email: 'not-an-email',
      department: '',
      semester: 15,
      gpa: 4.5,
      attendance_pct: 120,
      status: 'Suspended',
      enrollment_date: '2025-02-30',
    });

    assert.equal(result.valid, false);
    assert.ok(result.errors.student_code);
    assert.ok(result.errors.full_name);
    assert.ok(result.errors.email);
    assert.ok(result.errors.department);
    assert.ok(result.errors.semester);
    assert.ok(result.errors.gpa);
    assert.ok(result.errors.attendance_pct);
    assert.ok(result.errors.status);
    assert.ok(result.errors.enrollment_date);
  });

  it('safely clamps list query parameters and drops unsafe sort columns', () => {
    const parsed = parseListQuery({
      search: '  cs  ',
      sortBy: 'id; DROP TABLE students;--',
      sortOrder: 'invalid',
      page: '-3',
      limit: '999',
    });

    assert.equal(parsed.search, 'cs');
    assert.equal(parsed.sortBy, 'created_at');
    assert.equal(parsed.sortOrder, 'DESC');
    assert.equal(parsed.page, 1);
    assert.equal(parsed.limit, 100);
  });
});

describe('Student REST API', () => {
  let server;
  let baseUrl;
  let dbOnline = true;

  const repo = createInMemoryStudentRepo([
    {
      id: 1,
      student_code: 'STU-2026-001',
      full_name: 'Aarav Sharma',
      email: 'aarav@university.edu',
      phone: '+91 98765 43210',
      department: 'Computer Science',
      semester: 6,
      gpa: 3.84,
      attendance_pct: 94.5,
      status: 'Active',
      enrollment_date: '2024-08-12',
      notes: 'Seed student',
      created_at: '2026-01-01T10:00:00.000Z',
      updated_at: '2026-01-01T10:00:00.000Z',
    },
    {
      id: 2,
      student_code: 'STU-2026-002',
      full_name: 'Priya Nair',
      email: 'priya@university.edu',
      phone: null,
      department: 'Data Science',
      semester: 4,
      gpa: 3.92,
      attendance_pct: 97.2,
      status: 'Graduated',
      enrollment_date: '2023-08-10',
      notes: null,
      created_at: '2026-01-02T10:00:00.000Z',
      updated_at: '2026-01-02T10:00:00.000Z',
    },
  ]);

  before(async () => {
    const app = createApp({
      studentRepository: repo,
      dbHealthCheck: async () => {
        if (!dbOnline) {
          const err = new Error('connect ECONNREFUSED');
          err.code = 'ECONNREFUSED';
          throw err;
        }
        return true;
      },
      enableLogging: false,
      serveClient: false,
    });

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('reports health status and handles offline database gracefully', async () => {
    dbOnline = true;
    const okRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(okRes.status, 200);
    const okBody = await okRes.json();
    assert.equal(okBody.database, 'connected');

    dbOnline = false;
    const errRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(errRes.status, 503);
    const errBody = await errRes.json();
    assert.equal(errBody.database, 'disconnected');
    dbOnline = true;
  });

  it('lists, searches, filters, and sorts students', async () => {
    const res = await fetch(`${baseUrl}/api/students?search=priya&status=Graduated`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.items.length, 1);
    assert.equal(body.items[0].student_code, 'STU-2026-002');
    assert.equal(body.stats.totalStudents, 2);
  });

  it('supports full CRUD lifecycle and conflict/validation handling', async () => {
    // Validation failure
    const badRes = await fetch(`${baseUrl}/api/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: '' }),
    });
    assert.equal(badRes.status, 400);

    // Create student
    const createRes = await fetch(`${baseUrl}/api/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_code: 'STU-2026-099',
        full_name: 'Kiran Rao',
        email: 'kiran@university.edu',
        department: 'Electrical Engineering',
        semester: 3,
        gpa: 3.45,
        attendance_pct: 88,
        status: 'Active',
        enrollment_date: '2025-08-15',
      }),
    });
    assert.equal(createRes.status, 201);
    const createdBody = await createRes.json();
    const createdId = createdBody.student.id;
    assert.equal(createdBody.student.student_code, 'STU-2026-099');

    // Duplicate conflict
    const dupRes = await fetch(`${baseUrl}/api/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_code: 'STU-2026-099',
        full_name: 'Another Student',
        email: 'other@university.edu',
        department: 'Computer Science',
        semester: 2,
        gpa: 3.2,
        attendance_pct: 90,
        status: 'Active',
        enrollment_date: '2025-08-15',
      }),
    });
    assert.equal(dupRes.status, 409);

    // Get by ID
    const getRes = await fetch(`${baseUrl}/api/students/${createdId}`);
    assert.equal(getRes.status, 200);

    // Update student
    const putRes = await fetch(`${baseUrl}/api/students/${createdId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_code: 'STU-2026-099',
        full_name: 'Kiran Rao Updated',
        email: 'kiran@university.edu',
        department: 'Computer Science',
        semester: 4,
        gpa: 3.65,
        attendance_pct: 91,
        status: 'Active',
        enrollment_date: '2025-08-15',
      }),
    });
    assert.equal(putRes.status, 200);
    const putBody = await putRes.json();
    assert.equal(putBody.student.full_name, 'Kiran Rao Updated');
    assert.equal(putBody.student.gpa, 3.65);

    // CSV export
    const csvRes = await fetch(`${baseUrl}/api/students/export?search=Kiran`);
    assert.equal(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.match(csvText, /STU-2026-099/);
    assert.match(csvText, /Kiran Rao Updated/);

    // Delete student
    const delRes = await fetch(`${baseUrl}/api/students/${createdId}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);

    // Verify 404 after deletion
    const missingRes = await fetch(`${baseUrl}/api/students/${createdId}`);
    assert.equal(missingRes.status, 404);
  });
});
