import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CallOutlinedIcon from '@mui/icons-material/CallOutlined';
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import UserAvatar from '../users/UserAvatar';
import { normalizeHandle } from '../../utils/validators';

export default function ChatHeader({ participant, onBack, onDemoAction }) {
  if (!participant) return null;

  return (
    <div className="chat-header">
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
        <IconButton
          aria-label="Back to conversations"
          onClick={onBack}
          size="small"
          sx={{
            display: { xs: 'inline-flex', md: 'none' },
            color: 'var(--color-text-primary)',
          }}
        >
          <ArrowBackIcon fontSize="small" />
        </IconButton>

        <UserAvatar
          src={participant.avatar}
          name={participant.fullName}
          size={40}
          online={Boolean(participant.online)}
        />

        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="subtitle2"
            noWrap
            sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1.25 }}
          >
            {participant.fullName}
          </Typography>
          <Typography
            variant="caption"
            noWrap
            sx={{
              display: 'block',
              lineHeight: 1.25,
              color: participant.online ? '#16A34A' : 'text.secondary',
              fontWeight: participant.online ? 600 : 400,
            }}
          >
            {normalizeHandle(participant.username)} ·{' '}
            {participant.online ? 'Online' : 'Offline'}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
        <Tooltip title="Voice call (demo)">
          <IconButton
            size="small"
            aria-label="Voice call"
            onClick={onDemoAction}
            sx={{ color: 'var(--color-text-secondary)' }}
          >
            <CallOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Video call (demo)">
          <IconButton
            size="small"
            aria-label="Video call"
            onClick={onDemoAction}
            sx={{ color: 'var(--color-text-secondary)' }}
          >
            <VideocamOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Conversation info (demo)">
          <IconButton
            size="small"
            aria-label="Conversation info"
            onClick={onDemoAction}
            sx={{ color: 'var(--color-text-secondary)' }}
          >
            <InfoOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </div>
  );
}
