// ============================================================
// Mock Data for Exam & Result Management Module (UAMP)
// TODO: Replace all mock data with API calls to backend
// ============================================================

// --- USERS ---
export const users = [
  { id: 'U001', name: 'Dr. Anil Sharma',    role: 'Faculty', email: 'anil.sharma@uamp.edu',    department: 'Computer Science' },
  { id: 'U002', name: 'Prof. Rekha Verma',  role: 'HoD',     email: 'rekha.verma@uamp.edu',    department: 'Computer Science' },
  { id: 'U003', name: 'Mr. Rajesh Kumar',   role: 'Admin',   email: 'rajesh.kumar@uamp.edu',   department: 'Examination Cell' },
  { id: 'U004', name: 'Priya Patel',        role: 'Student', email: 'priya.patel@uamp.edu',    department: 'Computer Science', enrollmentNo: 'EN2024CS001', semester: 5, cgpa: 8.74 },
  { id: 'U005', name: 'Rahul Mehta',        role: 'Student', email: 'rahul.mehta@uamp.edu',    department: 'Computer Science', enrollmentNo: 'EN2024CS002', semester: 5, cgpa: 7.56 },
  { id: 'U006', name: 'Sneha Gupta',        role: 'Student', email: 'sneha.gupta@uamp.edu',    department: 'Computer Science', enrollmentNo: 'EN2024CS003', semester: 5, cgpa: 9.12 },
  { id: 'U007', name: 'Amit Singh',         role: 'Student', email: 'amit.singh@uamp.edu',     department: 'Computer Science', enrollmentNo: 'EN2024CS004', semester: 5, cgpa: 6.23 },
  { id: 'U008', name: 'Neha Agarwal',       role: 'Student', email: 'neha.agarwal@uamp.edu',   department: 'Computer Science', enrollmentNo: 'EN2024CS005', semester: 5, cgpa: 8.05 },
  { id: 'U009', name: 'Vikram Joshi',       role: 'Student', email: 'vikram.joshi@uamp.edu',   department: 'Computer Science', enrollmentNo: 'EN2024CS006', semester: 5, cgpa: 5.48 },
  { id: 'U010', name: 'Kavita Rao',         role: 'Student', email: 'kavita.rao@uamp.edu',     department: 'Computer Science', enrollmentNo: 'EN2024CS007', semester: 5, cgpa: 7.89 },
  { id: 'U011', name: 'Deepak Tiwari',      role: 'Student', email: 'deepak.tiwari@uamp.edu',  department: 'Computer Science', enrollmentNo: 'EN2024CS008', semester: 5, cgpa: 4.32 },
  { id: 'U012', name: 'Ananya Iyer',        role: 'Student', email: 'ananya.iyer@uamp.edu',    department: 'Computer Science', enrollmentNo: 'EN2024CS009', semester: 5, cgpa: 8.91 },
  { id: 'U013', name: 'Rohan Deshmukh',     role: 'Student', email: 'rohan.d@uamp.edu',        department: 'Computer Science', enrollmentNo: 'EN2024CS010', semester: 5, cgpa: 7.15 },
];

// Helper to get students only
export const students = users.filter((u) => u.role === 'Student');

// --- SUBJECTS ---
export const subjects = [
  { code: 'CS501', name: 'Data Structures & Algorithms', semester: 5, credits: 4 },
  { code: 'CS502', name: 'Database Management Systems',  semester: 5, credits: 4 },
  { code: 'CS503', name: 'Operating Systems',            semester: 5, credits: 3 },
  { code: 'CS504', name: 'Computer Networks',            semester: 5, credits: 3 },
  { code: 'CS505', name: 'Software Engineering',         semester: 5, credits: 3 },
];

// --- SESSIONS ---
export const sessions = [
  { id: 'S2024', label: '2024-25 (Odd)' },
  { id: 'S2025', label: '2024-25 (Even)' },
];

// --- SEMESTERS ---
export const semesters = [
  { id: 1, label: 'Semester 1' },
  { id: 2, label: 'Semester 2' },
  { id: 3, label: 'Semester 3' },
  { id: 4, label: 'Semester 4' },
  { id: 5, label: 'Semester 5' },
  { id: 6, label: 'Semester 6' },
  { id: 7, label: 'Semester 7' },
  { id: 8, label: 'Semester 8' },
];

// --- TIME SLOTS ---
export const timeSlots = [
  '09:00 AM - 12:00 PM',
  '10:00 AM - 01:00 PM',
  '02:00 PM - 05:00 PM',
];

