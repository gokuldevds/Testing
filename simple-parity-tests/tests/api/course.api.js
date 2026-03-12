// ============================================================
// tests/api/course.api.js — API flows for Course tests
// ============================================================

const { config, generateCourseData } = require('../../config');
const { loginViaApi, authHeader, parseJson, extractArray } = require('../../helpers');

// ----------------------------------------------------------
// Test: Get the list of all courses (as admin)
// Expects: HTTP 200 + a "courses" array in the response
// ----------------------------------------------------------
async function apiCourseList(request) {
  // Step 1: Log in to get a token
  const token    = await loginViaApi(request, 'admin');

  // Step 2: Hit the courses endpoint with the token
  const response = await request.get(
    `${config.apiUrl}/api/courses/getActiveandInactiveCourses`,
    { headers: authHeader(token) },
  );

  const body    = await parseJson(response);
  const courses = extractArray(body, ['courses']); // finds body.courses or body.data
  const passed  = response.ok() && Array.isArray(courses);

  return {
    passed,
    expected: 'HTTP 200 with a courses array',
    observed: `HTTP ${response.status()}, courses=${Array.isArray(courses) ? courses.length : 'not an array'}`,
    error:    passed ? null : 'Courses API did not return a valid list',
  };
}

// ----------------------------------------------------------
// Test: Create a new course (as admin)
// Expects: HTTP 201 + the new course name in the response
// ----------------------------------------------------------
async function apiCreateCourse(request) {
  const token      = await loginViaApi(request, 'admin');
  const courseData = generateCourseData(); // generates a unique course each time

  const response = await request.post(
    `${config.apiUrl}/api/courses/create-course`,
    {
      data:    courseData,
      headers: authHeader(token),
    },
  );

  const body   = await parseJson(response);
  const passed = response.status() === 201 && body?.course?.name === courseData.name;

  return {
    passed,
    expected: `HTTP 201 with course name "${courseData.name}"`,
    observed: `HTTP ${response.status()}, returned name="${body?.course?.name || 'none'}"`,
    error:    passed ? null : (body?.message || 'Course creation API failed'),
  };
}

// ----------------------------------------------------------
// Test: Try to create a course WITHOUT required fields
// Expects: HTTP 400 with a "required" error message
// ----------------------------------------------------------
async function apiCourseValidation(request) {
  const token    = await loginViaApi(request, 'admin');
  const response = await request.post(
    `${config.apiUrl}/api/courses/create-course`,
    {
      data:    { description: 'Only description, missing name and code' },
      headers: authHeader(token),
    },
  );

  const body   = await parseJson(response);
  const passed = response.status() === 400 && /required/i.test(body?.message || '');

  return {
    passed,
    expected: 'HTTP 400 with a "required fields" error message',
    observed: `HTTP ${response.status()}, message="${body?.message || 'none'}"`,
    error:    passed ? null : 'API accepted a course with missing required fields!',
  };
}

module.exports = {
  apiCourseList,
  apiCreateCourse,
  apiCourseValidation,
};
