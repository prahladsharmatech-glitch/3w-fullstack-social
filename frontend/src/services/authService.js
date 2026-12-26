import api, { extractPayload } from './api';

/**
 * Expected Backend Auth Endpoints:
 * POST /api/auth/login     -> { email, password } => { token, user }
 * POST /api/auth/register  -> { name, username, email, password } => { token, user }
 *   (Also commonly aliased as POST /api/auth/signup)
 * GET  /api/auth/me        -> Authorization: Bearer <token> => { user }
 * POST /api/auth/logout    -> Authorization: Bearer <token> => { message }
 */
export async function loginRequest({ email, password }) {
  const response = await api.post('/auth/login', {
    email: email.trim().toLowerCase(),
    password,
  });
  const data = extractPayload(response);
  return {
    token: data?.token || response?.data?.token || '',
    user: data?.user || data,
  };
}

export async function signupRequest({ fullName, username, email, password, profileImage = '' }) {
  const payload = {
    name: fullName.trim(),
    fullName: fullName.trim(),
    username: username.trim().replace(/^@+/, '').toLowerCase(),
    email: email.trim().toLowerCase(),
    password,
    ...(profileImage ? { profileImage: profileImage.trim() } : {}),
  };

  let response;
  try {
    response = await api.post('/auth/register', payload);
  } catch (err) {
    // Only fallback to /auth/signup if backend uses that route name (404)
    if (err?.status === 404) {
      response = await api.post('/auth/signup', payload);
    } else {
      throw err;
    }
  }

  const data = extractPayload(response);
  return {
    token: data?.token || response?.data?.token || '',
    user: data?.user || data,
  };
}

export async function getCurrentUserRequest() {
  const response = await api.get('/auth/me');
  const data = extractPayload(response);
  return data?.user || data;
}

export async function logoutRequest() {
  try {
    await api.post('/auth/logout');
  } catch {
    // Ignore logout API error so client session can always be cleared cleanly
  }
}
