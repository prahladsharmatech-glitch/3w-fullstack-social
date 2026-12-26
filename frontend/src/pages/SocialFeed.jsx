import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import StoriesBar from '../components/posts/StoriesBar';
import CreatePost from '../components/posts/CreatePost';
import FeedFilters from '../components/posts/FeedFilters';
import PostCard from '../components/posts/PostCard';
import PostSkeleton from '../components/posts/PostSkeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorMessage from '../components/common/ErrorMessage';
import { usePosts } from '../hooks/usePosts';
import { useSettings } from '../context/SettingsContext';

export default function SocialFeed() {
  const [activeFilter, setActiveFilter] = useState('all');
  const { searchQuery } = useSettings();
  const sentinelRef = useRef(null);

  const {
    posts,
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
  } = usePosts({
    sort: activeFilter,
    search: searchQuery,
    limit: 10,
  });

  // Listen for posts created from the header modal / mobile FAB
  useEffect(() => {
    const handlePostCreated = (event) => {
      if (event.detail) {
        prependPost(event.detail);
      }
    };
    window.addEventListener('post:created', handlePostCreated);
    return () => window.removeEventListener('post:created', handlePostCreated);
  }, [prependPost]);

  // Smooth infinite scrolling via IntersectionObserver
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loading || loadingMore) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: '220px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, loadMore]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
      {/* Stories Carousel */}
      <StoriesBar />

      {/* Create Post Card */}
      <CreatePost onPostCreated={prependPost} />

      {/* Feed Filter Pills with animated active slider */}
      <FeedFilters
        activeFilter={activeFilter}
        onChange={setActiveFilter}
        ariaLabel="Filter social feed"
      />

      {/* Error State */}
      {error && <ErrorMessage message={error} onRetry={refresh} />}

      {/* Posts List */}
      {loading ? (
        <PostSkeleton count={3} />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<ForumOutlinedIcon sx={{ fontSize: 28 }} />}
          title={searchQuery ? 'No matching posts found' : 'No posts yet'}
          description={
            searchQuery
              ? `We couldn't find any posts matching "${searchQuery}". Try another keyword.`
              : 'Be the first to share an update with the 3W Social community.'
          }
          actionLabel={error ? 'Retry' : undefined}
          onAction={error ? refresh : undefined}
        />
      ) : (
        <>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <AnimatePresence initial={false}>
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onToggleLike={toggleLike}
                  onCommentCountChange={updateCommentCount}
                  onDeletePost={removePost}
                />
              ))}
            </AnimatePresence>
          </Box>

          {/* Infinite Scroll Sentinel + Manual Fallback */}
          <Box
            ref={sentinelRef}
            sx={{ display: 'flex', justifyContent: 'center', py: 1.5 }}
          >
            {hasMore ? (
              <Button
                variant="outlined"
                onClick={loadMore}
                disabled={loadingMore}
                sx={{ px: 4, py: 1, borderRadius: '9999px' }}
              >
                {loadingMore ? (
                  <>
                    <CircularProgress size={16} sx={{ mr: 1 }} /> Loading more...
                  </>
                ) : (
                  'Load More Posts'
                )}
              </Button>
            ) : (
              <Typography variant="body2" color="text.secondary">
                You&apos;ve reached the end of the feed.
              </Typography>
            )}
          </Box>
        </>
      )}
    </Box>
  );
}
