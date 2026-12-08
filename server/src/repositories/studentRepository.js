import { getPool } from '../config/db.js';

const STUDENT_COLUMNS = `
  id,
  student_code,
  full_name,
  email,
  phone,
  department,
  semester,
  CAST(gpa AS DOUBLE) AS gpa,
  CAST(attendance_pct AS DOUBLE) AS attendance_pct,
  status,
  DATE_FORMAT(enrollment_date, '%Y-%m-%d') AS enrollment_date,
  notes,
  created_at,
  updated_at
`;

function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

function buildWhereClause({ search, department, status, semester }) {
  const conditions = [];
  const params = [];

  if (search) {
    const pattern = `%${escapeLikePattern(search.toLowerCase())}%`;
    conditions.push(
      '(LOWER(full_name) LIKE ? OR LOWER(student_code) LIKE ? OR LOWER(email) LIKE ? OR LOWER(department) LIKE ?)'
    );
    params.push(pattern, pattern, pattern, pattern);
  }

  if (department) {
    conditions.push('department = ?');
    params.push(department);
  }

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  if (semester !== null) {
    conditions.push('semester = ?');
    params.push(semester);
  }

  return {
    whereSql: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}

/**
 * Creates a MySQL-backed student repository using parameterized queries.
 */
export function createStudentRepository(poolProvider = getPool) {
  return {
    async listStudents(filters) {
      const pool = poolProvider();
      const { whereSql, params } = buildWhereClause(filters);
      const offset = (filters.page - 1) * filters.limit;

      const [[countRow]] = await pool.query(
        `SELECT COUNT(*) AS total FROM students ${whereSql}`,
        params
      );
      const total = Number(countRow?.total ?? 0);

      const orderClause = `ORDER BY ${filters.sortBy} ${filters.sortOrder}, id DESC`;
      const [rows] = await pool.query(
        `SELECT ${STUDENT_COLUMNS} FROM students ${whereSql} ${orderClause} LIMIT ? OFFSET ?`,
        [...params, filters.limit, offset]
      );

      const [[summaryRow]] = await pool.query(`
        SELECT
          COUNT(*) AS totalStudents,
          SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) AS activeStudents,
          SUM(CASE WHEN status = 'Probation' THEN 1 ELSE 0 END) AS probationStudents,
          SUM(CASE WHEN status = 'Graduated' THEN 1 ELSE 0 END) AS graduatedStudents,
          ROUND(COALESCE(AVG(gpa), 0), 2) AS averageGpa,
          ROUND(COALESCE(AVG(attendance_pct), 0), 1) AS averageAttendance
        FROM students
      `);

      const [departmentRows] = await pool.query(`
        SELECT department, COUNT(*) AS count
        FROM students
        GROUP BY department
        ORDER BY count DESC, department ASC
      `);

      const totalPages = Math.max(1, Math.ceil(total / filters.limit));

      return {
        items: rows,
        pagination: {
          page: Math.min(filters.page, totalPages),
          limit: filters.limit,
          total,
          totalPages,
        },
        stats: {
          totalStudents: Number(summaryRow?.totalStudents ?? 0),
          activeStudents: Number(summaryRow?.activeStudents ?? 0),
          probationStudents: Number(summaryRow?.probationStudents ?? 0),
          graduatedStudents: Number(summaryRow?.graduatedStudents ?? 0),
          averageGpa: Number(summaryRow?.averageGpa ?? 0),
          averageAttendance: Number(summaryRow?.averageAttendance ?? 0),
          departments: departmentRows.map((row) => ({
            department: row.department,
            count: Number(row.count),
          })),
        },
      };
    },

    async listStudentsForExport(filters) {
      const pool = poolProvider();
      const { whereSql, params } = buildWhereClause(filters);
      const orderClause = `ORDER BY ${filters.sortBy} ${filters.sortOrder}, id DESC`;
      const [rows] = await pool.query(
        `SELECT ${STUDENT_COLUMNS} FROM students ${whereSql} ${orderClause}`,
        params
      );
      return rows;
    },

    async findById(id) {
      const pool = poolProvider();
      const [rows] = await pool.query(
        `SELECT ${STUDENT_COLUMNS} FROM students WHERE id = ?`,
        [id]
      );
      return rows[0] ?? null;
    },

    async create(data) {
      const pool = poolProvider();
      const [result] = await pool.execute(
        `INSERT INTO students (
          student_code,
          full_name,
          email,
          phone,
          department,
          semester,
          gpa,
          attendance_pct,
          status,
          enrollment_date,
          notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.student_code,
          data.full_name,
          data.email,
          data.phone,
          data.department,
          data.semester,
          data.gpa,
          data.attendance_pct,
          data.status,
          data.enrollment_date,
          data.notes,
        ]
      );

      return this.findById(result.insertId);
    },

    async update(id, data) {
      const pool = poolProvider();
      const [result] = await pool.execute(
        `UPDATE students
         SET student_code = ?,
             full_name = ?,
             email = ?,
             phone = ?,
             department = ?,
             semester = ?,
             gpa = ?,
             attendance_pct = ?,
             status = ?,
             enrollment_date = ?,
             notes = ?
         WHERE id = ?`,
        [
          data.student_code,
          data.full_name,
          data.email,
          data.phone,
          data.department,
          data.semester,
          data.gpa,
          data.attendance_pct,
          data.status,
          data.enrollment_date,
          data.notes,
          id,
        ]
      );

      if (result.affectedRows === 0) {
        return null;
      }

      return this.findById(id);
    },

    async remove(id) {
      const pool = poolProvider();
      const [result] = await pool.execute('DELETE FROM students WHERE id = ?', [id]);
      return result.affectedRows > 0;
    },
  };
}
