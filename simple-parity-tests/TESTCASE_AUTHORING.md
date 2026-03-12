# Test Case Authoring Guide

Use this file as the reference for adding new parity test cases in `simple-parity-tests`.

## Goal

Each parity test checks the same scenario in two ways:

1. API flow: direct backend call
2. UI flow: browser interaction through Playwright

A test is valid only when both flows return the expected outcome and the results match.

## Folder Map

Put new code in the same pattern the project already uses:

```text
simple-parity-tests/
  tests/
    api/
      auth.api.js
      course.api.js
      role.api.js
    ui/
      auth.ui.js
      course.ui.js
      role.ui.js
    auth.spec.js
    course.spec.js
    role.spec.js
  helpers/
    runParity.js
    index.js
```

## What A New Test Needs

Every new parity test needs all 3 parts:

1. One API function in `tests/api/...`
2. One UI function in `tests/ui/...`
3. One `test(...)` block in the matching `tests/*.spec.js`

## Required Return Shape

Both API and UI functions must return this object:

```js
{
  passed: true,
  expected: 'What should happen',
  observed: 'What actually happened',
  error: null,
}
```

Rules:

- `passed` must be `true` or `false`
- `expected` must describe the intended behavior
- `observed` must contain enough detail to debug failures
- `error` should be `null` on success and a useful message on failure

## Naming Rules

Use consistent names so the report is readable.

### API function

```js
apiAdminLogin
apiCourseList
apiStudentProfile
```

### UI function

```js
uiAdminLogin
uiCourseList
uiStudentProfile
```

### Test id

Use uppercase hyphenated ids:

```text
AUTH-ADMIN-LOGIN
COURSE-CREATE
ROLE-STUDENT-PROFILE
```

### Test title

Use a readable Playwright title:

```js
test('Admin Login Parity Test', async ({ page, request }) => {
```

## Authoring Workflow

### 1. Pick the right file

- Authentication scenario: `tests/api/auth.api.js`, `tests/ui/auth.ui.js`, `tests/auth.spec.js`
- Course scenario: `tests/api/course.api.js`, `tests/ui/course.ui.js`, `tests/course.spec.js`
- Role scenario: `tests/api/role.api.js`, `tests/ui/role.ui.js`, `tests/role.spec.js`
- New feature area: create a matching `tests/api/<feature>.api.js`, `tests/ui/<feature>.ui.js`, and `tests/<feature>.spec.js`

### 2. Write the API flow

API flows should:

- authenticate if needed
- call one backend endpoint or one scenario chain
- check the response
- return the standard object shape

Template:

```js
async function apiMyNewScenario(request) {
  const token = await loginViaApi(request, 'admin');

  const response = await request.get(`${config.apiUrl}/api/your-endpoint`, {
    headers: authHeader(token),
  });

  const body = await parseJson(response);
  const passed = response.ok() && !!body?.data;

  return {
    passed,
    expected: 'HTTP 200 with data',
    observed: `HTTP ${response.status()}, data=${body?.data ? 'present' : 'missing'}`,
    error: passed ? null : 'API did not return expected data',
  };
}
```

Common helpers from `helpers/index.js`:

- `loginViaApi(request, role)`
- `authHeader(token)`
- `parseJson(response)`
- `extractArray(body, keys)`

### 3. Write the UI flow

UI flows should:

- log in if needed
- navigate to the target page
- perform the user action
- verify the visible outcome
- return the standard object shape

Template:

```js
async function uiMyNewScenario(page) {
  await loginViaUi(page, 'admin');
  await page.goto('/your-page');

  const headingVisible = await isVisible(
    page.getByRole('heading', { name: 'Your Heading' })
  );

  return {
    passed: headingVisible,
    expected: 'Your heading is visible after login',
    observed: `url=${page.url()}, headingVisible=${headingVisible}`,
    error: headingVisible ? null : 'Expected heading was not visible',
  };
}
```

Common helpers from `helpers/index.js`:

