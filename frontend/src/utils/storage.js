const TOKEN_KEY = '3w_social_token';
const USER_KEY = '3w_social_user';
const THEME_KEY = '3w_social_theme';
const SETTINGS_PREFIX = '3w_social_settings_';
const SAVED_POSTS_PREFIX = '3w_social_saved_posts_';

function safeGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function safeRemove(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore errors
  }
}

export function getStoredToken() {
  return safeGet(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    safeSet(TOKEN_KEY, token);
  } else {
    safeRemove(TOKEN_KEY);
  }
}

export function getStoredUser() {
  const raw = safeGet(USER_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      // Defensive: never keep password fields in localStorage
      const { password, confirmPassword, ...safeUser } = parsed;
      return safeUser;
    }
    return null;
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  if (user && typeof user === 'object') {
    const { password, confirmPassword, ...safeUser } = user;
    safeSet(USER_KEY, JSON.stringify(safeUser));
  } else {
    safeRemove(USER_KEY);
  }
}

export function clearAuthStorage() {
  safeRemove(TOKEN_KEY);
  safeRemove(USER_KEY);
}

export function getStoredTheme() {
  const val = safeGet(THEME_KEY);
  return val === 'dark' ? 'dark' : 'light';
}

export function setStoredTheme(mode) {
  safeSet(THEME_KEY, mode === 'dark' ? 'dark' : 'light');
}

export function getUserSettings(userId) {
  if (!userId) return null;
  const raw = safeGet(`${SETTINGS_PREFIX}${userId}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setUserSettings(userId, settings) {
  if (!userId) return;
  safeSet(`${SETTINGS_PREFIX}${userId}`, JSON.stringify(settings));
}

export function getSavedPostIds(userId) {
  const key = `${SAVED_POSTS_PREFIX}${userId || 'guest'}`;
  const raw = safeGet(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function setSavedPostIds(userId, ids) {
  const key = `${SAVED_POSTS_PREFIX}${userId || 'guest'}`;
  const unique = Array.from(new Set((ids || []).filter(Boolean).map(String)));
  safeSet(key, JSON.stringify(unique));
  return unique;
}
