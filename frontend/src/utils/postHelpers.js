import { getEntityId } from '../services/api';

/**
 * Normalizes a backend post document into a consistent frontend shape.
 */
export function normalizePost(post, currentUserId = '') {
  if (!post || typeof post !== 'object') return null;

  const id = getEntityId(post);
  const authorObj =
    post.author && typeof post.author === 'object'
      ? post.author
      : post.user && typeof post.user === 'object'
        ? post.user
        : {};

  const authorId = getEntityId(authorObj) || String(post.authorId || post.userId || '');
  const likesArray = Array.isArray(post.likes) ? post.likes : [];
  const likedByMe =
    typeof post.likedByMe === 'boolean'
      ? post.likedByMe
      : typeof post.isLiked === 'boolean'
        ? post.isLiked
        : Boolean(
            currentUserId &&
              likesArray.some((entry) => {
                const entryId =
                  typeof entry === 'string' ? entry : getEntityId(entry);
                return entryId === String(currentUserId);
              })
          );

  const likesCount =
    typeof post.likesCount === 'number'
      ? post.likesCount
      : typeof post.likeCount === 'number'
        ? post.likeCount
        : likesArray.length;

  const commentsArray = Array.isArray(post.comments) ? post.comments : [];
  const commentsCount =
    typeof post.commentsCount === 'number'
      ? post.commentsCount
      : typeof post.commentCount === 'number'
        ? post.commentCount
        : commentsArray.length;

  return {
    id,
    _id: id,
    text: post.text ?? post.content ?? '',
    image: post.image || post.imageUrl || post.mediaUrl || '',
    category: post.category || inferPostCategory(post.text ?? post.content ?? '', post.image || post.imageUrl),
    createdAt: post.createdAt || post.timestamp || new Date().toISOString(),
    author: {
      id: authorId,
      fullName:
        authorObj.fullName ||
        authorObj.name ||
        post.authorName ||
        post.username ||
        'Unknown User',
      username:
        authorObj.username ||
        post.authorUsername ||
        post.username ||
        'user',
      avatar: authorObj.avatar || authorObj.profilePicture || post.authorAvatar || '',
      isFollowing: Boolean(authorObj.isFollowing ?? post.isFollowingAuthor),
    },
    likesCount,
    likedByMe,
    commentsCount,
    comments: commentsArray,
    sharesCount: Number(post.sharesCount ?? post.shares ?? 0),
    raw: post,
  };
}

export function inferPostCategory(text = '', image = '') {
  const lower = String(text).toLowerCase();
  if (
    lower.includes('#code') ||
    lower.includes('tip') ||
    lower.includes('mongodb') ||
    lower.includes('javascript') ||
    lower.includes('react') ||
    lower.includes('node') ||
    lower.includes('api') ||
    lower.includes('hook')
  ) {
    return 'Code Tips';
  }
  if (image) return 'Images';
  return 'Articles';
}

export function extractHashtags(text = '') {
  const matches = String(text).match(/#[a-zA-Z0-9_]+/g);
  return matches ? Array.from(new Set(matches)) : [];
}
