// ============================================================
// config.js — All your app settings in one place
// ============================================================
// Copy .env.example to .env and fill in your real values.
// If you don't set them, the defaults below will be used.
// ============================================================

require('dotenv').config();

const config = {
  // The URL of your frontend (React/Vite app)
  appUrl: process.env.APP_URL || 'http://localhost:5173',

  // The URL of your backend (Express/Node API)
  apiUrl: process.env.API_URL || 'http://localhost:3000',

  // Admin credentials (required — tests will fail without these)
  adminEmail:    process.env.ADMIN_EMAIL    || 'admin@example.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'qwerty',

  // Faculty credentials (optional — related tests will be skipped if missing)
  facultyEmail:    process.env.FACULTY_EMAIL    || '',
  facultyPassword: process.env.FACULTY_PASSWORD || '',

  // Student credentials (optional — related tests will be skipped if missing)
  studentEmail:    process.env.STUDENT_EMAIL    || '',
  studentPassword: process.env.STUDENT_PASSWORD || '',
};

// -----------------------------------------------------------
// Helper: Does a given role have credentials set?
// Used by test files to decide whether to skip a test.
// -----------------------------------------------------------
function hasCredentials(role) {
  if (role === 'admin')   return !!(config.adminEmail && config.adminPassword);
  if (role === 'faculty') return !!(config.facultyEmail && config.facultyPassword);
  if (role === 'student') return !!(config.studentEmail && config.studentPassword);
  return false;
}

// -----------------------------------------------------------
// Helper: Return { email, password } for a given role
// -----------------------------------------------------------
function getCredentials(role) {
  if (role === 'admin')   return { email: config.adminEmail,   password: config.adminPassword   };
  if (role === 'faculty') return { email: config.facultyEmail, password: config.facultyPassword };
  if (role === 'student') return { email: config.studentEmail, password: config.studentPassword };
  throw new Error(`Unknown role: "${role}"`);
}

// -----------------------------------------------------------
// Helper: Which API path does a role use to log in?
// -----------------------------------------------------------
function getApiLoginPath(role) {
  return role === 'student' ? '/api/students/login' : '/api/v1/users/login';
}

// -----------------------------------------------------------
// Helper: Which UI (browser) URL does a role use to log in?
// -----------------------------------------------------------
function getUiLoginPath(role) {
  if (role === 'faculty') return '/faculty/login';
  if (role === 'student') return '/student/login';
  return '/login'; // admin
}

// -----------------------------------------------------------
// Helper: Where should the browser land after a successful login?
// -----------------------------------------------------------
function getDashboardPath(role) {
  if (role === 'faculty') return '/faculty/dashboard';
  if (role === 'student') return '/student/dashboard';
  return '/admin/dashboard'; // admin
}

// -----------------------------------------------------------
// Helper: What heading text should the dashboard show?
// -----------------------------------------------------------
function getDashboardHeading(role) {
  if (role === 'faculty') return 'Faculty Dashboard';
  if (role === 'student') return 'Student Dashboard';
  return 'Admin Dashboard'; // admin
}

// -----------------------------------------------------------
// Helper: Generate unique test data so each run doesn't clash
// -----------------------------------------------------------
function generateCourseData() {
  const timestamp = Date.now();
  return {
    name:               `Test Course ${timestamp}`,
    course_code:        `TC${String(timestamp).slice(-6)}`,
    description:        `Auto-generated test course`,
    is_active:          true,
    allowed_violations: 3,
  };
}

module.exports = {
  config,
  hasCredentials,
  getCredentials,
  getApiLoginPath,
  getUiLoginPath,
  getDashboardPath,
  getDashboardHeading,
  generateCourseData,
};
