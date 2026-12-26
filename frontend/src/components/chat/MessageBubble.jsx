import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, IconButton, ListItemIcon, Menu, MenuItem, Tooltip, Typography } from '@mui/material';
import DoneIcon from '@mui/icons-material/Done';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ReplyOutlinedIcon from '@mui/icons-material/ReplyOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import UserAvatar from '../users/UserAvatar';

const REACTIONS = ['❤️', '😂', '😮', '😢', '👍', '🔥'];

function formatMessageTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function MessageBubble({
  message,
  isSent,
  participant,
  showAvatar = false,
  groupedTop = false,
  groupedBottom = false,
  onReact,
  onReply,
  onDelete,
  onCopy,
  onOpenImage,
}) {
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  const reactionEntries =
    message.reactions && typeof message.reactions === 'object'
      ? Object.entries(message.reactions).filter(([, count]) => count > 0)
      : [];

  const statusIcon = isSent ? (
    message.status === 'read' ? (
      <DoneAllIcon sx={{ fontSize: 14, color: 'var(--color-primary)' }} />
    ) : message.status === 'delivered' ? (
      <DoneAllIcon sx={{ fontSize: 14, color: 'var(--color-text-muted)' }} />
    ) : (
      <DoneIcon sx={{ fontSize: 14, color: 'var(--color-text-muted)' }} />
    )
  ) : null;

  const bubbleClasses = [
    'chat-msg-bubble',
    isSent ? 'chat-msg-bubble--sent' : 'chat-msg-bubble--received',
    groupedTop ? 'chat-msg-bubble--grouped-top' : '',
    groupedBottom ? 'chat-msg-bubble--grouped-bottom' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleContextMenu = (e) => {
    e.preventDefault();
    setMenuAnchor(e.currentTarget);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: isSent ? 14 : -14, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={`chat-msg-row ${isSent ? 'chat-msg-row--sent' : 'chat-msg-row--received'}`}
      style={{ marginTop: groupedTop ? -4 : 2 }}
      onContextMenu={handleContextMenu}
    >
      {/* Optional avatar for received messages */}
      {!isSent && (
        <Box sx={{ width: 28, flexShrink: 0 }}>
          {showAvatar && (
            <UserAvatar
              src={participant?.avatar}
              name={participant?.fullName || 'User'}
              size={28}
            />
          )}
        </Box>
      )}

      <div className="chat-msg-container">
        {/* Hover Reaction & Actions Toolbar */}
        <div className="chat-msg-hover-bar" role="toolbar" aria-label="Message actions">
          {REACTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="chat-reaction-btn"
              aria-label={`React with ${emoji}`}
              onClick={() => onReact && onReact(message.id, emoji)}
            >
              {emoji}
            </button>
          ))}
          <Tooltip title="More">
            <IconButton
              size="small"
              aria-label="Message options"
              onClick={(e) => setMenuAnchor(e.currentTarget)}
              sx={{ width: 24, height: 24, p: 0 }}
            >
              <MoreVertIcon sx={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        </div>

        {/* Bubble */}
        <div className={bubbleClasses}>
          {/* Reply quote if present */}
          {message.replyTo && (
            <div className="chat-reply-quote">
              <strong style={{ display: 'block', fontSize: '0.7rem', opacity: 0.9 }}>
                {message.replyTo.senderName}
              </strong>
              <span>{message.replyTo.text || 'Photo'}</span>
            </div>
          )}

          {message.imageUrl && (
            <Box sx={{ position: 'relative', borderRadius: '12px', overflow: 'hidden' }}>
              {!imgLoaded && (
                <div
                  className="skeleton-box"
                  style={{ width: 220, height: 150, borderRadius: 12 }}
                />
              )}
              <img
                src={message.imageUrl}
                alt="Message attachment"
                onLoad={() => setImgLoaded(true)}
                onClick={() => onOpenImage && onOpenImage(message.imageUrl)}
                className="chat-msg-image"
                style={{ opacity: imgLoaded ? 1 : 0 }}
              />
            </Box>
          )}
          {message.text && <span>{message.text}</span>}
          {message.isSessionOnlyImage && (
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                mt: 0.5,
                opacity: 0.8,
                fontSize: '0.68rem',
              }}
            >
              Session-only preview
            </Typography>
          )}
        </div>

        {/* Reactions Row */}
        <AnimatePresence>
          {reactionEntries.length > 0 && (
            <div
              className={`chat-reaction-pills${isSent ? ' chat-reaction-pills--sent' : ''}`}
            >
              {reactionEntries.map(([emoji, count]) => (
                <motion.button
                  key={emoji}
                  type="button"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                  className="chat-reaction-pill chat-reaction-pill--active"
                  onClick={() => onReact && onReact(message.id, emoji)}
                  aria-label={`Remove ${emoji} reaction`}
                >
                  <span>{emoji}</span>
                  <span>{count}</span>
                </motion.button>
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* Timestamp & status (only on last in group) */}
        {!groupedBottom && (
          <div className={`chat-msg-meta${isSent ? ' chat-msg-meta--sent' : ''}`}>
            <span>{formatMessageTime(message.timestamp)}</span>
            {statusIcon}
          </div>
        )}
      </div>

      {/* Context Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: isSent ? 'right' : 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: isSent ? 'right' : 'left' }}
      >
        {message.text && (
          <MenuItem
            onClick={() => {
              setMenuAnchor(null);
              if (onCopy) onCopy(message.text);
            }}
          >
            <ListItemIcon>
              <ContentCopyIcon fontSize="small" />
            </ListItemIcon>
            Copy
          </MenuItem>
        )}
        <MenuItem
          onClick={() => {
            setMenuAnchor(null);
            if (onReply) {
              onReply({
                id: message.id,
                senderName: isSent ? 'You' : participant?.fullName || 'Member',
                text: message.text || 'Photo',
              });
            }
          }}
        >
          <ListItemIcon>
            <ReplyOutlinedIcon fontSize="small" />
          </ListItemIcon>
          Reply
        </MenuItem>
        {isSent && onDelete && (
          <MenuItem
            onClick={() => {
              setMenuAnchor(null);
              onDelete(message.id);
            }}
            sx={{ color: 'var(--color-danger)' }}
          >
            <ListItemIcon sx={{ color: 'var(--color-danger)' }}>
              <DeleteOutlineIcon fontSize="small" />
            </ListItemIcon>
            Delete
          </MenuItem>
        )}
      </Menu>
    </motion.div>
  );
}
