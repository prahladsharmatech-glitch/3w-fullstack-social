import { Avatar, Box } from '@mui/material';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_COLORS = [
  '#1976D2',
  '#0284C7',
  '#0D9488',
  '#7C3AED',
  '#DB2777',
  '#EA580C',
  '#4F46E5',
];

function getColorForName(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function UserAvatar({
  src = '',
  name = 'User',
  size = 40,
  online = false,
  sx,
  alt,
}) {
  const avatar = (
    <Avatar
      src={src || undefined}
      alt={alt || name}
      sx={{
        width: size,
        height: size,
        fontSize: Math.max(12, Math.round(size * 0.38)),
        fontWeight: 600,
        bgcolor: getColorForName(name),
        color: '#FFFFFF',
        ...sx,
      }}
    >
      {getInitials(name)}
    </Avatar>
  );

  if (!online) return avatar;

  const dotSize = Math.max(9, Math.round(size * 0.28));
  return (
    <Box sx={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
      {avatar}
      <Box
        component="span"
        aria-label="Online"
        sx={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          width: dotSize,
          height: dotSize,
          borderRadius: '50%',
          bgcolor: '#22C55E',
          border: '2px solid var(--color-card)',
        }}
      />
    </Box>
  );
}
