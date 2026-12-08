CREATE DATABASE IF NOT EXISTS student_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_management;

CREATE TABLE IF NOT EXISTS students (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_code VARCHAR(24) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(24) DEFAULT NULL,
  department VARCHAR(80) NOT NULL,
  semester TINYINT UNSIGNED NOT NULL DEFAULT 1,
  gpa DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
  attendance_pct DECIMAL(5, 2) NOT NULL DEFAULT 100.00,
  status ENUM('Active', 'On Leave', 'Probation', 'Graduated') NOT NULL DEFAULT 'Active',
  enrollment_date DATE NOT NULL,
  notes TEXT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_students_student_code (student_code),
  UNIQUE KEY uq_students_email (email),
  KEY idx_students_department_status (department, status),
  KEY idx_students_full_name (full_name),
  KEY idx_students_gpa (gpa),
  CONSTRAINT chk_students_semester CHECK (semester BETWEEN 1 AND 12),
  CONSTRAINT chk_students_gpa CHECK (gpa BETWEEN 0.00 AND 4.00),
  CONSTRAINT chk_students_attendance CHECK (attendance_pct BETWEEN 0.00 AND 100.00)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
