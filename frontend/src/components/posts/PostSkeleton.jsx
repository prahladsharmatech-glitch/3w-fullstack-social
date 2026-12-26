import { Box } from '@mui/material';

export default function PostSkeleton({ count = 3 }) {
  return (
    <Box
      role="status"
      aria-label="Loading posts"
      sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      {Array.from({ length: count }).map((_, index) => (
        <Box key={index} className="surface-card post-card">
          {/* Header skeleton */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <div
              className="skeleton-box"
              style={{ width: 42, height: 42, borderRadius: '50%', flexShrink: 0 }}
            />
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              <div className="skeleton-box" style={{ width: '38%', height: 14 }} />
              <div className="skeleton-box" style={{ width: '24%', height: 11 }} />
            </Box>
            <div className="skeleton-box" style={{ width: 72, height: 28, borderRadius: 8 }} />
          </Box>

          {/* Text lines */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.85, mt: 0.5 }}>
            <div className="skeleton-box" style={{ width: '92%', height: 13 }} />
            <div className="skeleton-box" style={{ width: '68%', height: 13 }} />
          </Box>

          {/* Media block */}
          {index % 2 === 0 && (
            <div
              className="skeleton-box"
              style={{ width: '100%', height: 240, borderRadius: 12, marginTop: 4 }}
            />
          )}

          {/* Action bar */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 0.75 }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <div className="skeleton-box" style={{ width: 46, height: 20 }} />
              <div className="skeleton-box" style={{ width: 46, height: 20 }} />
              <div className="skeleton-box" style={{ width: 32, height: 20 }} />
            </Box>
            <div className="skeleton-box" style={{ width: 24, height: 20 }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}
