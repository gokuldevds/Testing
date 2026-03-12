// ============================================================
// helpers/index.js — Reusable actions shared by all tests
// ============================================================
// Think of this as a "toolbox". Each function does one thing
// clearly. Import what you need in your test files.
// ============================================================

const { expect } = require('@playwright/test');
const {
  config,
  getCredentials,
  getApiLoginPath,
  getUiLoginPath,
  getDashboardPath,
  getDashboardHeading,
} = require('../config');

// ============================================================
// API HELPERS
// ============================================================

/**
 * Log in via the API and return the JWT token.
 *
 * Usage:
 *   const token = await loginViaApi(request, 'admin');
 */
async function loginViaApi(request, role) {
  const credentials = getCredentials(role);
  const loginUrl    = `${config.apiUrl}${getApiLoginPath(role)}`;

  const response = await request.post(loginUrl, { data: credentials });

  // Make sure the login worked — if not, the test stops here with a clear message
  expect(response.ok(), `API login failed for role "${role}". Check credentials in .env`).toBeTruthy();

  const body = await response.json();
  expect(body.token, `No token returned for role "${role}"`).toBeDefined();

  return body.token;
}

/**
 * Build the Authorization header using a JWT token.
 *
 * Usage:
 *   const headers = authHeader(token);
 *   await request.get(url, { headers });
 */
function authHeader(token) {
  return { Authorization: `Bearer ${token}` };
}

/**
 * Safely parse a response as JSON.
 * Returns null if the response isn't valid JSON (avoids crashes).
 */
async function parseJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/**
 * Extract an array from an API response body.
 * Tries several common key names before giving up.
 *
 * Example:
 *   const courses = extractArray(body, ['courses']);
 *   // Returns body.courses, or body.data, or body itself if it's already an array
 */
function extractArray(body, keys = []) {
  if (Array.isArray(body)) return body;

  for (const key of keys) {
    if (Array.isArray(body?.[key])) return body[key];
  }

  if (Array.isArray(body?.data)) return body.data;

  return [];
}

// ============================================================
// UI (BROWSER) HELPERS
// ============================================================

/**
 * Log in via the browser UI.
 * Navigates to the login page, fills the form, clicks Sign In,
 * then waits for the dashboard to appear.
 *
 * Usage:
 *   await loginViaUi(page, 'admin');
 */
async function loginViaUi(page, role) {
  const { email, password } = getCredentials(role);

  await page.goto(getUiLoginPath(role));
  await page.getByPlaceholder('name@company.com').fill(email);
  await page.getByPlaceholder('********').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Wait for the dashboard URL and heading to confirm the login worked
  await page.waitForURL(new RegExp(getDashboardPath(role)), { timeout: 15000 });
  await expect(
    page.getByRole('heading', { name: getDashboardHeading(role) })
  ).toBeVisible({ timeout: 15000 });
}

/**
 * Wait for a UI element to become visible.
 * Returns true if it appears, false if it times out (no crash).
 *
 * Usage:
 *   const visible = await isVisible(page.getByText('Welcome'));
 */
async function isVisible(locator, timeout = 10000) {
  return locator
    .waitFor({ state: 'visible', timeout })
    .then(() => true)
    .catch(() => false);
}

// ============================================================
// RESULT HELPERS
// ============================================================

/**
 * Save one parity result to a JSON file in the results folder.
 * Called once per test, after both API and UI flows finish.
 */
const fs   = require('fs');
const path = require('path');

const RESULTS_DIR = path.join(__dirname, '..', 'results');
const RUN_META_FILE = '.run-meta.json';
const RUN_META_PATH = path.join(RESULTS_DIR, RUN_META_FILE);

function isLockedPathError(error) {
  return error && (error.code === 'EBUSY' || error.code === 'EPERM');
}

function saveResult(result) {
  // Make sure the results folder exists
  fs.mkdirSync(RESULTS_DIR, { recursive: true });

  const runId = getCurrentRunId();
  const payload = runId ? { ...result, runId } : result;
  const filename = runId
    ? `${runId}-${result.id}-${Date.now()}.json`
    : `${result.id}-${Date.now()}.json`;

  fs.writeFileSync(
    path.join(RESULTS_DIR, filename),
    JSON.stringify(payload, null, 2),
  );
}

/**
 * Load every saved result JSON from the results folder.
 * Used by the report generator after all tests finish.
 */
function loadAllResults() {
  if (!fs.existsSync(RESULTS_DIR)) return [];

  const runId = getCurrentRunId();

  return fs.readdirSync(RESULTS_DIR)
    .filter((file) => {
      if (!file.endsWith('.json')) return false;
      if (file === 'summary.json' || file === RUN_META_FILE) return false;
      if (!runId) return true;
      return file.startsWith(`${runId}-`);
    })
    .map(file => JSON.parse(fs.readFileSync(path.join(RESULTS_DIR, file), 'utf8')));
}

function setCurrentRunId(runId) {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  process.env.PARITY_RUN_ID = runId;
  fs.writeFileSync(RUN_META_PATH, JSON.stringify({ runId }, null, 2));
}

function getCurrentRunId() {
  if (fs.existsSync(RUN_META_PATH)) {
    try {
      const meta = JSON.parse(fs.readFileSync(RUN_META_PATH, 'utf8'));
      if (meta?.runId) {
        process.env.PARITY_RUN_ID = meta.runId;
        return meta.runId;
      }
    } catch {
      return process.env.PARITY_RUN_ID || null;
    }
  }

  return process.env.PARITY_RUN_ID || null;
}

/**
 * Clear the results folder before a test run starts.
 * This prevents old results from mixing with new ones.
 */
function clearResults() {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });

  for (const entry of fs.readdirSync(RESULTS_DIR, { withFileTypes: true })) {
    const targetPath = path.join(RESULTS_DIR, entry.name);

    try {
      fs.rmSync(targetPath, { recursive: true, force: true });
    } catch (error) {
      if (isLockedPathError(error)) {
        console.warn(`Warning: could not clear locked result path: ${entry.name}`);
        continue;
      }

      throw error;
    }
  }
}

module.exports = {
  // API
  loginViaApi,
  authHeader,
  parseJson,
  extractArray,
  // UI
  loginViaUi,
  isVisible,
  // Results
  saveResult,
  loadAllResults,
  clearResults,
  setCurrentRunId,
  getCurrentRunId,
  RESULTS_DIR,
};
