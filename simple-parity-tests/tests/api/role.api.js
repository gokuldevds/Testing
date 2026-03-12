// ============================================================
// tests/api/role.api.js — API flows for Role Access tests
// ============================================================
// These tests check that each role (admin, faculty, student)
// can access what they should, and is BLOCKED from what they shouldn't.
// ============================================================

const { config, hasCredentials } = require('../../config');
const { loginViaApi, authHeader, parseJson, extractArray } = require('../../helpers');

// ----------------------------------------------------------
// Helper used internally: Access an endpoint that the role should NOT be allowed to use
// Expects: HTTP 401 or 403
// ----------------------------------------------------------
async function shouldBeBlocked(request, role, path, resourceLabel) {
  const token    = await loginViaApi(request, role);
  const response = await request.get(`${config.apiUrl}${path}`, { headers: authHeader(token) });
  const passed   = [401, 403].includes(response.status());

  return {
    passed,
    expected: `${role} should be blocked from ${resourceLabel} (401 or 403)`,
    observed: `HTTP ${response.status()}`,
    error:    passed ? null : `${role} was NOT blocked from ${resourceLabel}!`,
  };
}

// ----------------------------------------------------------
// Helper used internally: Access an endpoint that the role IS allowed to use
// Expects: HTTP 200 + an array in the response
// ----------------------------------------------------------
async function shouldHaveAccess(request, role, path, arrayKeys, label) {
  const token    = await loginViaApi(request, role);
  const response = await request.get(`${config.apiUrl}${path}`, { headers: authHeader(token) });
  const body     = await parseJson(response);
  const items    = extractArray(body, arrayKeys);
  const passed   = response.ok() && Array.isArray(items);

  return {
    passed,
    expected: `${role} can access ${label} (HTTP 200 with an array)`,
    observed: `HTTP ${response.status()}, ${label}=${Array.isArray(items) ? items.length : 'not an array'}`,
    error:    passed ? null : `${role} could NOT load ${label}`,
  };
}

// ----------------------------------------------------------
// Test: Admin can load all dashboard summary data
// ----------------------------------------------------------
async function apiAdminDashboard(request) {
  const token   = await loginViaApi(request, 'admin');
  const headers = authHeader(token);

  // Admin dashboard needs 4 different API calls
  const [r1, r2, r3, r4] = await Promise.all([
    request.get(`${config.apiUrl}/api/courses/getActiveandInactiveCourses`, { headers }),
    request.get(`${config.apiUrl}/api/courses/get-all-courses`,             { headers }),
    request.get(`${config.apiUrl}/api/v1/users/faculties`,                  { headers }),
    request.get(`${config.apiUrl}/api/students/get-all-students`,           { headers }),
  ]);

  const [b1, b2, b3, b4] = await Promise.all([
    parseJson(r1), parseJson(r2), parseJson(r3), parseJson(r4),
  ]);

  const allOk = r1.ok() && r2.ok() && r3.ok() && r4.ok();
  const allArrays = [
    extractArray(b1, ['courses']),
    extractArray(b2, ['courses']),
    extractArray(b3, ['faculties']),
    extractArray(b4, ['students']),
  ].every(Array.isArray);

  const passed = allOk && allArrays;

  return {
    passed,
    expected: 'All 4 admin dashboard endpoints return valid data',
    observed: `statuses: ${r1.status()}, ${r2.status()}, ${r3.status()}, ${r4.status()}`,
    error:    passed ? null : 'One or more admin dashboard APIs failed',
  };
}

// ----------------------------------------------------------
// Test: Admin can load their own profile
// ----------------------------------------------------------
async function apiAdminProfile(request) {
  const token    = await loginViaApi(request, 'admin');
  const response = await request.get(`${config.apiUrl}/api/v1/users/me`, { headers: authHeader(token) });
  const body     = await parseJson(response);
  const profile  = body?.data || body?.user || null;
  const passed   = response.ok() && !!profile?.email && profile?.role === 'admin';

  return {
    passed,
    expected: 'Admin profile endpoint returns user with email and role=admin',
    observed: `HTTP ${response.status()}, email=${profile?.email ? 'present' : 'missing'}, role=${profile?.role || 'none'}`,
    error:    passed ? null : 'Admin profile API did not return expected user data',
  };
}

// ----------------------------------------------------------
// Test: Faculty can load their own profile
// ----------------------------------------------------------
async function apiFacultyProfile(request) {
  const token    = await loginViaApi(request, 'faculty');
  const response = await request.get(`${config.apiUrl}/api/v1/users/me`, { headers: authHeader(token) });
  const body     = await parseJson(response);
  const profile  = body?.data || body?.user || null;
  const passed   = response.ok() && !!profile?.email && profile?.role === 'faculty';

  return {
    passed,
    expected: 'Faculty profile endpoint returns user with email and role=faculty',
    observed: `HTTP ${response.status()}, email=${profile?.email ? 'present' : 'missing'}, role=${profile?.role || 'none'}`,
    error:    passed ? null : 'Faculty profile API failed',
  };
}

