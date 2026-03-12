// ============================================================
// tests/role.spec.js — Role Access Parity Tests
// ============================================================
// Tests that each role (admin, faculty, student) can access
// what they're allowed to, and is blocked from the rest.
// ============================================================

const { test, expect } = require('@playwright/test');
const { hasCredentials } = require('../config');
const { runParityTest } = require('../helpers/runParity');

const api = require('./api/role.api');
const ui  = require('./ui/role.ui');

test.describe('Role Parity Tests', () => {

  // ============================================================
  // ADMIN TESTS
  // ============================================================

  test('Admin Dashboard Parity Test', async ({ page, request }) => {
    await runParityTest({
      id: 'ROLE-ADMIN-DASHBOARD', name: 'Admin Dashboard',
      role: 'admin', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiAdminDashboard(request),
      uiFlow:  () => ui.uiAdminDashboard(page),
      expect,
    });
  });

  test('Admin Profile Parity Test', async ({ page, request }) => {
    await runParityTest({
      id: 'ROLE-ADMIN-PROFILE', name: 'Admin Profile',
      role: 'admin', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiAdminProfile(request),
      uiFlow:  () => ui.uiAdminProfile(page),
      expect,
    });
  });

  // ============================================================
  // FACULTY TESTS (skipped if no faculty credentials in .env)
  // ============================================================

  test('Faculty Dashboard Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('faculty'), 'Faculty credentials not set — skipping');
    await runParityTest({
      id: 'ROLE-FACULTY-DASHBOARD', name: 'Faculty Dashboard',
      role: 'faculty', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiFacultyProfile(request), // faculty dashboard uses profile API
      uiFlow:  () => ui.uiFacultyDashboard(page),
      expect,
    });
  });

  test('Faculty Courses Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('faculty'), 'Faculty credentials not set — skipping');
    await runParityTest({
      id: 'ROLE-FACULTY-COURSES', name: 'Faculty Courses',
      role: 'faculty', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiFacultyCourses(request),
      uiFlow:  () => ui.uiFacultyCourses(page),
      expect,
    });
  });

  test('Faculty Reports Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('faculty'), 'Faculty credentials not set — skipping');
    await runParityTest({
      id: 'ROLE-FACULTY-REPORTS', name: 'Faculty Reports',
      role: 'faculty', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiFacultyReports(request),
      uiFlow:  () => ui.uiFacultyReports(page),
      expect,
    });
  });

  test('Faculty Profile Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('faculty'), 'Faculty credentials not set — skipping');
    await runParityTest({
      id: 'ROLE-FACULTY-PROFILE', name: 'Faculty Profile',
      role: 'faculty', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiFacultyProfile(request),
      uiFlow:  () => ui.uiFacultyProfile(page),
      expect,
    });
  });

  test('Faculty Blocked From Admin Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('faculty'), 'Faculty credentials not set — skipping');
    await runParityTest({
      id: 'ROLE-FACULTY-BLOCKED-ADMIN', name: 'Faculty Blocked From Admin',
      role: 'faculty', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiFacultyBlockedFromAdmin(request),
      uiFlow:  () => ui.uiFacultyBlockedFromAdmin(page),
      expect,
    });
  });

  test('Faculty Blocked From Student Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('faculty'), 'Faculty credentials not set — skipping');
    await runParityTest({
      id: 'ROLE-FACULTY-BLOCKED-STUDENT', name: 'Faculty Blocked From Student',
      role: 'faculty', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiFacultyBlockedFromStudent(request),
      uiFlow:  () => ui.uiFacultyBlockedFromStudent(page),
      expect,
    });
  });

  // ============================================================
  // STUDENT TESTS (skipped if no student credentials in .env)
  // ============================================================

  test('Student Dashboard Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('student'), 'Student credentials not set — skipping');
    await runParityTest({
      id: 'ROLE-STUDENT-DASHBOARD', name: 'Student Dashboard',
      role: 'student', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiStudentDashboard(request),
      uiFlow:  () => ui.uiStudentDashboard(page),
      expect,
    });
  });

  test('Student Score Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('student'), 'Student credentials not set — skipping');
    await runParityTest({
      id: 'ROLE-STUDENT-SCORE', name: 'Student Score',
      role: 'student', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiStudentScore(request),
      uiFlow:  () => ui.uiStudentScore(page),
      expect,
    });
  });

  test('Student Submissions Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('student'), 'Student credentials not set — skipping');
    await runParityTest({
      id: 'ROLE-STUDENT-SUBMISSIONS', name: 'Student Submissions',
      role: 'student', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiStudentSubmissions(request),
      uiFlow:  () => ui.uiStudentSubmissions(page),
      expect,
    });
  });

  test('Student Profile Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('student'), 'Student credentials not set — skipping');
    await runParityTest({
      id: 'ROLE-STUDENT-PROFILE', name: 'Student Profile',
      role: 'student', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiStudentProfile(request),
      uiFlow:  () => ui.uiStudentProfile(page),
      expect,
    });
  });

  test('Student Blocked From Admin Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('student'), 'Student credentials not set — skipping');
    await runParityTest({
      id: 'ROLE-STUDENT-BLOCKED-ADMIN', name: 'Student Blocked From Admin',
      role: 'student', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiStudentBlockedFromAdmin(request),
      uiFlow:  () => ui.uiStudentBlockedFromAdmin(page),
      expect,
    });
  });

  test('Student Blocked From Faculty Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('student'), 'Student credentials not set — skipping');
    await runParityTest({
      id: 'ROLE-STUDENT-BLOCKED-FACULTY', name: 'Student Blocked From Faculty',
      role: 'student', feature: 'role-access', suite: 'Role Parity Tests',
      apiFlow: () => api.apiStudentBlockedFromFaculty(request),
      uiFlow:  () => ui.uiStudentBlockedFromFaculty(page),
      expect,
    });
  });

});
