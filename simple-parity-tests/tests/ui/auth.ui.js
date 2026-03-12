// ============================================================
// tests/ui/auth.ui.js — Browser (UI) flows for Authentication tests
// ============================================================
// Each function here controls a real browser using Playwright.
// It does the same thing a human tester would do manually.
// ============================================================

const { config, getCredentials, getUiLoginPath } = require('../../config');
const { loginViaUi, isVisible } = require('../../helpers');

// ----------------------------------------------------------
// Test: Admin can log in through the browser
// Expects: Browser redirects to /admin/dashboard + heading visible
// ----------------------------------------------------------
async function uiAdminLogin(page) {
  await loginViaUi(page, 'admin'); // This helper fills the form and clicks Sign In

  const currentUrl    = page.url();
  const headingShown  = await isVisible(page.getByRole('heading', { name: 'Admin Dashboard' }));
  const passed        = currentUrl.includes('/admin/dashboard') && headingShown;

  return {
    passed,
    expected: 'Browser lands on /admin/dashboard with "Admin Dashboard" heading',
    observed: `url=${currentUrl}, headingVisible=${headingShown}`,
    error:    passed ? null : 'Admin login UI did not redirect to dashboard',
  };
}

// ----------------------------------------------------------
// Test: Wrong password shows an error message in the browser
// ----------------------------------------------------------
async function uiAdminInvalidLogin(page) {
  const { email } = getCredentials('admin');

  await page.goto('/login');
  await page.getByPlaceholder('name@company.com').fill(email);
  await page.getByPlaceholder('********').fill('wrongpassword123');

  // Click Sign In and wait for the API to respond
  await Promise.all([
    // Wait for the login API to return 401
    page.waitForResponse(r => r.url().includes('/login') && r.request().method() === 'POST')
      .catch(() => null),
    page.getByRole('button', { name: 'Sign In' }).click(),
  ]);

  // Check that an error message appeared
  const errorShown = await isVisible(page.getByText(/Invalid/i), 10000);

  return {
    passed:   errorShown,
    expected: 'An "Invalid credentials" error message appears on screen',
    observed: `errorVisible=${errorShown}, url=${page.url()}`,
    error:    errorShown ? null : 'No error message appeared for wrong password',
  };
}

// ----------------------------------------------------------
// Test: Clicking Sign In without filling the form should block you
// Expects: The email field keeps focus (browser validation)
// ----------------------------------------------------------
async function uiLoginRequiredFields(page) {
  await page.goto('/login');

  // Click Sign In without filling anything
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Check if the email field has focus (browser native validation kicks in)
  const emailIsFocused = await page
    .getByPlaceholder('name@company.com')
    .evaluate(el => el === document.activeElement)
    .catch(() => false);

  return {
    passed:   emailIsFocused,
    expected: 'Email field keeps focus when form is submitted empty',
    observed: `emailFocused=${emailIsFocused}`,
    error:    emailIsFocused ? null : 'Form did not validate required fields',
  };
}

// ----------------------------------------------------------
// Test: Forgot password form sends OTP and advances to next step
// ----------------------------------------------------------
async function uiForgotPassword(page, role) {
  const { email } = getCredentials(role);

  await page.goto('/forgot-password');

  // Select role in dropdown if it exists
  const dropdown = page.locator('select');
  if (await dropdown.count()) {
    await dropdown.selectOption(role);
  }

  await page.getByPlaceholder('name@company.com').fill(email);

  // Click "Send OTP" and wait for the API call
  await Promise.all([
    page.waitForResponse(r => r.url().includes('/api/password-reset/request-otp') && r.request().method() === 'POST'),
    page.getByRole('button', { name: /Send OTP/i }).click(),
  ]);

  // Check if the OTP input OR a success message appears
  const otpInputVisible   = await isVisible(page.getByPlaceholder('000000'));
  const successMsgVisible = await isVisible(page.getByText(/OTP sent/i));
  const passed = otpInputVisible || successMsgVisible;

  return {
    passed,
    expected: 'OTP input field or success message appears after submitting forgot-password',
    observed: `otpInputVisible=${otpInputVisible}, successMsgVisible=${successMsgVisible}`,
    error:    passed ? null : 'Forgot-password UI did not advance to OTP step',
  };
}

// ----------------------------------------------------------
// Test: Visiting a protected page without being logged in
// Expects: Browser redirects to /login
// ----------------------------------------------------------
async function uiProtectedRouteWithoutAuth(page) {
  await page.goto('/admin/dashboard');

  const currentUrl = page.url();
  const passed     = /\/login$/.test(currentUrl);

  return {
    passed,
    expected: 'Protected route redirects to /login when not authenticated',
    observed: `url=${currentUrl}`,
    error:    passed ? null : 'Protected route was accessible without login!',
  };
}

// ----------------------------------------------------------
// Test: Faculty can log in through the browser
// ----------------------------------------------------------
async function uiFacultyLogin(page) {
  await loginViaUi(page, 'faculty');

  const currentUrl   = page.url();
  const headingShown = await isVisible(page.getByRole('heading', { name: 'Faculty Dashboard' }));
  const passed       = currentUrl.includes('/faculty/dashboard') && headingShown;

  return {
    passed,
    expected: 'Browser lands on /faculty/dashboard with "Faculty Dashboard" heading',
    observed: `url=${currentUrl}, headingVisible=${headingShown}`,
    error:    passed ? null : 'Faculty login UI did not redirect to dashboard',
  };
}

// ----------------------------------------------------------
// Test: Student can log in through the browser
// ----------------------------------------------------------
async function uiStudentLogin(page) {
  await loginViaUi(page, 'student');

  const currentUrl   = page.url();
  const headingShown = await isVisible(page.getByRole('heading', { name: 'Student Dashboard' }));
  const passed       = currentUrl.includes('/student/dashboard') && headingShown;

  return {
    passed,
    expected: 'Browser lands on /student/dashboard with "Student Dashboard" heading',
    observed: `url=${currentUrl}, headingVisible=${headingShown}`,
    error:    passed ? null : 'Student login UI did not redirect to dashboard',
  };
}

module.exports = {
  uiAdminLogin,
  uiAdminInvalidLogin,
  uiLoginRequiredFields,
  uiForgotPassword,
  uiProtectedRouteWithoutAuth,
  uiFacultyLogin,
  uiStudentLogin,
};
