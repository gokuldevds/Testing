// ============================================================
// tests/auth.spec.js — Authentication Parity Tests
// ============================================================
// This file is what Playwright actually runs.
//
// Each test() block:
//   1. Runs the API flow (direct HTTP call to backend)
//   2. Runs the UI flow  (controls the browser like a human)
//   3. Compares both results and fails if they don't match
//
// To add a new test: copy an existing test block and update the
// id, name, role, apiFlow, and uiFlow sections.
// ============================================================

const { test, expect } = require('@playwright/test');
const { hasCredentials } = require('../config');
const { runParityTest } = require('../helpers/runParity');

// --- API flows (what to call on the backend) ---
const api = require('./api/auth.api');

// --- UI flows (what to do in the browser) ---
const ui = require('./ui/auth.ui');

// ============================================================
test.describe('Auth Parity Tests', () => {

  // ----------------------------------------------------------
  // Test 1: Admin login — does API and UI both work?
  // ----------------------------------------------------------
  test('Admin Login Parity Test', async ({ page, request }) => {
    await runParityTest({
      id:      'AUTH-ADMIN-LOGIN',
      name:    'Admin Login',
      role:    'admin',
      feature: 'authentication',
      suite:   'Auth Parity Tests',
      // What the API should do:
      apiFlow: () => api.apiAdminLogin(request),
      // What the browser (UI) should do:
      uiFlow:  () => ui.uiAdminLogin(page),
      expect,
    });
  });

  // ----------------------------------------------------------
  // Test 2: Wrong password — both API and UI should reject it
  // ----------------------------------------------------------
  test('Admin Invalid Login Parity Test', async ({ page, request }) => {
    await runParityTest({
      id:      'AUTH-ADMIN-INVALID-LOGIN',
      name:    'Admin Invalid Login',
      role:    'admin',
      feature: 'authentication',
      suite:   'Auth Parity Tests',
      apiFlow: () => api.apiAdminInvalidLogin(request),
      uiFlow:  () => ui.uiAdminInvalidLogin(page),
      expect,
    });
  });

  // ----------------------------------------------------------
  // Test 3: Empty form — both should reject missing fields
  // ----------------------------------------------------------
  test('Admin Login Required Fields Parity Test', async ({ page, request }) => {
    await runParityTest({
      id:      'AUTH-ADMIN-LOGIN-REQUIRED-FIELDS',
      name:    'Admin Login Required Fields',
      role:    'admin',
      feature: 'authentication',
      suite:   'Auth Parity Tests',
      apiFlow: () => api.apiLoginRequiredFields(request),
      uiFlow:  () => ui.uiLoginRequiredFields(page),
      expect,
    });
  });

  // ----------------------------------------------------------
  // Test 4: Admin forgot password — OTP step should appear
  // ----------------------------------------------------------
  test('Admin Forgot Password Parity Test', async ({ page, request }) => {
    await runParityTest({
      id:      'AUTH-ADMIN-FORGOT-PASSWORD',
      name:    'Admin Forgot Password',
      role:    'admin',
      feature: 'authentication',
      suite:   'Auth Parity Tests',
      apiFlow: () => api.apiForgotPassword(request, 'admin'),
      uiFlow:  () => ui.uiForgotPassword(page, 'admin'),
      expect,
    });
  });

  // ----------------------------------------------------------
  // Test 5: Protected route — unauthenticated access should be blocked
  // ----------------------------------------------------------
  test('Protected Route Parity Test', async ({ page, request }) => {
    await runParityTest({
      id:      'AUTH-PROTECTED-ROUTE',
      name:    'Protected Route',
      role:    'admin',
      feature: 'authentication',
      suite:   'Auth Parity Tests',
      apiFlow: () => api.apiProtectedRouteWithoutAuth(request),
      uiFlow:  () => ui.uiProtectedRouteWithoutAuth(page),
      expect,
    });
  });

  // ----------------------------------------------------------
  // Test 6: Faculty login (SKIPPED if no faculty credentials in .env)
  // ----------------------------------------------------------
  test('Faculty Login Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('faculty'), 'Faculty credentials not set in .env — skipping');

    await runParityTest({
      id:      'AUTH-FACULTY-LOGIN',
      name:    'Faculty Login',
      role:    'faculty',
      feature: 'authentication',
      suite:   'Auth Parity Tests',
      apiFlow: () => api.apiFacultyLogin(request),
      uiFlow:  () => ui.uiFacultyLogin(page),
      expect,
    });
  });

  // ----------------------------------------------------------
  // Test 7: Faculty forgot password (SKIPPED if no faculty credentials)
  // ----------------------------------------------------------
  test('Faculty Forgot Password Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('faculty'), 'Faculty credentials not set in .env — skipping');

    await runParityTest({
      id:      'AUTH-FACULTY-FORGOT-PASSWORD',
      name:    'Faculty Forgot Password',
      role:    'faculty',
      feature: 'authentication',
      suite:   'Auth Parity Tests',
      apiFlow: () => api.apiForgotPassword(request, 'faculty'),
      uiFlow:  () => ui.uiForgotPassword(page, 'faculty'),
      expect,
    });
  });

  // ----------------------------------------------------------
  // Test 8: Student login (SKIPPED if no student credentials)
  // ----------------------------------------------------------
  test('Student Login Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('student'), 'Student credentials not set in .env — skipping');

    await runParityTest({
      id:      'AUTH-STUDENT-LOGIN',
      name:    'Student Login',
      role:    'student',
      feature: 'authentication',
      suite:   'Auth Parity Tests',
      apiFlow: () => api.apiStudentLogin(request),
      uiFlow:  () => ui.uiStudentLogin(page),
      expect,
    });
  });

  // ----------------------------------------------------------
  // Test 9: Student forgot password (SKIPPED if no student credentials)
  // ----------------------------------------------------------
  test('Student Forgot Password Parity Test', async ({ page, request }) => {
    test.skip(!hasCredentials('student'), 'Student credentials not set in .env — skipping');

    await runParityTest({
      id:      'AUTH-STUDENT-FORGOT-PASSWORD',
      name:    'Student Forgot Password',
      role:    'student',
      feature: 'authentication',
      suite:   'Auth Parity Tests',
      apiFlow: () => api.apiForgotPassword(request, 'student'),
      uiFlow:  () => ui.uiForgotPassword(page, 'student'),
      expect,
    });
  });

});
