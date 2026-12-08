const DB_UNAVAILABLE_CODES = new Set([
  'ECONNREFUSED',
  'ENOTFOUND',
  'ETIMEDOUT',
  'EHOSTUNREACH',
  'PROTOCOL_CONNECTION_LOST',
  'ER_ACCESS_DENIED_ERROR',
  'ER_BAD_DB_ERROR',
  'ER_NO_SUCH_TABLE',
]);

/**
 * Handles unknown API routes with a structured 404 response.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found.`,
  });
}

/**
 * Translates MySQL, validation, and runtime errors into clean HTTP JSON responses.
 */
export function errorHandler(err, _req, res, _next) {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON request body.' });
  }

  if (err?.code === 'ER_DUP_ENTRY') {
    const message = String(err.sqlMessage ?? err.message ?? '');
    const fields = {};

    if (message.includes('uq_students_email') || message.includes('email')) {
      fields.email = 'A student with this email address already exists.';
    } else if (message.includes('uq_students_student_code') || message.includes('student_code')) {
      fields.student_code = 'This Student ID is already assigned to another student.';
    }

    return res.status(409).json({
      error: Object.values(fields)[0] ?? 'Duplicate student record.',
      fields,
    });
  }

  if (err?.code && DB_UNAVAILABLE_CODES.has(err.code)) {
    return res.status(503).json({
      error: 'MySQL database is unavailable. Verify server/.env credentials and run "npm run db:seed".',
      code: err.code,
    });
  }

  if (err?.statusCode && err.statusCode >= 400 && err.statusCode < 500) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  console.error('Unhandled server error:', err);
  return res.status(500).json({ error: 'An unexpected internal server error occurred.' });
}
