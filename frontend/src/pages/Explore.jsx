import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Box, Chip, InputAdornment, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import FeedFilters from '../components/posts/FeedFilters';
import PostCard from '../components/posts/PostCard';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import ErrorMessage from '../components/common/ErrorMessage';
import { usePosts } from '../hooks/usePosts';

const EXPLORE_CATEGORIES = [
  { key: 'Trending', label: 'Trending' },
  { key: 'Developers', label: 'Developers' },
  { key: 'UIUX', label: 'UI/UX Design' },
  { key: 'ReactJS', label: 'React.js' },
  { key: 'Projects', label: 'Projects' },
];

const TRENDING_TOPICS = [
  { tag: '#3WSocial', subtitle: '3W Internship community' },
  { tag: '#ReactJS', subtitle: 'Frontend & state management' },
  { tag: '#FullStack', subtitle: 'MERN, deployment, and APIs' },
  { tag: '#JavaScript', subtitle: 'Modern ES & patterns' },
  { tag: '#WebDevelopment', subtitle: 'Responsive UI & performance' },
];

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTag = searchParams.get('tag') || '';
  const initialQuery = searchParams.get('q') || '';

  const [category, setCategory] = useState('Trending');
  const [localQuery, setLocalQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [activeTag, setActiveTag] = useState(initialTag);

  useEffect(() => {
    setActiveTag(searchParams.get('tag') || '');
    const qParam = searchParams.get('q') || '';
    if (qParam) {
      setLocalQuery(qParam);
      setDebouncedQuery(qParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(localQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [localQuery]);

  const effectiveTag =
    activeTag || (category !== 'Trending' ? category : '');

  const {
    posts,
    loading,
    error,
    refresh,
    toggleLike,
    updateCommentCount,
    removePost,
  } = usePosts({
    sort: 'most_liked',
    search: debouncedQuery,
    tag: effectiveTag,
    limit: 20,
  });

  const handleSelectTag = (tag) => {
    const cleaned = tag.replace(/^#/, '');
    setActiveTag(cleaned);
    setSearchParams({ tag: cleaned });
  };

  const handleClearTag = () => {
    setActiveTag('');
    setCategory('Trending');
    setSearchParams({});
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
      <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary' }}>
        Explore
      </Typography>

      {/* Search bar */}
      <TextField
        fullWidth
        placeholder="Search posts, topics, or hashtags..."
        value={localQuery}
        onChange={(e) => setLocalQuery(e.target.value)}
        size="small"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" color="action" />
            </InputAdornment>
          ),
          sx: {
            borderRadius: 'var(--radius-input)',
            bgcolor: 'var(--color-card)',
          },
        }}
      />

      {/* Category Filter Pills */}
      <FeedFilters
        filters={EXPLORE_CATEGORIES}
        activeFilter={activeTag ? '' : category}
        onChange={(key) => {
          setCategory(key);
          setActiveTag('');
          setSearchParams({});
        }}
        ariaLabel="Explore categories"
      />

      {/* Active Tag Indicator */}
      {activeTag && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Filtering by tag:
          </Typography>
          <Chip
            label={`#${activeTag}`}
            color="primary"
            onDelete={handleClearTag}
            size="small"
            sx={{ fontWeight: 600 }}
          />
        </Box>
      )}

      {/* Trending Topics */}
      <Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.25 }}>
          Trending Topics
        </Typography>
        <div className="trending-topics-grid">
          {TRENDING_TOPICS.slice(0, 3).map((topic) => {
            const isSelected =
              activeTag.toLowerCase() === topic.tag.replace(/^#/, '').toLowerCase();
            return (
              <Box
                key={topic.tag}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectTag(topic.tag)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectTag(topic.tag);
                  }
                }}
                className="surface-card surface-card--interactive"
                sx={{
                  p: 2,
                  cursor: 'pointer',
                  borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border)',
                  bgcolor: isSelected ? 'var(--color-primary-soft)' : 'var(--color-card)',
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {topic.tag}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mt: 0.5 }}
                >
                  {topic.subtitle}
                </Typography>
              </Box>
            );
          })}
        </div>

        {/* Extra topic chips */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1.25 }}>
          {TRENDING_TOPICS.slice(3).map((topic) => (
            <Chip
              key={topic.tag}
              label={topic.tag}
              clickable
              onClick={() => handleSelectTag(topic.tag)}
              sx={{
                bgcolor: 'var(--color-card)',
                border: '1px solid var(--color-border)',
                fontWeight: 600,
              }}
            />
          ))}
        </Box>
      </Box>

      {/* Popular Posts 2-column grid */}
      <Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.25 }}>
          Popular Posts
        </Typography>

        {error && <ErrorMessage message={error} onRetry={refresh} sx={{ mb: 2 }} />}

        {loading ? (
          <Loader label="Discovering posts..." />
        ) : posts.length === 0 ? (
          <EmptyState
            icon={<ExploreOutlinedIcon sx={{ fontSize: 28 }} />}
            title="No posts match your filter"
            description="Try selecting another topic or clearing your search query."
            actionLabel={activeTag ? 'Clear Tag Filter' : undefined}
            onAction={activeTag ? handleClearTag : undefined}
          />
        ) : (
          <div className="explore-grid">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                compact
                onToggleLike={toggleLike}
                onCommentCountChange={updateCommentCount}
                onDeletePost={removePost}
              />
            ))}
          </div>
        )}
      </Box>
    </Box>
  );
}
