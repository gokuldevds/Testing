// ============================================================
// tests/api/auth.api.js — API flows for Authentication tests
// ============================================================
// Each function here calls the backend API directly (no browser)
// and returns: { passed, expected, observed, error }
//
// "passed" = true means the API behaved correctly.
// "passed" = false means something went wrong.
// ============================================================

const { config, getCredentials, getApiLoginPath } = require('../../config');
const { loginViaApi, authHeader, parseJson } = require('../../helpers');

// ----------------------------------------------------------
// Test: Admin login with correct credentials
// Expects: HTTP 200 + a token + role = 'admin'
// ----------------------------------------------------------
async function apiAdminLogin(request) {
  const credentials = getCredentials('admin');
  const response    = await request.post(`${config.apiUrl}${getApiLoginPath('admin')}`, {
    data: credentials,
  });

  const body   = await parseJson(response);
  const passed = response.ok() && !!body?.token && body?.user?.role === 'admin';

  return {
    passed,
    expected: 'HTTP 200 with a token and role = admin',
    observed: `HTTP ${response.status()}, role=${body?.user?.role || 'none'}, token=${body?.token ? 'present' : 'missing'}`,
    error:    passed ? null : (body?.message || 'Login API did not return a valid token'),
  };
}

// ----------------------------------------------------------
// Test: Admin login with WRONG password
// Expects: HTTP 401 + an "invalid" error message
// ----------------------------------------------------------
async function apiAdminInvalidLogin(request) {
  const { email } = getCredentials('admin');
  const response  = await request.post(`${config.apiUrl}${getApiLoginPath('admin')}`, {
    data: { email, password: 'wrongpassword123' },
  });

  const body   = await parseJson(response);
  const passed = response.status() === 401 && /invalid/i.test(body?.message || '');

  return {
    passed,
    expected: 'HTTP 401 with an "invalid credentials" message',
    observed: `HTTP ${response.status()}, message="${body?.message || 'none'}"`,
    error:    passed ? null : 'API did not reject wrong password correctly',
  };
}

// ----------------------------------------------------------
// Test: Login without sending required fields
// Expects: HTTP 400 or 500 (not 200)
// ----------------------------------------------------------
async function apiLoginRequiredFields(request) {
  // Try sending only password (no email)
  const noEmail = await request.post(`${config.apiUrl}${getApiLoginPath('admin')}`, {
    data: { password: 'test' },
  });

  // Try sending only email (no password)
  const noPassword = await request.post(`${config.apiUrl}${getApiLoginPath('admin')}`, {
    data: { email: getCredentials('admin').email },
  });

  const passed = [400, 500].includes(noEmail.status()) && [400, 500].includes(noPassword.status());

  return {
    passed,
    expected: 'Both incomplete requests should be rejected (400 or 500)',
    observed: `noEmail=${noEmail.status()}, noPassword=${noPassword.status()}`,
    error:    passed ? null : 'API accepted a login request missing required fields',
  };
}

// ----------------------------------------------------------
// Test: Forgot password request for a given role
// Expects: HTTP 200/201 with success = true
// ----------------------------------------------------------
async function apiForgotPassword(request, role) {
  const { email } = getCredentials(role);
  const response  = await request.post(`${config.apiUrl}/api/password-reset/request-otp`, {
    data: { email, userType: role },
  });

  const body   = await parseJson(response);
  const passed = [200, 201].includes(response.status()) && body?.success === true;

  return {
    passed,
    expected: `OTP request accepted for ${role} (HTTP 200/201 with success=true)`,
    observed: `HTTP ${response.status()}, success=${body?.success}`,
    error:    passed ? null : (body?.message || 'Forgot password API failed'),
  };
}

// ----------------------------------------------------------
// Test: Access a protected API route WITHOUT a token
// Expects: HTTP 401 or 403 (access denied)
// ----------------------------------------------------------
async function apiProtectedRouteWithoutAuth(request) {
  const response = await request.get(`${config.apiUrl}/api/v1/users/all-users`);
  const passed   = [401, 403].includes(response.status());

  return {
    passed,
    expected: 'HTTP 401 or 403 — unauthenticated access should be blocked',
    observed: `HTTP ${response.status()}`,
    error:    passed ? null : 'Protected route was accessible without a token!',
  };
}

// ----------------------------------------------------------
// Test: Faculty login (only runs if faculty credentials are set)
// ----------------------------------------------------------
async function apiFacultyLogin(request) {
  const credentials = getCredentials('faculty');
  const response    = await request.post(`${config.apiUrl}${getApiLoginPath('faculty')}`, {
    data: credentials,
  });

  const body   = await parseJson(response);
  const passed = response.ok() && !!body?.token && body?.user?.role === 'faculty';

  return {
    passed,
    expected: 'HTTP 200 with a token and role = faculty',
    observed: `HTTP ${response.status()}, role=${body?.user?.role || 'none'}, token=${body?.token ? 'present' : 'missing'}`,
    error:    passed ? null : (body?.message || 'Faculty login API failed'),
  };
}

// ----------------------------------------------------------
// Test: Student login (only runs if student credentials are set)
// ----------------------------------------------------------
async function apiStudentLogin(request) {
  const credentials = getCredentials('student');
  const response    = await request.post(`${config.apiUrl}${getApiLoginPath('student')}`, {
    data: credentials,
  });

  const body   = await parseJson(response);
  const passed = response.ok() && !!body?.token && body?.user?.role === 'student';

  return {
    passed,
    expected: 'HTTP 200 with a token and role = student',
    observed: `HTTP ${response.status()}, role=${body?.user?.role || 'none'}, token=${body?.token ? 'present' : 'missing'}`,
    error:    passed ? null : (body?.message || 'Student login API failed'),
  };
}

module.exports = {
  apiAdminLogin,
  apiAdminInvalidLogin,
  apiLoginRequiredFields,
  apiForgotPassword,
  apiProtectedRouteWithoutAuth,
  apiFacultyLogin,
  apiStudentLogin,
};
