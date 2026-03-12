// ============================================================
// tests/ui/role.ui.js — Browser (UI) flows for Role Access tests
// ============================================================
// These tests verify that each role sees the right pages,
// and is REDIRECTED AWAY from pages they shouldn't access.
// ============================================================

const { loginViaUi, isVisible } = require('../../helpers');

// ----------------------------------------------------------
// Helper: Log in as a role, go to a page, and check if
//         specific elements are visible.
//
// Returns: { passed, expected, observed, error }
// ----------------------------------------------------------
async function checkPageLoads(page, role, path, elements, expectedDesc) {
  await loginViaUi(page, role);
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => null); // wait for page to settle

  // Check each element — all must be visible for the test to pass
  const checks = {};
  for (const [label, locator] of Object.entries(elements)) {
    checks[label] = await isVisible(locator);
  }

  const allVisible = Object.values(checks).every(Boolean);
  const checkSummary = Object.entries(checks).map(([k, v]) => `${k}=${v}`).join(', ');

  return {
    passed:   allVisible,
    expected: expectedDesc,
    observed: `url=${page.url()}, ${checkSummary}`,
    error:    allVisible ? null : `Not all required elements were visible: ${checkSummary}`,
  };
}

// ----------------------------------------------------------
// Helper: Log in as a role, try to go to a FORBIDDEN page,
//         and verify the browser redirects to /login
// ----------------------------------------------------------
async function checkPageBlocked(page, role, path) {
  await loginViaUi(page, role);
  await page.goto(path, { waitUntil: 'domcontentloaded' });

  // Wait for a redirect to /login to happen
  await page.waitForURL(/\/login$/, { timeout: 10000 }).catch(() => null);

  const currentUrl = page.url();
  const passed     = currentUrl.includes('/login');

  return {
    passed,
    expected: `${role} should be redirected to /login when visiting ${path}`,
    observed: `url=${currentUrl}`,
    error:    passed ? null : `${role} was NOT blocked from ${path}`,
  };
}

// ----------------------------------------------------------
// Test: Admin dashboard loads with all summary sections
// ----------------------------------------------------------
async function uiAdminDashboard(page) {
  return checkPageLoads(page, 'admin', '/admin/dashboard', {
    heading:  page.getByRole('heading', { name: 'Admin Dashboard' }),
    courses:  page.getByText('Total Courses').first(),
    faculty:  page.getByText('Total Faculty').first(),
    students: page.getByText('Total Students').first(),
  }, 'Admin dashboard shows heading, Total Courses, Total Faculty, Total Students');
}

// ----------------------------------------------------------
// Test: Admin profile page loads with Edit and Password buttons
// ----------------------------------------------------------
async function uiAdminProfile(page) {
  return checkPageLoads(page, 'admin', '/admin/profile', {
    editBtn:     page.getByRole('button', { name: 'Edit' }),
    passwordBtn: page.getByRole('button', { name: 'Password' }),
  }, 'Admin profile shows Edit and Password buttons');
}

// ----------------------------------------------------------
// Test: Faculty dashboard loads
// ----------------------------------------------------------
async function uiFacultyDashboard(page) {
  return checkPageLoads(page, 'faculty', '/faculty/dashboard', {
    heading: page.getByRole('heading', { name: 'Faculty Dashboard' }),
  }, 'Faculty Dashboard heading is visible');
}

// ----------------------------------------------------------
// Test: Faculty courses page loads
// ----------------------------------------------------------
async function uiFacultyCourses(page) {
  return checkPageLoads(page, 'faculty', '/faculty/view-courses', {
    heading: page.getByRole('heading', { name: 'Course Exams' }),
  }, '"Course Exams" heading is visible on faculty courses page');
}

// ----------------------------------------------------------
// Test: Faculty reports page loads
// ----------------------------------------------------------
async function uiFacultyReports(page) {
  return checkPageLoads(page, 'faculty', '/faculty/reports', {
    heading:     page.getByRole('heading', { name: 'Analytics & Reports' }),
    reportState: page.getByText(/By Group|No Courses Available/i).first(),
  }, '"Analytics & Reports" heading and a report state are visible');
}

// ----------------------------------------------------------
// Test: Faculty profile page loads with an Edit Profile button
// ----------------------------------------------------------
async function uiFacultyProfile(page) {
  return checkPageLoads(page, 'faculty', '/faculty/profile', {
    editBtn: page.getByRole('button', { name: /Edit Profile/i }),
  }, '"Edit Profile" button is visible on faculty profile page');
}

// ----------------------------------------------------------
// Test: Faculty CANNOT access admin pages — should be redirected
// ----------------------------------------------------------
async function uiFacultyBlockedFromAdmin(page) {
  return checkPageBlocked(page, 'faculty', '/admin/dashboard');
}

// ----------------------------------------------------------
// Test: Faculty CANNOT access student pages — should be redirected
// ----------------------------------------------------------
async function uiFacultyBlockedFromStudent(page) {
  return checkPageBlocked(page, 'faculty', '/student/dashboard');
}

// ----------------------------------------------------------
// Test: Student dashboard loads with exam state
// ----------------------------------------------------------
async function uiStudentDashboard(page) {
  return checkPageLoads(page, 'student', '/student/dashboard', {
    heading:    page.getByRole('heading', { name: 'Student Dashboard' }),
    examStatus: page.getByText(/Start Exam|No Exams Yet|Try Again/i).first(),
  }, 'Student Dashboard heading and an exam state are visible');
}

// ----------------------------------------------------------
// Test: Student score page loads with performance data
// ----------------------------------------------------------
async function uiStudentScore(page) {
  return checkPageLoads(page, 'student', '/student/score', {
    heading:    page.getByRole('heading', { name: 'My Performance' }),
    scoreState: page.getByText(/Accepted|No Activity Yet|Total Score/i).first(),
  }, '"My Performance" heading and a score state are visible');
}

// ----------------------------------------------------------
// Test: Student submissions page loads
// ----------------------------------------------------------
async function uiStudentSubmissions(page) {
  return checkPageLoads(page, 'student', '/student/submissions', {
    heading: page.getByRole('heading', { name: 'My Submissions' }),
  }, '"My Submissions" heading is visible');
}

// ----------------------------------------------------------
// Test: Student profile page loads with profile buttons
// ----------------------------------------------------------
async function uiStudentProfile(page) {
  return checkPageLoads(page, 'student', '/student/profile', {
    editBtn:     page.getByRole('button', { name: /Edit Profile/i }),
    passwordBtn: page.getByRole('button', { name: /Change Password/i }),
  }, '"Edit Profile" and "Change Password" buttons are visible on student profile');
}

// ----------------------------------------------------------
// Test: Student CANNOT access admin pages — should be redirected
// ----------------------------------------------------------
async function uiStudentBlockedFromAdmin(page) {
  return checkPageBlocked(page, 'student', '/admin/dashboard');
}

// ----------------------------------------------------------
// Test: Student CANNOT access faculty pages — should be redirected
// ----------------------------------------------------------
async function uiStudentBlockedFromFaculty(page) {
  return checkPageBlocked(page, 'student', '/faculty/view-courses');
}

module.exports = {
  uiAdminDashboard,
  uiAdminProfile,
  uiFacultyDashboard,
  uiFacultyCourses,
  uiFacultyReports,
  uiFacultyProfile,
  uiFacultyBlockedFromAdmin,
  uiFacultyBlockedFromStudent,
  uiStudentDashboard,
  uiStudentScore,
  uiStudentSubmissions,
  uiStudentProfile,
  uiStudentBlockedFromAdmin,
  uiStudentBlockedFromFaculty,
};