- `loginViaUi(page, role)`
- `isVisible(locator, timeout)`

### 4. Register the parity test in the spec

Always import both `test` and `expect`:

```js
const { test, expect } = require('@playwright/test');
```

Template:

```js
test('My New Scenario Parity Test', async ({ page, request }) => {
  await runParityTest({
    id: 'FEATURE-MY-NEW-SCENARIO',
    name: 'My New Scenario',
    role: 'admin',
    feature: 'your-feature',
    suite: 'Your Feature Parity Tests',
    apiFlow: () => api.apiMyNewScenario(request),
    uiFlow: () => ui.uiMyNewScenario(page),
    expect,
  });
});
```

## Full Example

### API file snippet

```js
async function apiCourseArchive(request) {
  const token = await loginViaApi(request, 'admin');

  const response = await request.post(`${config.apiUrl}/api/courses/archive/123`, {
    headers: authHeader(token),
  });

  const body = await parseJson(response);
  const passed = response.ok() && body?.success === true;

  return {
    passed,
    expected: 'HTTP 200 with success=true when archiving the course',
    observed: `HTTP ${response.status()}, success=${body?.success}`,
    error: passed ? null : 'Course archive API failed',
  };
}

module.exports = {
  apiCourseArchive,
};
```

### UI file snippet

```js
async function uiCourseArchive(page) {
  await loginViaUi(page, 'admin');
  await page.goto('/admin/course-management');

  await page.getByRole('button', { name: /Archive/i }).first().click();
  const toastVisible = await isVisible(page.getByText(/archived/i));

  return {
    passed: toastVisible,
    expected: 'Archive success message appears after archiving a course',
    observed: `url=${page.url()}, toastVisible=${toastVisible}`,
    error: toastVisible ? null : 'Archive success message did not appear',
  };
}

module.exports = {
  uiCourseArchive,
};
```

### Spec file snippet

```js
test('Course Archive Parity Test', async ({ page, request }) => {
  await runParityTest({
    id: 'COURSE-ARCHIVE',
    name: 'Course Archive',
    role: 'admin',
    feature: 'course-management',
    suite: 'Course Parity Tests',
    apiFlow: () => api.apiCourseArchive(request),
    uiFlow: () => ui.uiCourseArchive(page),
    expect,
  });
});
```

## Quality Checklist

Before considering a new test complete, check all of these:

- API and UI functions both exist
- both functions return `{ passed, expected, observed, error }`
- spec imports `expect`
- test id is unique
- `role`, `feature`, and `suite` are correct
- `observed` contains enough debugging detail
- success and failure conditions are explicit
- test runs in the correct spec file

## When To Skip A Test

Use `test.skip(...)` when the scenario depends on optional credentials or environment setup.

Example:

```js
test('Faculty Example Parity Test', async ({ page, request }) => {
  test.skip(!hasCredentials('faculty'), 'Faculty credentials not set');

  await runParityTest({
    id: 'EXAMPLE-FACULTY',
    name: 'Faculty Example',
    role: 'faculty',
    feature: 'example',
    suite: 'Example Parity Tests',
    apiFlow: () => api.apiFacultyExample(request),
    uiFlow: () => ui.uiFacultyExample(page),
    expect,
  });
});
```

## Common Mistakes

- forgetting to import `expect` in the spec file
- returning raw Playwright responses instead of the required object shape
- using vague `observed` values like `"failed"`
- mixing admin routes with faculty or student credentials
- checking UI state before the page has finished transitioning
- not exporting the new API/UI function

## Run Commands

Run the relevant suite after adding a test:

```bash
npm.cmd test
npm.cmd run test:auth
npm.cmd run test:course
npm.cmd run test:role
```

## Output Files

After the run, check the generated reports in `results/`:

- `comparison-report.csv`
- `comparison-report.xlsx`
- `comparison-graph.html`
- `summary.json`

Use those to confirm your new test appears and that API/UI status is matched.
