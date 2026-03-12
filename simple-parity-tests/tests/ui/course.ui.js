// ============================================================
// tests/ui/course.ui.js — Browser (UI) flows for Course tests
// ============================================================

const { generateCourseData } = require('../../config');
const { loginViaUi, isVisible } = require('../../helpers');

// ----------------------------------------------------------
// Test: Course management page loads correctly
// Expects: Heading "Course Management" + "Add Course" button visible
// ----------------------------------------------------------
async function uiCourseList(page) {
  await loginViaUi(page, 'admin');
  await page.goto('/admin/courses', { waitUntil: 'domcontentloaded' });

  const headingVisible   = await isVisible(page.getByRole('heading', { name: 'Course Management' }), 15000);
  const addBtnVisible    = await isVisible(page.getByRole('button',  { name: 'Add Course' }),        15000);
  const passed           = headingVisible && addBtnVisible;

  return {
    passed,
    expected: '"Course Management" heading and "Add Course" button are visible',
    observed: `headingVisible=${headingVisible}, addButtonVisible=${addBtnVisible}`,
    error:    passed ? null : 'Course management page did not load properly',
  };
}

// ----------------------------------------------------------
// Test: Admin can create a new course through the browser
// Expects: After submitting the form, the new course name appears on screen
// ----------------------------------------------------------
async function uiCreateCourse(page) {
  const course = generateCourseData(); // unique data for each test run

  await loginViaUi(page, 'admin');
  await page.goto('/admin/courses', { waitUntil: 'domcontentloaded' });

  // Open the "Add Course" form
  await page.getByRole('button', { name: 'Add Course' }).click();

  // Fill in the form fields
  await page.getByPlaceholder('e.g. Data Structures').fill(course.name);
  await page.getByPlaceholder('e.g. CS101').fill(course.course_code);
  await page.getByPlaceholder('Course details...').fill(course.description);

  // Submit and wait for the API to respond
  await Promise.all([
    page.waitForResponse(r =>
      r.url().includes('/api/courses/create-course') &&
      r.request().method() === 'POST' &&
      [200, 201].includes(r.status())
    ).catch(() => null),
    page.getByRole('button', { name: 'Create Course' }).click(),
  ]);

  // Confirm the new course appears in the list
  const courseVisible = await isVisible(page.getByText(course.name), 15000);

  return {
    passed:   courseVisible,
    expected: `Newly created course "${course.name}" appears in the course list`,
    observed: `courseVisible=${courseVisible}`,
    error:    courseVisible ? null : 'Course was not visible after creation',
  };
}

// ----------------------------------------------------------
// Test: Submitting the form without required fields shows a validation error
// ----------------------------------------------------------
async function uiCourseValidation(page) {
  await loginViaUi(page, 'admin');
  await page.goto('/admin/courses', { waitUntil: 'domcontentloaded' });

  // Open the add form then immediately try to submit it empty
  await page.getByRole('button', { name: 'Add Course' }).click();
  await page.getByRole('button', { name: 'Create Course' }).click();

  // Look for any validation message on screen
  const validationShown = await isVisible(
    page.getByText(/Name and course_code are required|required|Add failed/i).first(),
    10000,
  );

  return {
    passed:   validationShown,
    expected: 'A validation error message appears when required fields are missing',
    observed: `validationVisible=${validationShown}`,
    error:    validationShown ? null : 'Form was submitted without required fields and no error appeared',
  };
}

module.exports = {
  uiCourseList,
  uiCreateCourse,
  uiCourseValidation,
};
