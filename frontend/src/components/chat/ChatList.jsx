import { Box, Chip, IconButton, InputAdornment, TextField, Tooltip, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EditNoteOutlinedIcon from '@mui/icons-material/EditNoteOutlined';
import UserAvatar from '../users/UserAvatar';
import { formatRelativeTime } from '../../utils/formatDate';
import { normalizeHandle } from '../../utils/validators';

export default function ChatList({
  conversations,
  activeConversationId,
  totalUnreadCount,
  searchQuery,
  onSearchChange,
  onSelectConversation,
  onOpenNewChat,
}) {
  return (
    <aside className="chat-list-pane" aria-label="Conversations">
      {/* Header */}
      <div className="chat-list-header">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.15rem' }}>
            Messages
          </Typography>
          {totalUnreadCount > 0 && (
            <Chip
              size="small"
              color="primary"
              label={totalUnreadCount}
              sx={{ height: 22, fontWeight: 700, fontSize: '0.72rem' }}
            />
          )}
        </Box>
        <Tooltip title="New conversation">
          <IconButton
            aria-label="Start new conversation"
            onClick={onOpenNewChat}
            size="small"
            sx={{
              bgcolor: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              '&:hover': { bgcolor: 'var(--color-primary-soft-hover)' },
            }}
          >
            <EditNoteOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </div>

      {/* Search */}
      <div className="chat-list-search">
        <TextField
          fullWidth
          size="small"
          placeholder="Search conversations..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
            sx: {
              borderRadius: '10px',
              bgcolor: 'var(--color-input-bg)',
              fontSize: '0.88rem',
            },
          }}
        />
      </div>

      {/* Demo Banner */}
      <Box sx={{ px: 2, pt: 1, pb: 0.25 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>
          Demo conversations · Stored locally per account
        </Typography>
      </Box>

      {/* List */}
      <div className="chat-list-scroll">
        {conversations.length === 0 ? (
          <Box sx={{ py: 5, px: 2, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              {searchQuery
                ? `No conversations matching "${searchQuery}".`
                : 'No conversations yet. Start a new chat!'}
            </Typography>
          </Box>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === activeConversationId;
            const lastMsg = conv.messages[conv.messages.length - 1];
            const preview = lastMsg
              ? lastMsg.text || (lastMsg.imageUrl ? '📷 Photo' : '')
              : 'No messages yet';

            return (
              <button
                key={conv.id}
                type="button"
                className={`chat-list-item${isActive ? ' chat-list-item--active' : ''}`}
                onClick={() => onSelectConversation(conv.id)}
              >
                <UserAvatar
                  src={conv.participant.avatar}
                  name={conv.participant.fullName}
                  size={44}
                  online={Boolean(conv.participant.online)}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      gap: 1,
                    }}
                  >
                    <Typography
                      variant="body2"
                      noWrap
                      sx={{
                        fontWeight: conv.unreadCount > 0 ? 800 : 700,
                        color: 'text.primary',
                      }}
                    >
                      {conv.participant.fullName}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontSize: '0.7rem', flexShrink: 0 }}
                    >
                      {formatRelativeTime(conv.updatedAt)}
                    </Typography>
                  </Box>
                  <Typography
                    variant="caption"
                    noWrap
                    color="text.secondary"
                    sx={{ display: 'block', fontSize: '0.74rem', lineHeight: 1.25 }}
                  >
                    {normalizeHandle(conv.participant.username)}
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                      mt: 0.25,
                    }}
                  >
                    <Typography
                      variant="caption"
                      noWrap
                      sx={{
                        color:
                          conv.unreadCount > 0
                            ? 'text.primary'
                            : 'text.secondary',
                        fontWeight: conv.unreadCount > 0 ? 600 : 400,
                        fontSize: '0.79rem',
                      }}
                    >
                      {lastMsg?.senderId === 'me' ? `You: ${preview}` : preview}
                    </Typography>
                    {conv.unreadCount > 0 && (
                      <Box
                        component="span"
                        aria-label={`${conv.unreadCount} unread messages`}
                        sx={{
                          minWidth: 18,
                          height: 18,
                          px: 0.6,
                          borderRadius: '9999px',
                          bgcolor: 'var(--color-primary)',
                          color: '#FFFFFF',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {conv.unreadCount}
                      </Box>
                    )}
                  </Box>
                </Box>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
