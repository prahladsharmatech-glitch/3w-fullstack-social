import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import SentimentSatisfiedAltOutlinedIcon from '@mui/icons-material/SentimentSatisfiedAltOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import CloseIcon from '@mui/icons-material/Close';
import EmojiPicker from './EmojiPicker';
import { validateImageFile } from '../../utils/validators';

export default function MessageInput({
  onSend,
  onError,
  replyingTo,
  onClearReply,
}) {
  const [text, setText] = useState('');
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [replyingTo?.id]);

  // Auto-resize textarea naturally up to max height
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 100)}px`;
  }, [text]);

  const clearPreview = () => {
    setImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const canSend = Boolean(text.trim() || imagePreview);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!canSend) return;

    onSend({
      text: text.trim(),
      imagePreviewUrl: imagePreview,
    });

    setText('');
    clearPreview();
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      if (onError) onError(validationError);
      e.target.value = '';
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);
  };

  // Insert emoji at exact cursor selection without losing existing text
  const handleInsertEmoji = (emoji) => {
    const el = inputRef.current;
    if (!el) {
      setText((prev) => `${prev}${emoji}`);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const next = `${text.slice(0, start)}${emoji}${text.slice(end)}`;
    setText(next);

    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + emoji.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  return (
    <div className="chat-composer-wrapper">
      {/* Reply Preview Banner */}
      <AnimatePresence>
        {replyingTo && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: 6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: 6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
                mb: 1,
                px: 1.5,
                py: 0.75,
                borderRadius: '10px',
                borderLeft: '3px solid var(--color-primary)',
                bgcolor: 'var(--color-primary-soft)',
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                  Replying to {replyingTo.senderName}
                </Typography>
                <Typography variant="caption" noWrap color="text.secondary" sx={{ display: 'block' }}>
                  {replyingTo.text}
                </Typography>
              </Box>
              <IconButton
                size="small"
                aria-label="Cancel reply"
                onClick={onClearReply}
              >
                <CloseIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image Attachment Preview */}
      <AnimatePresence>
        {imagePreview && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18 }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                mb: 1,
                p: 1,
                borderRadius: '12px',
                bgcolor: 'var(--color-card-subtle)',
                border: '1px solid var(--color-border)',
              }}
            >
              <Box sx={{ position: 'relative', width: 56, height: 56, flexShrink: 0 }}>
                <img
                  src={imagePreview}
                  alt="Attachment preview"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: 8,
                  }}
                />
                <IconButton
                  size="small"
                  aria-label="Remove image attachment"
                  onClick={() => {
                    if (imagePreview.startsWith('blob:')) {
                      URL.revokeObjectURL(imagePreview);
                    }
                    clearPreview();
                  }}
                  sx={{
                    position: 'absolute',
                    top: -8,
                    right: -8,
                    width: 22,
                    height: 22,
                    bgcolor: 'rgba(15,23,42,0.8)',
                    color: '#FFFFFF',
                    '&:hover': { bgcolor: 'rgba(15,23,42,0.95)' },
                  }}
                >
                  <CloseIcon sx={{ fontSize: 13 }} />
                </IconButton>
              </Box>
              <Typography variant="caption" color="text.secondary">
                Image ready to send (session-only preview; not persisted to MongoDB).
              </Typography>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>

      <form className="chat-composer" onSubmit={handleSubmit}>
        <Tooltip title="Add emoji">
          <IconButton
            size="small"
            aria-label="Open emoji picker"
            onClick={(e) => setEmojiAnchor(e.currentTarget)}
            sx={{ color: 'var(--color-text-secondary)', mb: 0.4 }}
          >
            <SentimentSatisfiedAltOutlinedIcon />
          </IconButton>
        </Tooltip>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          hidden
          onChange={handleFileChange}
        />
        <Tooltip title="Attach image">
          <IconButton
            size="small"
            aria-label="Attach image"
            onClick={() => fileInputRef.current?.click()}
            sx={{ color: 'var(--color-text-secondary)', mb: 0.4 }}
          >
            <ImageOutlinedIcon />
          </IconButton>
        </Tooltip>

        <div className="chat-composer__input-wrap">
          <textarea
            ref={inputRef}
            rows={1}
            className="chat-composer__textarea"
            placeholder="Type a message..."
            aria-label="Type a message"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        <Tooltip title="Send message">
          <span>
            <IconButton
              type="submit"
              color="primary"
              aria-label="Send message"
              disabled={!canSend}
              className="chat-send-btn"
              sx={{
                bgcolor: canSend ? 'var(--color-primary)' : 'var(--color-pill-bg)',
                color: canSend ? '#FFFFFF' : 'var(--color-text-muted)',
                width: 40,
                height: 40,
                mb: 0.1,
                '&:hover': {
                  bgcolor: canSend ? 'var(--color-primary-hover)' : 'var(--color-pill-bg)',
                },
                '&.Mui-disabled': {
                  bgcolor: 'var(--color-pill-bg)',
                  color: 'var(--color-text-muted)',
                },
              }}
            >
              <SendRoundedIcon sx={{ fontSize: 19 }} />
            </IconButton>
          </span>
        </Tooltip>
      </form>

      <EmojiPicker
        anchorEl={emojiAnchor}
        onClose={() => setEmojiAnchor(null)}
        onSelect={handleInsertEmoji}
      />
    </div>
  );
}
