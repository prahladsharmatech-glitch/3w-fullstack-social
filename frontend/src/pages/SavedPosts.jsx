import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import FeedFilters from '../components/posts/FeedFilters';
import PostCard from '../components/posts/PostCard';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import ErrorMessage from '../components/common/ErrorMessage';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../hooks/useAuth';
import { fetchPostByIdRequest, toggleLikePostRequest } from '../services/postService';
import { normalizePost } from '../utils/postHelpers';

const SAVED_FILTERS = [
  { key: 'All Saved', label: 'All Saved' },
  { key: 'Articles', label: 'Articles' },
  { key: 'Images', label: 'Images' },
  { key: 'Code Tips', label: 'Code Tips' },
];

export default function SavedPosts() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = String(user?.id || user?._id || '');
  const { savedPostIds } = useSettings();

  const [activeFilter, setActiveFilter] = useState('All Saved');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (savedPostIds.length === 0) {
      setPosts([]);
      setLoading(false);
      setError('');
      return undefined;
    }

    setLoading(true);
    setError('');

    Promise.allSettled(savedPostIds.map((id) => fetchPostByIdRequest(id)))
      .then((results) => {
        if (!active) return;
        const loaded = [];
        let failures = 0;
        results.forEach((res) => {
          if (res.status === 'fulfilled' && res.value) {
            const normalized = normalizePost(res.value, userId);
            if (normalized) loaded.push(normalized);
          } else {
            failures += 1;
          }
        });
        setPosts(loaded);
        if (loaded.length === 0 && failures > 0) {
          setError('Unable to load your saved posts from the server.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [savedPostIds, userId]);

  const filteredPosts = useMemo(() => {
    if (activeFilter === 'All Saved') return posts;
    return posts.filter((post) => post.category === activeFilter);
  }, [posts, activeFilter]);

  const handleToggleLike = async (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likesCount: Math.max(0, p.likesCount + (!p.likedByMe ? 1 : -1)),
            }
          : p
      )
    );
    try {
      await toggleLikePostRequest(postId);
    } catch (err) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                likedByMe: !p.likedByMe,
                likesCount: Math.max(0, p.likesCount + (!p.likedByMe ? 1 : -1)),
              }
            : p
        )
      );
      throw err;
    }
  };

  const handleCommentCount = (postId, value, isAbsolute) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              commentsCount: isAbsolute
                ? Math.max(0, value)
                : Math.max(0, p.commentsCount + value),
            }
          : p
      )
    );
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <BookmarkBorderIcon sx={{ fontSize: 28, color: 'text.primary' }} />
          <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary' }}>
            Saved Posts
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
          Your bookmarked posts &amp; resources (stored locally per account)
        </Typography>
      </Box>

      <FeedFilters
        filters={SAVED_FILTERS}
        activeFilter={activeFilter}
        onChange={setActiveFilter}
        ariaLabel="Saved post filters"
      />

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader label="Loading saved posts..." />
      ) : filteredPosts.length === 0 ? (
        <EmptyState
          icon={<BookmarkBorderIcon sx={{ fontSize: 28 }} />}
          title={
            savedPostIds.length === 0
              ? 'No saved posts yet'
              : `No saved posts in "${activeFilter}"`
          }
          description={
            savedPostIds.length === 0
              ? 'Bookmark posts from the Social Feed or Explore page to find them here anytime.'
              : 'Try switching to "All Saved" to view all of your bookmarks.'
          }
          actionLabel={savedPostIds.length === 0 ? 'Browse Feed' : 'Show All Saved'}
          onAction={() => {
            if (savedPostIds.length === 0) navigate('/');
            else setActiveFilter('All Saved');
          }}
        />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onToggleLike={handleToggleLike}
              onCommentCountChange={handleCommentCount}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
