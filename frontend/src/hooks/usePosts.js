import { useCallback, useEffect, useRef, useState } from 'react';
import {
  deletePostRequest,
  fetchPostsRequest,
  toggleLikePostRequest,
} from '../services/postService';
import { normalizePost } from '../utils/postHelpers';
import { useAuth } from './useAuth';

export function usePosts({ sort = 'all', search = '', tag = '', authorId = '', limit = 10 } = {}) {
  const { user } = useAuth();
  const currentUserId = user?.id || user?._id || '';

  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const fetchedPagesRef = useRef(new Set());
  const requestIdRef = useRef(0);

  const loadPage = useCallback(
    async (targetPage = 1, { replace = false } = {}) => {
      if (!replace && fetchedPagesRef.current.has(targetPage)) return;

      const reqId = ++requestIdRef.current;
      if (replace) {
        setLoading(true);
        setError('');
        fetchedPagesRef.current = new Set([targetPage]);
      } else {
        setLoadingMore(true);
        fetchedPagesRef.current.add(targetPage);
      }

      try {
        const result = await fetchPostsRequest({
          page: targetPage,
          limit,
          sort,
          search,
          tag,
          authorId,
        });

        if (reqId !== requestIdRef.current) return;

        const normalized = result.posts
          .map((item) => normalizePost(item, currentUserId))
          .filter(Boolean);

        setPosts((prev) => {
          if (replace) return normalized;
          const existingIds = new Set(prev.map((p) => p.id));
          const uniqueNext = normalized.filter((p) => !existingIds.has(p.id));
          return [...prev, ...uniqueNext];
        });
        setPage(result.page);
        setHasMore(result.hasMore);
      } catch (err) {
        if (reqId !== requestIdRef.current) return;
        if (!replace) {
          fetchedPagesRef.current.delete(targetPage);
        }
        setError(err?.message || 'Failed to load posts.');
      } finally {
        if (reqId === requestIdRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [sort, search, tag, authorId, limit, currentUserId]
  );

  useEffect(() => {
    loadPage(1, { replace: true });
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    loadPage(page + 1, { replace: false });
  }, [loading, loadingMore, hasMore, page, loadPage]);

  const refresh = useCallback(() => {
    loadPage(1, { replace: true });
  }, [loadPage]);

  const prependPost = useCallback(
    (createdPost) => {
      const normalized = normalizePost(createdPost, currentUserId);
      if (!normalized) return;
      setPosts((prev) => {
        if (prev.some((p) => p.id === normalized.id)) return prev;
        return [normalized, ...prev];
      });
    },
    [currentUserId]
  );

  const toggleLike = useCallback(async (postId) => {
    let previousPost = null;

    // Optimistic update
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        previousPost = post;
        const nextLiked = !post.likedByMe;
        return {
          ...post,
          likedByMe: nextLiked,
          likesCount: Math.max(0, post.likesCount + (nextLiked ? 1 : -1)),
        };
      })
    );

    if (!previousPost) return;

    try {
      const result = await toggleLikePostRequest(postId);
      setPosts((prev) =>
        prev.map((post) => {
          if (post.id !== postId) return post;
          return {
            ...post,
            likedByMe:
              typeof result?.liked === 'boolean' ? result.liked : post.likedByMe,
            likesCount:
              typeof result?.likesCount === 'number'
                ? result.likesCount
                : Array.isArray(result?.likes)
                  ? result.likes.length
                  : post.likesCount,
          };
        })
      );
    } catch (err) {
      // Roll back optimistic update on API failure
      setPosts((prev) =>
        prev.map((post) => (post.id === postId ? previousPost : post))
      );
      throw err;
    }
  }, []);

  const updateCommentCount = useCallback((postId, nextCountOrDelta, isAbsolute = false) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const nextCount = isAbsolute
          ? Math.max(0, Number(nextCountOrDelta) || 0)
          : Math.max(0, post.commentsCount + Number(nextCountOrDelta || 0));
        return { ...post, commentsCount: nextCount };
      })
    );
  }, []);

  const removePost = useCallback(async (postId) => {
    await deletePostRequest(postId);
    setPosts((prev) => prev.filter((post) => post.id !== postId));
  }, []);

  return {
    posts,
    setPosts,
    loading,
    loadingMore,
    hasMore,
    error,
    loadMore,
    refresh,
    prependPost,
    toggleLike,
    updateCommentCount,
    removePost,
  };
}
