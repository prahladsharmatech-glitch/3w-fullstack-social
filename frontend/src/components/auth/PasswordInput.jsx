import { useState } from 'react';
import { Box, IconButton, InputAdornment, TextField, Typography } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';

export default function PasswordInput({
  id,
  label,
  error,
  helperText,
  sx,
  ...props
}) {
  const [visible, setVisible] = useState(false);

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
        type={visible ? 'text' : 'password'}
        error={Boolean(error)}
        helperText={helperText}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start" sx={{ color: 'var(--color-text-muted)' }}>
              <LockOutlinedIcon fontSize="small" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label={visible ? 'Hide password' : 'Show password'}
                onClick={() => setVisible((prev) => !prev)}
                edge="end"
                size="small"
                sx={{ color: 'var(--color-text-secondary)' }}
              >
                {visible ? (
                  <VisibilityOffOutlinedIcon fontSize="small" />
                ) : (
                  <VisibilityOutlinedIcon fontSize="small" />
                )}
              </IconButton>
            </InputAdornment>
          ),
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
