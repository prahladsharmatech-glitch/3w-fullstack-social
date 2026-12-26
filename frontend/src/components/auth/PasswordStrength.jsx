import { useMemo } from 'react';
import { Box, Typography } from '@mui/material';

export default function PasswordStrength({ password = '' }) {
  const result = useMemo(() => {
    if (!password) return null;
    const checks = [
      { label: '6+ chars', ok: password.length >= 6 },
      { label: 'Uppercase', ok: /[A-Z]/.test(password) },
      { label: 'Number', ok: /[0-9]/.test(password) },
      { label: 'Symbol', ok: /[^A-Za-z0-9]/.test(password) },
    ];
    const score = checks.filter((c) => c.ok).length;
    const meta = [
      { label: 'Weak', color: '#DC2626', pct: 25 },
      { label: 'Fair', color: '#D97706', pct: 50 },
      { label: 'Good', color: '#2563EB', pct: 75 },
      { label: 'Strong', color: '#16A34A', pct: 100 },
    ][Math.max(0, Math.min(3, score - 1))];

    return { checks, meta };
  }, [password]);

  if (!result) return null;

  return (
    <Box sx={{ mt: 0.9 }}>
      <Box
        sx={{
          height: 5,
          width: '100%',
          borderRadius: 99,
          bgcolor: 'var(--color-pill-bg)',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            height: '100%',
            width: `${result.meta.pct}%`,
            borderRadius: 99,
            bgcolor: result.meta.color,
            transition: 'width 260ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms ease',
          }}
        />
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 0.75,
          mt: 0.55,
        }}
      >
        <Typography
          variant="caption"
          sx={{ color: result.meta.color, fontWeight: 700, fontSize: '0.74rem' }}
        >
          Strength: {result.meta.label}
        </Typography>

        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
          {result.checks.map((item) => (
            <Typography
              key={item.label}
              variant="caption"
              sx={{
                fontSize: '0.68rem',
                fontWeight: item.ok ? 600 : 400,
                color: item.ok ? '#16A34A' : 'var(--color-text-muted)',
              }}
            >
              {item.ok ? '✓' : '·'} {item.label}
            </Typography>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
