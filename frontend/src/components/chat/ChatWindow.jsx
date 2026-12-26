import { Fragment, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, IconButton, Typography } from '@mui/material';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CloseIcon from '@mui/icons-material/Close';
import ChatHeader from './ChatHeader';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';

function getDateLabel(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  });
}

export default function ChatWindow({
  conversation,
  onBack,
  onSendMessage,
  onToggleReaction,
  onDeleteMessage,
  replyingTo,
  onReply,
  onClearReply,
  onDemoAction,
  onNotify,
  onError,
}) {
  const scrollContainerRef = useRef(null);
  const bottomRef = useRef(null);
  const touchStartXRef = useRef(null);

  const [showScrollDown, setShowScrollDown] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState('');

  // Scroll to bottom when switching conversations or when user is already near bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
    setShowScrollDown(false);
  }, [conversation?.id]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom < 140) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [conversation?.messages?.length]);

  useEffect(() => {
    if (!lightboxSrc) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxSrc('');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxSrc]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distanceFromBottom > 180);
  };

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      if (onNotify) onNotify('Message copied.');
    } catch {
      if (onNotify) onNotify('Unable to copy message.');
    }
  };

  if (!conversation) {
    return (
      <section className="chat-window-pane">
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            p: 4,
            gap: 1.5,
          }}
        >
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              bgcolor: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChatBubbleOutlineIcon sx={{ fontSize: 30 }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Your Messages
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 320 }}>
            Select a conversation from the left or start a new chat to begin messaging.
          </Typography>
        </Box>
      </section>
    );
  }

  let lastDateLabel = '';

  return (
    <section
      className="chat-window-pane"
      aria-label={`Chat with ${conversation.participant.fullName}`}
      onTouchStart={(e) => {
        const startX = e.touches[0]?.clientX ?? 0;
        if (startX < 28) touchStartXRef.current = startX;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current !== null) {
          const endX = e.changedTouches[0]?.clientX ?? 0;
          if (endX - touchStartXRef.current > 80 && onBack) {
            onBack();
          }
          touchStartXRef.current = null;
        }
      }}
    >
      <ChatHeader
        participant={conversation.participant}
        onBack={onBack}
        onDemoAction={onDemoAction}
      />

      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="chat-messages-scroll"
      >
        {conversation.messages.length === 0 ? (
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              py: 6,
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              Start chatting with {conversation.participant.fullName}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
              Say hi! Messages here are saved locally as demo data.
            </Typography>
          </Box>
        ) : (
          conversation.messages.map((msg, idx) => {
            const label = getDateLabel(msg.timestamp);
            const showDate = label && label !== lastDateLabel;
            if (showDate) lastDateLabel = label;

            const isSent = msg.senderId === 'me';
            const prevMsg = conversation.messages[idx - 1];
            const nextMsg = conversation.messages[idx + 1];

            const groupedTop = Boolean(
              !showDate && prevMsg && prevMsg.senderId === msg.senderId
            );
            const nextLabel = nextMsg ? getDateLabel(nextMsg.timestamp) : '';
            const groupedBottom = Boolean(
              nextMsg && nextMsg.senderId === msg.senderId && nextLabel === label
            );
            const showAvatar = !isSent && !groupedBottom;

            return (
              <Fragment key={msg.id}>
                {showDate && (
                  <div className="chat-date-separator">
                    <span className="chat-date-separator__pill">{label}</span>
                  </div>
                )}
                <MessageBubble
                  message={msg}
                  isSent={isSent}
                  participant={conversation.participant}
                  showAvatar={showAvatar}
                  groupedTop={groupedTop}
                  groupedBottom={groupedBottom}
                  onReact={onToggleReaction}
                  onReply={onReply}
                  onDelete={onDeleteMessage}
                  onCopy={handleCopy}
                  onOpenImage={(src) => setLightboxSrc(src)}
                />
              </Fragment>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Floating Scroll-to-Bottom Button */}
      <AnimatePresence>
        {showScrollDown && (
          <motion.button
            type="button"
            className="chat-scroll-fab"
            aria-label="Scroll to latest messages"
            initial={{ opacity: 0, scale: 0.8, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 8 }}
            transition={{ duration: 0.18 }}
            onClick={scrollToBottom}
          >
            <KeyboardArrowDownIcon fontSize="small" />
          </motion.button>
        )}
      </AnimatePresence>

      <MessageInput
        onSend={onSendMessage}
        onError={onError}
        replyingTo={replyingTo}
        onClearReply={onClearReply}
      />

      {/* Full-Screen Image Lightbox */}
      <AnimatePresence>
        {lightboxSrc && (
          <motion.div
            className="chat-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Image preview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxSrc('')}
          >
            <IconButton
              aria-label="Close image preview"
              onClick={() => setLightboxSrc('')}
              sx={{
                position: 'fixed',
                top: 20,
                right: 20,
                color: '#FFFFFF',
                bgcolor: 'rgba(255,255,255,0.14)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.26)' },
              }}
            >
              <CloseIcon />
            </IconButton>
            <motion.img
              src={lightboxSrc}
              alt="Full size preview"
              className="chat-lightbox__img"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
