# 🔍 CodeZero — Simple Parity Tests

> Test that your **API and UI always agree** — in plain, easy-to-read code.

---

## What is a Parity Test?

A parity test runs the **same scenario twice** — once directly against the API (backend),
and once through the browser (frontend). If both pass and agree, ✅. If they disagree, ❌.

Example: "Admin Login" parity test:
- **API flow** → POST `/api/v1/users/login` → expects HTTP 200 + token
- **UI flow** → Opens browser → fills login form → expects dashboard heading to appear
- **Comparison** → Both passed? → `matched` ✅ | One failed? → `mismatch` ❌

---

## 📁 Folder Structure

```
simple-parity-tests/
│
├── config.js              ← All settings (URLs, credentials, helpers)
│
├── helpers/
│   ├── index.js           ← Reusable actions: loginViaApi, loginViaUi, etc.
│   ├── runParity.js       ← Core: runs API + UI flow, compares, saves result
│   ├── globalSetup.js     ← Clears old results before tests start
│   └── globalTeardown.js  ← Generates CSV + HTML report after tests finish
│
├── tests/
│   ├── api/
│   │   ├── auth.api.js    ← API flows for authentication tests
│   │   ├── course.api.js  ← API flows for course management tests
│   │   └── role.api.js    ← API flows for role-access tests
│   │
│   ├── ui/
│   │   ├── auth.ui.js     ← Browser flows for authentication tests
│   │   ├── course.ui.js   ← Browser flows for course management tests
│   │   └── role.ui.js     ← Browser flows for role-access tests
│   │
│   ├── auth.spec.js       ← Test file: pairs API + UI for auth
│   ├── course.spec.js     ← Test file: pairs API + UI for courses
│   └── role.spec.js       ← Test file: pairs API + UI for roles
│
├── results/               ← Auto-generated after each test run
│   ├── *.json             ← One result file per test
│   ├── comparison-report.csv
│   ├── comparison-graph.html
│   └── summary.json
│
├── .env.example           ← Copy this to .env and fill in your values
├── playwright.config.js
└── package.json
```

---

## 🚀 Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Install the browser
```bash
npm run install-browsers
```

### 3. Set up your .env file
```bash
cp .env.example .env
```
Then open `.env` and fill in your real URLs and credentials.

---

## ▶️ Running Tests

```bash
# Run all tests
npm test

# Run only authentication tests
npm run test:auth

# Run only course tests
npm run test:course

# Run only role-access tests
npm run test:role

# Run with browser window visible (good for debugging)
npm run test:headed

# View the Playwright HTML report
npm run report
```

---

## 📊 Reports

After every test run, these files are created in `results/`:

| File | Description |
|------|-------------|
| `comparison-report.csv` | Spreadsheet-style results — open in Excel |
| `comparison-graph.html` | Visual summary in a browser |
| `summary.json` | Machine-readable full summary |

---

## ➕ How to Add a New Test

### Step 1 — Write the API flow
Open `tests/api/your-feature.api.js` and add a function:

```js
async function apiMyNewTest(request) {
  const token    = await loginViaApi(request, 'admin');
  const response = await request.get(`${config.apiUrl}/api/your-endpoint`, {
    headers: authHeader(token),
  });
  const body   = await parseJson(response);
  const passed = response.ok() && !!body?.data;

  return {
    passed,
    expected: 'HTTP 200 with data',
    observed: `HTTP ${response.status()}, data=${body?.data ? 'present' : 'missing'}`,
    error:    passed ? null : 'API did not return expected data',
  };
}
```

### Step 2 — Write the UI flow
Open `tests/ui/your-feature.ui.js` and add a function:

```js
async function uiMyNewTest(page) {
  await loginViaUi(page, 'admin');
  await page.goto('/your-page');
  const headingVisible = await isVisible(page.getByRole('heading', { name: 'Your Heading' }));

  return {
    passed:   headingVisible,
    expected: 'Your heading is visible after login',
    observed: `headingVisible=${headingVisible}`,
    error:    headingVisible ? null : 'Heading was not found on page',
  };
}
```

### Step 3 — Add the test block in the spec file
Open `tests/your-feature.spec.js` and add:

```js
test('My New Test Parity Test', async ({ page, request }) => {
  await runParityTest({
    id:      'FEATURE-MY-NEW-TEST',
    name:    'My New Test',
    role:    'admin',
    feature: 'your-feature',
    suite:   'Your Suite Name',
    apiFlow: () => api.apiMyNewTest(request),
    uiFlow:  () => ui.uiMyNewTest(page),
    expect,
  });
});
```

That's it! ✅

---

## 🧠 How `runParityTest` Works (simplified)

```
runParityTest()
  ├── runFlow(apiFlow)  → calls your API function, catches errors, measures time
  ├── runFlow(uiFlow)   → calls your UI function, catches errors, measures time
  ├── Compares results  → matched / mismatch
  ├── Saves to results/ → one JSON file per test
  └── expect()          → marks the Playwright test as PASS or FAIL
```

---

## ❓ FAQ

**Q: My faculty/student tests are being skipped. Why?**
A: Set `FACULTY_EMAIL`, `FACULTY_PASSWORD`, `STUDENT_EMAIL`, `STUDENT_PASSWORD` in your `.env` file.

**Q: How do I see which tests passed in the terminal?**
A: Every test prints a short summary line like:
```
[AUTH-ADMIN-LOGIN] Admin Login
  API: PASS | UI: PASS | Match: matched
```

**Q: A test failed. How do I debug it?**
A: Run with `--headed` to see the browser: `npm run test:headed`
Or open `playwright-report/index.html` after the run.
