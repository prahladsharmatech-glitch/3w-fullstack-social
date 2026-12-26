import { Box, InputAdornment, TextField, Typography } from '@mui/material';

export default function AuthInput({
  id,
  label,
  icon,
  error,
  helperText,
  prefix,
  sx,
  ...props
}) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.6, ...sx }}>
      <Typography
        component="label"
        htmlFor={id}
        variant="body2"
        sx={{
          fontWeight: 600,
          fontSize: '0.84rem',
          color: 'var(--color-text-primary)',
        }}
      >
        {label}
      </Typography>
      <TextField
        id={id}
        fullWidth
        size="small"
        error={Boolean(error)}
        helperText={helperText}
        InputProps={{
          startAdornment: icon ? (
            <InputAdornment position="start" sx={{ color: 'var(--color-text-muted)' }}>
              {icon}
            </InputAdornment>
          ) : prefix ? (
            <InputAdornment position="start">
              <Typography color="text.secondary" sx={{ fontWeight: 600 }}>
                {prefix}
              </Typography>
            </InputAdornment>
          ) : undefined,
          sx: {
            borderRadius: '10px',
            bgcolor: 'var(--color-card-subtle)',
            '& fieldset': {
              borderColor: 'var(--color-border)',
              transition: 'border-color 180ms ease',
            },
            '&:hover fieldset': {
              borderColor: 'var(--color-primary)',
            },
            '&.Mui-focused': {
              bgcolor: 'var(--color-card)',
            },
            '&.Mui-focused fieldset': {
              borderColor: 'var(--color-primary)',
            },
          },
        }}
        {...props}
      />
    </Box>
  );
}
