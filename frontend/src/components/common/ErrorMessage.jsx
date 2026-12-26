import { Alert, Button } from '@mui/material';

export default function ErrorMessage({ message, onRetry, sx }) {
  if (!message) return null;

  return (
    <Alert
      severity="error"
      sx={{
        borderRadius: '12px',
        alignItems: 'center',
        ...sx,
      }}
      action={
        onRetry ? (
          <Button color="inherit" size="small" onClick={onRetry}>
            Retry
          </Button>
        ) : undefined
      }
    >
      {message}
    </Alert>
  );
}
