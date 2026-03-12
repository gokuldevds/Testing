// ============================================================
// tests/course.spec.js — Course Management Parity Tests
// ============================================================

const { test, expect } = require('@playwright/test');
const { runParityTest } = require('../helpers/runParity');

const api = require('./api/course.api');
const ui  = require('./ui/course.ui');

test.describe('Course Parity Tests', () => {

  // ----------------------------------------------------------
  // Test 1: Course list loads for admin in both API and UI
  // ----------------------------------------------------------
  test('Course List Parity Test', async ({ page, request }) => {
    await runParityTest({
      id:      'COURSE-LIST',
      name:    'Course List',
      role:    'admin',
      feature: 'course-management',
      suite:   'Course Parity Tests',
      apiFlow: () => api.apiCourseList(request),
      uiFlow:  () => ui.uiCourseList(page),
      expect,
    });
  });

  // ----------------------------------------------------------
  // Test 2: Admin can create a course via API and UI
  // ----------------------------------------------------------
  test('Create Course Parity Test', async ({ page, request }) => {
    await runParityTest({
      id:      'COURSE-CREATE',
      name:    'Create Course',
      role:    'admin',
      feature: 'course-management',
      suite:   'Course Parity Tests',
      apiFlow: () => api.apiCreateCourse(request),
      uiFlow:  () => ui.uiCreateCourse(page),
      expect,
    });
  });

  // ----------------------------------------------------------
  // Test 3: Missing required fields is rejected by both API and UI
  // ----------------------------------------------------------
  test('Create Course Validation Parity Test', async ({ page, request }) => {
    await runParityTest({
      id:      'COURSE-CREATE-VALIDATION',
      name:    'Create Course Validation',
      role:    'admin',
      feature: 'course-management',
      suite:   'Course Parity Tests',
      apiFlow: () => api.apiCourseValidation(request),
      uiFlow:  () => ui.uiCourseValidation(page),
      expect,
    });
  });

});
