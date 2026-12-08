import { parseListQuery, validateStudentPayload } from '../validators/studentValidator.js';

function parseStudentId(rawId) {
  const id = Number.parseInt(String(rawId), 10);
  if (!Number.isInteger(id) || id <= 0 || String(id) !== String(rawId).trim()) {
    return null;
  }
  return id;
}

function escapeCsvCell(value) {
  const raw = value === null || value === undefined ? '' : String(value);
  // Neutralize spreadsheet formula prefixes while keeping normal negative numbers safe.
  const safe = /^[=+\-@\t\r]/.test(raw) && !/^-\d+(\.\d+)?$/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Creates Express controller handlers wired to a student repository.
 */
export function createStudentController(repository) {
  return {
    async list(req, res, next) {
      try {
        const filters = parseListQuery(req.query);
        const result = await repository.listStudents(filters);
        res.json(result);
      } catch (error) {
        next(error);
      }
    },

    async exportCsv(req, res, next) {
      try {
        const filters = parseListQuery(req.query);
        const rows = await repository.listStudentsForExport(filters);
        const headers = [
          'Student ID',
          'Full Name',
          'Email',
          'Phone',
          'Department',
          'Semester',
          'GPA',
          'Attendance (%)',
          'Status',
          'Enrollment Date',
          'Notes',
        ];

        const lines = [
          headers.map(escapeCsvCell).join(','),
          ...rows.map((student) =>
            [
              student.student_code,
              student.full_name,
              student.email,
              student.phone ?? '',
              student.department,
              student.semester,
              Number(student.gpa).toFixed(2),
              Number(student.attendance_pct).toFixed(1),
              student.status,
              student.enrollment_date,
              student.notes ?? '',
            ]
              .map(escapeCsvCell)
              .join(',')
          ),
        ];

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="students-export.csv"');
        res.send(lines.join('\r\n'));
      } catch (error) {
        next(error);
      }
    },

    async getById(req, res, next) {
      try {
        const id = parseStudentId(req.params.id);
        if (!id) {
          return res.status(400).json({ error: 'Invalid student record ID.' });
        }

        const student = await repository.findById(id);
        if (!student) {
          return res.status(404).json({ error: 'Student record not found.' });
        }

        return res.json({ student });
      } catch (error) {
        return next(error);
      }
    },

    async create(req, res, next) {
      try {
        const validation = validateStudentPayload(req.body);
        if (!validation.valid) {
          return res.status(400).json({
            error: 'Please review the highlighted form fields.',
            fields: validation.errors,
          });
        }

        const student = await repository.create(validation.data);
        return res.status(201).json({
          message: 'Student added successfully.',
          student,
        });
      } catch (error) {
        return next(error);
      }
    },

    async update(req, res, next) {
      try {
        const id = parseStudentId(req.params.id);
        if (!id) {
          return res.status(400).json({ error: 'Invalid student record ID.' });
        }

        const validation = validateStudentPayload(req.body);
        if (!validation.valid) {
          return res.status(400).json({
            error: 'Please review the highlighted form fields.',
            fields: validation.errors,
          });
        }

        const student = await repository.update(id, validation.data);
        if (!student) {
          return res.status(404).json({ error: 'Student record not found.' });
        }

        return res.json({
          message: 'Student updated successfully.',
          student,
        });
      } catch (error) {
        return next(error);
      }
    },

    async remove(req, res, next) {
      try {
        const id = parseStudentId(req.params.id);
        if (!id) {
          return res.status(400).json({ error: 'Invalid student record ID.' });
        }

        const deleted = await repository.remove(id);
        if (!deleted) {
          return res.status(404).json({ error: 'Student record not found.' });
        }

        return res.json({ message: 'Student deleted successfully.' });
      } catch (error) {
        return next(error);
      }
    },
  };
}
