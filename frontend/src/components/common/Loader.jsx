import { Box, CircularProgress, Typography } from '@mui/material';

export default function Loader({ label = 'Loading...', fullScreen = false, size = 32 }) {
  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        py: fullScreen ? 0 : 6,
        minHeight: fullScreen ? '100vh' : 140,
        width: '100%',
      }}
    >
      <CircularProgress size={size} thickness={4} />
      {label && (
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
          {label}
        </Typography>
      )}
    </Box>
  );
}