// --- STUDENT MARKS (per subject, for all students) ---
export const studentMarks = [
  // CS501 - Data Structures & Algorithms
  { studentId: 'U004', subjectCode: 'CS501', internal: 36, external: 52, total: 88, grade: 'A+' },
  { studentId: 'U005', subjectCode: 'CS501', internal: 28, external: 40, total: 68, grade: 'B'  },
  { studentId: 'U006', subjectCode: 'CS501', internal: 40, external: 55, total: 95, grade: 'O'  },
  { studentId: 'U007', subjectCode: 'CS501', internal: 20, external: 30, total: 50, grade: 'C'  },
  { studentId: 'U008', subjectCode: 'CS501', internal: 33, external: 45, total: 78, grade: 'A'  },
  { studentId: 'U009', subjectCode: 'CS501', internal: 15, external: 22, total: 37, grade: 'F'  },
  { studentId: 'U010', subjectCode: 'CS501', internal: 30, external: 42, total: 72, grade: 'B+' },
  { studentId: 'U011', subjectCode: 'CS501', internal: 12, external: 18, total: 30, grade: 'F'  },
  { studentId: 'U012', subjectCode: 'CS501', internal: 38, external: 50, total: 88, grade: 'A+' },
  { studentId: 'U013', subjectCode: 'CS501', internal: 26, external: 38, total: 64, grade: 'B'  },

  // CS502 - Database Management Systems
  { studentId: 'U004', subjectCode: 'CS502', internal: 34, external: 48, total: 82, grade: 'A'  },
  { studentId: 'U005', subjectCode: 'CS502', internal: 30, external: 44, total: 74, grade: 'B+' },
  { studentId: 'U006', subjectCode: 'CS502', internal: 38, external: 54, total: 92, grade: 'O'  },
  { studentId: 'U007', subjectCode: 'CS502', internal: 22, external: 28, total: 50, grade: 'C'  },
  { studentId: 'U008', subjectCode: 'CS502', internal: 32, external: 46, total: 78, grade: 'A'  },
  { studentId: 'U009', subjectCode: 'CS502', internal: 18, external: 25, total: 43, grade: 'D'  },
  { studentId: 'U010', subjectCode: 'CS502', internal: 29, external: 41, total: 70, grade: 'B'  },
  { studentId: 'U011', subjectCode: 'CS502', internal: 14, external: 20, total: 34, grade: 'F'  },
  { studentId: 'U012', subjectCode: 'CS502', internal: 37, external: 52, total: 89, grade: 'A+' },
  { studentId: 'U013', subjectCode: 'CS502', internal: 25, external: 36, total: 61, grade: 'B'  },

  // CS503 - Operating Systems
  { studentId: 'U004', subjectCode: 'CS503', internal: 35, external: 50, total: 85, grade: 'A+' },
  { studentId: 'U005', subjectCode: 'CS503', internal: 27, external: 38, total: 65, grade: 'B'  },
  { studentId: 'U006', subjectCode: 'CS503', internal: 39, external: 56, total: 95, grade: 'O'  },
  { studentId: 'U007', subjectCode: 'CS503', internal: 19, external: 26, total: 45, grade: 'D'  },
  { studentId: 'U008', subjectCode: 'CS503', internal: 31, external: 44, total: 75, grade: 'B+' },
  { studentId: 'U009', subjectCode: 'CS503', internal: 16, external: 24, total: 40, grade: 'D'  },
  { studentId: 'U010', subjectCode: 'CS503', internal: 28, external: 40, total: 68, grade: 'B'  },
  { studentId: 'U011', subjectCode: 'CS503', internal: 10, external: 15, total: 25, grade: 'F'  },
  { studentId: 'U012', subjectCode: 'CS503', internal: 36, external: 51, total: 87, grade: 'A+' },
  { studentId: 'U013', subjectCode: 'CS503', internal: 24, external: 35, total: 59, grade: 'C'  },

  // CS504 - Computer Networks
  { studentId: 'U004', subjectCode: 'CS504', internal: 33, external: 47, total: 80, grade: 'A'  },
  { studentId: 'U005', subjectCode: 'CS504', internal: 29, external: 42, total: 71, grade: 'B+' },
  { studentId: 'U006', subjectCode: 'CS504', internal: 37, external: 53, total: 90, grade: 'O'  },
  { studentId: 'U007', subjectCode: 'CS504', internal: 21, external: 29, total: 50, grade: 'C'  },
  { studentId: 'U008', subjectCode: 'CS504', internal: 30, external: 43, total: 73, grade: 'B+' },
  { studentId: 'U009', subjectCode: 'CS504', internal: 17, external: 23, total: 40, grade: 'D'  },
  { studentId: 'U010', subjectCode: 'CS504', internal: 31, external: 45, total: 76, grade: 'A'  },
  { studentId: 'U011', subjectCode: 'CS504', internal: 13, external: 19, total: 32, grade: 'F'  },
  { studentId: 'U012', subjectCode: 'CS504', internal: 35, external: 49, total: 84, grade: 'A+' },
  { studentId: 'U013', subjectCode: 'CS504', internal: 27, external: 39, total: 66, grade: 'B'  },

  // CS505 - Software Engineering
  { studentId: 'U004', subjectCode: 'CS505', internal: 37, external: 51, total: 88, grade: 'A+' },
  { studentId: 'U005', subjectCode: 'CS505', internal: 26, external: 37, total: 63, grade: 'B'  },
  { studentId: 'U006', subjectCode: 'CS505', internal: 40, external: 55, total: 95, grade: 'O'  },
  { studentId: 'U007', subjectCode: 'CS505', internal: 23, external: 32, total: 55, grade: 'C'  },
  { studentId: 'U008', subjectCode: 'CS505', internal: 34, external: 48, total: 82, grade: 'A'  },
  { studentId: 'U009', subjectCode: 'CS505', internal: 14, external: 20, total: 34, grade: 'F'  },
  { studentId: 'U010', subjectCode: 'CS505', internal: 32, external: 46, total: 78, grade: 'A'  },
  { studentId: 'U011', subjectCode: 'CS505', internal: 11, external: 16, total: 27, grade: 'F'  },
  { studentId: 'U012', subjectCode: 'CS505', internal: 39, external: 53, total: 92, grade: 'O'  },
  { studentId: 'U013', subjectCode: 'CS505', internal: 28, external: 40, total: 68, grade: 'B'  },
];

