import { Box, IconButton, Popover } from '@mui/material';

const QUICK_EMOJIS = [
  '😀', '😂', '🥰', '😍', '🔥', '👏',
  '👍', '🙌', '🚀', '✨', '💡', '🎉',
  '❤️', '💯', '😎', '🤔', '😅', '🙏',
  '👀', '📌', '💻', '☕', '🎯', '✅',
];

export default function EmojiPicker({ anchorEl, onClose, onSelect }) {
  return (
    <Popover
      open={Boolean(anchorEl)}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
      transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      slotProps={{
        paper: {
          sx: {
            p: 1.25,
            borderRadius: '14px',
            width: 248,
            border: '1px solid var(--color-border)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
          },
        },
      }}
    >
      <Box
        role="listbox"
        aria-label="Emoji picker"
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: 0.25,
        }}
      >
        {QUICK_EMOJIS.map((emoji) => (
          <IconButton
            key={emoji}
            size="small"
            aria-label={`Insert ${emoji}`}
            onClick={() => {
              onSelect(emoji);
              onClose();
            }}
            sx={{
              fontSize: '1.25rem',
              borderRadius: '8px',
              width: 36,
              height: 36,
              '&:hover': { bgcolor: 'var(--color-primary-soft)' },
            }}
          >
            {emoji}
          </IconButton>
        ))}
      </Box>
    </Popover>
  );
}
