// ============================================================
// helpers/runParity.js — The core of the parity framework
// ============================================================
// This is what makes the framework "parity" — it runs the same
// test scenario against BOTH the API and the UI, then compares
// whether both passed or failed.
//
// You don't need to edit this file. Just use runParityTest()
// in your test files.
// ============================================================

const { saveResult } = require('./index');

/**
 * Run one test flow (API or UI) and capture the result.
 *
 * @param {Function} flowFn - An async function that performs the test
 * @returns {{ status, durationMs, expected, observed, error }}
 */
async function runFlow(flowFn) {
  const startTime = Date.now();

  try {
    // flowFn should return an object like:
    // { passed: true/false, expected: '...', observed: '...', error: '...' }
    const result = await flowFn();
    const durationMs = Date.now() - startTime;

    return {
      status:     result.passed ? 'pass' : 'fail',
      durationMs,
      expected:   result.expected  || '',
      observed:   result.observed  || '',
      error:      result.passed ? null : (result.error || 'Flow failed'),
    };

  } catch (err) {
    // If the flow crashes with an exception, mark it as failed
    return {
      status:     'fail',
      durationMs: Date.now() - startTime,
      expected:   '',
      observed:   '',
      error:      err?.message || String(err),
    };
  }
}

/**
 * Run a parity test: run both API and UI flows, compare them,
 * save the result, and assert both passed and matched.
 *
 * @param {Object} options
 * @param {string}   options.id        - Unique test ID e.g. 'AUTH-ADMIN-LOGIN'
 * @param {string}   options.name      - Human-readable test name
 * @param {string}   options.role      - 'admin' | 'faculty' | 'student'
 * @param {string}   options.feature   - Feature group e.g. 'authentication'
 * @param {string}   options.suite     - Suite name e.g. 'Auth Parity Tests'
 * @param {Function} options.apiFlow   - Async function that runs the API test
 * @param {Function} options.uiFlow    - Async function that runs the UI test
 * @param {Object}   options.expect    - Playwright expect() — passed in from test
 */
async function runParityTest({ id, name, role, feature, suite, apiFlow, uiFlow, expect }) {
  // Step 1: Run the API flow
  const apiResult = await runFlow(apiFlow);

  // Step 2: Run the UI flow
  const uiResult  = await runFlow(uiFlow);

  // Step 3: Compare — did both have the same outcome?
  const bothMatch = apiResult.status === uiResult.status;
  const bothPass  = apiResult.status === 'pass' && uiResult.status === 'pass';

  // Step 4: Build the final result object (this gets saved to a JSON file)
  const result = {
    id,
    name,
    role,
    feature,
    suite,
    executedAt:   new Date().toISOString(),
    apiStatus:    apiResult.status,
    uiStatus:     uiResult.status,
    comparison:   bothMatch ? 'matched' : 'mismatch',
    finalResult:  bothPass  ? 'pass'    : 'review',
    apiExpected:  apiResult.expected,
    uiExpected:   uiResult.expected,
    apiObserved:  apiResult.observed,
    uiObserved:   uiResult.observed,
    apiError:     apiResult.error,
    uiError:      uiResult.error,
    apiDurationMs: apiResult.durationMs,
    uiDurationMs:  uiResult.durationMs,
  };

  // Step 5: Save result to file (report will read these later)
  saveResult(result);

  // Step 6: Print a clear summary to the terminal
  console.log(`\n[${id}] ${name}`);
  console.log(`  API: ${apiResult.status.toUpperCase()} | UI: ${uiResult.status.toUpperCase()} | Match: ${result.comparison}`);
  if (apiResult.error) console.log(`  API Error: ${apiResult.error}`);
  if (uiResult.error)  console.log(`  UI Error : ${uiResult.error}`);

  // Step 7: Assert — this is what marks the Playwright test as PASS or FAIL
  expect(apiResult.status, `API flow failed: ${apiResult.error}`).toBe('pass');
  expect(uiResult.status,  `UI flow failed: ${uiResult.error}` ).toBe('pass');
  expect(result.comparison, 'API and UI results do not match!').toBe('matched');
}

module.exports = { runParityTest };
