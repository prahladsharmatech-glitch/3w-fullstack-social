import { Link } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';

export default function NotFound() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
        bgcolor: 'var(--color-bg)',
      }}
    >
      <Box
        className="surface-card"
        sx={{
          maxWidth: 420,
          width: '100%',
          p: 5,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <SearchOffIcon sx={{ fontSize: 52, color: 'var(--color-primary)' }} />
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          404
        </Typography>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Page not found
        </Typography>
        <Typography variant="body2" color="text.secondary">
          The page you are looking for doesn&apos;t exist or has been moved.
        </Typography>
        <Button component={Link} to="/" variant="contained" sx={{ mt: 1.5, px: 3 }}>
          Back to Social Feed
        </Button>
      </Box>
    </Box>
  );
}
