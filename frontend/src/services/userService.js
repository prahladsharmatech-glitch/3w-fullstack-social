import api, { extractPayload } from './api';

/**
 * Expected Backend User Endpoints:
 * GET   /api/users/me                    => { user }
 * PUT   /api/users/me                    => { name, username, email, bio, avatar } => { user }
 * GET   /api/users/suggested?limit=5     => { users }
 * GET   /api/users/:id                   => { user, stats }
 * POST  /api/users/:id/follow            => { following, followersCount }
 * GET   /api/users/search?q=             => { users }
 */

export async function fetchSuggestedUsersRequest(limit = 5) {
  const response = await api.get('/users/suggested', { params: { limit } });
  const data = extractPayload(response);
  if (Array.isArray(data)) return data;
  return data?.users || [];
}

export async function searchUsersRequest(query) {
  const response = await api.get('/users/search', { params: { q: query } });
  const data = extractPayload(response);
  if (Array.isArray(data)) return data;
  return data?.users || [];
}

export async function fetchUserProfileRequest(userId) {
  const path = userId ? `/users/${userId}` : '/users/me';
  const response = await api.get(path);
  const data = extractPayload(response);
  return data?.user || data;
}

export async function updateProfileRequest(profileData) {
  const response = await api.put('/users/me', {
    name: profileData.fullName?.trim() || profileData.name?.trim(),
    fullName: profileData.fullName?.trim() || profileData.name?.trim(),
    username: profileData.username?.trim().replace(/^@+/, '').toLowerCase(),
    email: profileData.email?.trim().toLowerCase(),
    bio: profileData.bio?.trim() ?? '',
    avatar: profileData.avatar,
  });
  const data = extractPayload(response);
  return data?.user || data;
}

export async function toggleFollowUserRequest(userId) {
  const response = await api.post(`/users/${userId}/follow`);
  return extractPayload(response);
}

export async function updatePrivacySettingsRequest(privacy) {
  const response = await api.put('/users/me/settings', { privacy });
  return extractPayload(response);
}