// --- DATESHEETS ---
export const datesheets = [
  // Sessional Exams
  { id: 'DS001', type: 'Sessional',     subjectCode: 'CS501', subjectName: 'Data Structures & Algorithms', date: '2026-03-15', timeSlot: '09:00 AM - 12:00 PM', semester: 5, session: 'S2025', status: 'Published' },
  { id: 'DS002', type: 'Sessional',     subjectCode: 'CS502', subjectName: 'Database Management Systems',  date: '2026-03-17', timeSlot: '09:00 AM - 12:00 PM', semester: 5, session: 'S2025', status: 'Published' },
  { id: 'DS003', type: 'Sessional',     subjectCode: 'CS503', subjectName: 'Operating Systems',            date: '2026-03-19', timeSlot: '02:00 PM - 05:00 PM', semester: 5, session: 'S2025', status: 'Published' },
  { id: 'DS004', type: 'Sessional',     subjectCode: 'CS504', subjectName: 'Computer Networks',            date: '2026-03-21', timeSlot: '10:00 AM - 01:00 PM', semester: 5, session: 'S2025', status: 'Draft' },

  // End-Semester Exams
  { id: 'DS005', type: 'End-Semester',   subjectCode: 'CS501', subjectName: 'Data Structures & Algorithms', date: '2026-05-10', timeSlot: '09:00 AM - 12:00 PM', semester: 5, session: 'S2025', status: 'Published' },
  { id: 'DS006', type: 'End-Semester',   subjectCode: 'CS502', subjectName: 'Database Management Systems',  date: '2026-05-13', timeSlot: '09:00 AM - 12:00 PM', semester: 5, session: 'S2025', status: 'Published' },
  { id: 'DS007', type: 'End-Semester',   subjectCode: 'CS503', subjectName: 'Operating Systems',            date: '2026-05-16', timeSlot: '02:00 PM - 05:00 PM', semester: 5, session: 'S2025', status: 'Draft' },
  { id: 'DS008', type: 'End-Semester',   subjectCode: 'CS504', subjectName: 'Computer Networks',            date: '2026-05-19', timeSlot: '10:00 AM - 01:00 PM', semester: 5, session: 'S2025', status: 'Draft' },
  { id: 'DS009', type: 'End-Semester',   subjectCode: 'CS505', subjectName: 'Software Engineering',         date: '2026-05-22', timeSlot: '09:00 AM - 12:00 PM', semester: 5, session: 'S2025', status: 'Draft' },
];

// --- ROLE-BASED MENU ITEMS ---
export const menuConfig = {
  Student: [
    { label: 'My Results',    path: '/student/results',    icon: 'ClipboardList' },
  ],
  Faculty: [
    { label: 'Upload Marks',  path: '/faculty/upload-marks', icon: 'Upload' },
  ],
  Admin: [
    { label: 'Create Datesheet', path: '/admin/datesheet',  icon: 'CalendarPlus' },
  ],
  HoD: [
    { label: 'Analytics',     path: '/hod/analytics',      icon: 'BarChart3' },
  ],
};
