import { useNavigate } from 'react-router-dom';
import { Box, Chip, Typography } from '@mui/material';
import SuggestedUsers from '../users/SuggestedUsers';

export const POPULAR_TAGS = [
  '#3WSocial',
  '#ReactJS',
  '#FullStack',
  '#WebDevelopment',
  '#JavaScript',
];

export default function RightSidebar() {
  const navigate = useNavigate();

  const handleTagClick = (tag) => {
    const cleaned = tag.replace(/^#/, '');
    navigate(`/explore?tag=${encodeURIComponent(cleaned)}`);
  };

  return (
    <aside className="sidebar-right" aria-label="Suggestions and popular tags">
      <SuggestedUsers limit={4} />

      <Box className="surface-card" sx={{ p: 2.25 }}>
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 700, mb: 1.5, fontSize: '1rem', color: 'text.primary' }}
        >
          Popular Tags
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {POPULAR_TAGS.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              clickable
              onClick={() => handleTagClick(tag)}
              sx={{
                bgcolor: 'var(--color-primary-soft)',
                color: 'var(--color-primary)',
                fontWeight: 600,
                fontSize: '0.82rem',
                borderRadius: '9999px',
                '&:hover': {
                  bgcolor: 'var(--color-primary-soft-hover)',
                },
              }}
            />
          ))}
        </Box>
      </Box>
    </aside>
  );
}
