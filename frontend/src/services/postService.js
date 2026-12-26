import api, { extractPayload } from './api';

/**
 * Expected Backend Post Endpoints:
 * GET    /api/posts?page=1&limit=10&sort=recent|most_liked|most_commented&search=&tag=
 *        => { posts, page, totalPages, hasMore, total }
 * GET    /api/posts/:id                    => { post }
 * POST   /api/posts                        => multipart/form-data (text, image) OR JSON { text, imageUrl }
 * DELETE /api/posts/:id                    => { message }
 * POST   /api/posts/:id/like               => toggle like => { liked, likesCount, likes }
 * GET    /api/posts/:id/likes              => { users: [...] }
 * GET    /api/posts/:id/comments           => { comments: [...] }
 * POST   /api/posts/:id/comments           => { text } => { comment, commentsCount }
 * GET    /api/posts/liked                  => liked posts for current user
 */

export async function fetchPostsRequest({
  page = 1,
  limit = 10,
  sort = 'all',
  search = '',
  tag = '',
  authorId = '',
} = {}) {
  const params = { page, limit };

  if (sort && sort !== 'all') {
    params.sort = sort;
  }
  if (search && search.trim()) {
    params.search = search.trim();
  }
  if (tag && tag.trim()) {
    params.tag = tag.trim().replace(/^#/, '');
  }
  if (authorId) {
    params.authorId = authorId;
  }

  const response = await api.get('/posts', { params });
  const raw = response?.data || {};
  const payload = extractPayload(response);

  const posts = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.posts)
      ? payload.posts
      : Array.isArray(raw?.posts)
        ? raw.posts
        : [];

  const pagination = payload?.pagination || raw?.pagination || payload || raw;
  const totalPages = Number(pagination?.totalPages || 0);
  const currentPage = Number(pagination?.page || page);
  const hasMore =
    typeof pagination?.hasMore === 'boolean'
      ? pagination.hasMore
      : totalPages > 0
        ? currentPage < totalPages
        : posts.length >= limit;

  return {
    posts,
    page: currentPage,
    totalPages,
    total: Number(pagination?.total || posts.length),
    hasMore,
  };
}

export async function fetchPostByIdRequest(postId) {
  const response = await api.get(`/posts/${postId}`);
  const data = extractPayload(response);
  return data?.post || data;
}

export async function createPostRequest({ text, imageFile, imageUrl, category }) {
  if (imageFile) {
    const formData = new FormData();
    if (text && text.trim()) {
      formData.append('text', text.trim());
      formData.append('content', text.trim());
    }
    if (category) {
      formData.append('category', category);
    }
    formData.append('image', imageFile);

    const response = await api.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const data = extractPayload(response);
    return data?.post || data;
  }

  const body = {
    text: (text || '').trim(),
    content: (text || '').trim(),
  };
  if (imageUrl && imageUrl.trim()) {
    body.imageUrl = imageUrl.trim();
    body.image = imageUrl.trim();
  }
  if (category) {
    body.category = category;
  }

  const response = await api.post('/posts', body);
  const data = extractPayload(response);
  return data?.post || data;
}

export async function deletePostRequest(postId) {
  const response = await api.delete(`/posts/${postId}`);
  return extractPayload(response);
}

export async function toggleLikePostRequest(postId) {
  const response = await api.post(`/posts/${postId}/like`);
  return extractPayload(response);
}

export async function fetchPostLikesRequest(postId) {
  const response = await api.get(`/posts/${postId}/likes`);
  const data = extractPayload(response);
  if (Array.isArray(data)) return data;
  return data?.users || data?.likes || [];
}

export async function fetchPostCommentsRequest(postId) {
  const response = await api.get(`/posts/${postId}/comments`);
  const data = extractPayload(response);
  if (Array.isArray(data)) return data;
  return data?.comments || [];
}

export async function addCommentRequest(postId, text) {
  const response = await api.post(`/posts/${postId}/comments`, {
    text: text.trim(),
    content: text.trim(),
  });
  const data = extractPayload(response);
  return {
    comment: data?.comment || data,
    commentsCount: data?.commentsCount,
  };
}

export async function fetchLikedPostsRequest() {
  const response = await api.get('/posts/liked');
  const data = extractPayload(response);
  if (Array.isArray(data)) return data;
  return data?.posts || [];
}