// ----------------------------------------------------------
// Test: Faculty can see their own courses
// ----------------------------------------------------------
async function apiFacultyCourses(request) {
  return shouldHaveAccess(request, 'faculty', '/api/courses/faculty-courses', ['courses'], 'faculty courses');
}

// ----------------------------------------------------------
// Test: Faculty can see reports
// ----------------------------------------------------------
async function apiFacultyReports(request) {
  return shouldHaveAccess(request, 'faculty', '/api/courses/faculty-courses', ['courses'], 'faculty report courses');
}

// ----------------------------------------------------------
// Test: Faculty CANNOT access admin-only endpoints
// ----------------------------------------------------------
async function apiFacultyBlockedFromAdmin(request) {
  return shouldBeBlocked(request, 'faculty', '/api/v1/users/all-users', 'admin-only users list');
}

// ----------------------------------------------------------
// Test: Faculty CANNOT access student-only endpoints
// ----------------------------------------------------------
async function apiFacultyBlockedFromStudent(request) {
  return shouldBeBlocked(request, 'faculty', '/api/students/courses-with-exams', 'student-only dashboard');
}

// ----------------------------------------------------------
// Test: Student can see their own dashboard courses
// ----------------------------------------------------------
async function apiStudentDashboard(request) {
  return shouldHaveAccess(request, 'student', '/api/students/courses-with-exams', ['courses'], 'student dashboard courses');
}

// ----------------------------------------------------------
// Test: Student can see their own submissions
// ----------------------------------------------------------
async function apiStudentSubmissions(request) {
  return shouldHaveAccess(request, 'student', '/api/submissions/mine', ['submissions'], 'student submissions');
}

// ----------------------------------------------------------
// Test: Student can see their own profile
// ----------------------------------------------------------
async function apiStudentProfile(request) {
  const token    = await loginViaApi(request, 'student');
  const response = await request.get(`${config.apiUrl}/api/students/me`, { headers: authHeader(token) });
  const body     = await parseJson(response);
  const profile  = body?.data || body?.user || body || null;
  const passed   = response.ok() && !!profile?.email;

  return {
    passed,
    expected: 'Student profile endpoint returns user with email',
    observed: `HTTP ${response.status()}, email=${profile?.email ? 'present' : 'missing'}`,
    error:    passed ? null : 'Student profile API failed',
  };
}

// ----------------------------------------------------------
// Test: Student can see their performance scores
// ----------------------------------------------------------
async function apiStudentScore(request) {
  const token   = await loginViaApi(request, 'student');
  const headers = authHeader(token);

  const [coursesRes, submissionsRes] = await Promise.all([
    request.get(`${config.apiUrl}/api/students/courses-with-exams`, { headers }),
    request.get(`${config.apiUrl}/api/submissions/mine`,            { headers }),
  ]);

  const [coursesBody, submissionsBody] = await Promise.all([
    parseJson(coursesRes), parseJson(submissionsRes),
  ]);

  const courses     = extractArray(coursesBody,     ['courses']);
  const submissions = extractArray(submissionsBody, ['submissions']);
  const passed      = coursesRes.ok() && submissionsRes.ok() && Array.isArray(courses) && Array.isArray(submissions);

  return {
    passed,
    expected: 'Student score page fetches both courses and submissions successfully',
    observed: `courses=${Array.isArray(courses) ? courses.length : 'err'}, submissions=${Array.isArray(submissions) ? submissions.length : 'err'}`,
    error:    passed ? null : 'Student score APIs did not return expected data',
  };
}

// ----------------------------------------------------------
// Test: Student CANNOT access admin-only endpoints
// ----------------------------------------------------------
async function apiStudentBlockedFromAdmin(request) {
  return shouldBeBlocked(request, 'student', '/api/v1/users/all-users', 'admin-only users list');
}

// ----------------------------------------------------------
// Test: Student CANNOT access faculty-only endpoints
// ----------------------------------------------------------
async function apiStudentBlockedFromFaculty(request) {
  return shouldBeBlocked(request, 'student', '/api/courses/faculty-courses', 'faculty-only courses');
}

module.exports = {
  apiAdminDashboard,
  apiAdminProfile,
  apiFacultyProfile,
  apiFacultyCourses,
  apiFacultyReports,
  apiFacultyBlockedFromAdmin,
  apiFacultyBlockedFromStudent,
  apiStudentDashboard,
  apiStudentSubmissions,
  apiStudentProfile,
  apiStudentScore,
  apiStudentBlockedFromAdmin,
  apiStudentBlockedFromFaculty,
};
