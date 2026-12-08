USE student_management;

INSERT INTO students (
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
) VALUES
  ('STU-2026-001', 'Aarav Sharma', 'aarav.sharma@university.edu', '+91 98765 43210', 'Computer Science', 6, 3.84, 94.50, 'Active', '2024-08-12', 'Dean''s list honors; specialization in distributed systems.'),
  ('STU-2026-002', 'Priya Nair', 'priya.nair@university.edu', '+91 98201 11234', 'Data Science', 4, 3.92, 97.20, 'Active', '2025-01-15', 'Undergraduate research assistant in NLP lab.'),
  ('STU-2026-003', 'Rohan Verma', 'rohan.verma@university.edu', '+91 98112 77890', 'Electrical Engineering', 5, 3.18, 86.00, 'Active', '2024-08-14', 'Robotics club embedded systems lead.'),
  ('STU-2026-004', 'Ananya Patel', 'ananya.patel@university.edu', '+91 97654 22019', 'Business Analytics', 8, 3.76, 91.80, 'Graduated', '2023-08-10', 'Completed capstone project with distinction.'),
  ('STU-2026-005', 'Kabir Mehta', 'kabir.mehta@university.edu', '+91 99001 44556', 'Computer Science', 3, 2.15, 68.40, 'Probation', '2025-08-18', 'Assigned academic mentor for mid-term recovery plan.'),
  ('STU-2026-006', 'Sneha Iyer', 'sneha.iyer@university.edu', '+91 98450 66712', 'Mechanical Engineering', 6, 3.54, 89.50, 'Active', '2024-08-12', 'SAE Baja suspension sub-team member.'),
  ('STU-2026-007', 'Vikram Joshi', 'vikram.joshi@university.edu', '+91 97111 88321', 'Information Technology', 4, 3.41, 82.00, 'On Leave', '2025-01-16', 'Approved medical leave for Spring term.'),
  ('STU-2026-008', 'Meera Krishnan', 'meera.krishnan@university.edu', '+91 98980 55432', 'Data Science', 6, 3.89, 95.80, 'Active', '2024-08-12', 'Published paper on time-series anomaly detection.'),
  ('STU-2026-009', 'Aditya Kulkarni', 'aditya.kulkarni@university.edu', '+91 97300 33129', 'Computer Science', 2, 3.62, 93.00, 'Active', '2026-01-10', 'Competitive programming finalist.'),
  ('STU-2026-010', 'Divya Bansal', 'divya.bansal@university.edu', '+91 98109 64201', 'Business Analytics', 5, 3.47, 90.25, 'Active', '2024-08-14', 'Focus track in financial risk modeling.'),
  ('STU-2026-011', 'Siddharth Rao', 'siddharth.rao@university.edu', '+91 99801 77410', 'Electrical Engineering', 7, 3.68, 92.10, 'Active', '2023-08-14', 'VLSI verification teaching assistant.'),
  ('STU-2026-012', 'Neha Kapoor', 'neha.kapoor@university.edu', '+91 98712 90876', 'Information Technology', 8, 3.95, 98.00, 'Graduated', '2023-08-10', 'Gold medalist in Information Technology.');
