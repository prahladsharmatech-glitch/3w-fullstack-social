import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import { formatCount } from '../../utils/formatDate';

const PARTICLE_ANGLES = [0, 60, 120, 180, 240, 300];

export default function PostActions({
  liked = false,
  likesCount = 0,
  commentsCount = 0,
  sharesCount = 0,
  saved = false,
  onToggleLike,
  onOpenLikes,
  onToggleComments,
  onShare,
  onToggleSave,
}) {
  const [burstKey, setBurstKey] = useState(0);

  const handleLikeClick = () => {
    if (!liked) {
      setBurstKey((k) => k + 1);
    }
    if (onToggleLike) onToggleLike();
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        pt: 0.5,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        {/* Like with spring pop + particle burst */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, position: 'relative' }}>
          <Box sx={{ position: 'relative', display: 'inline-flex' }}>
            <Tooltip title={liked ? 'Unlike' : 'Like'}>
              <IconButton
                size="small"
                aria-label={liked ? 'Unlike post' : 'Like post'}
                aria-pressed={liked}
                onClick={handleLikeClick}
                sx={{
                  color: liked ? 'var(--color-like)' : 'var(--color-text-secondary)',
                  '&:hover': {
                    color: 'var(--color-like)',
                    bgcolor: 'rgba(225, 29, 72, 0.08)',
                  },
                }}
              >
                <motion.span
                  key={liked ? 'liked' : 'unliked'}
                  initial={{ scale: 0.72 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                  style={{ display: 'inline-flex' }}
                >
                  {liked ? (
                    <FavoriteIcon sx={{ fontSize: 20 }} />
                  ) : (
                    <FavoriteBorderIcon sx={{ fontSize: 20 }} />
                  )}
                </motion.span>
              </IconButton>
            </Tooltip>

            {/* Subtle radial particle burst on like */}
            <AnimatePresence>
              {burstKey > 0 && liked && (
                <Box
                  key={burstKey}
                  aria-hidden="true"
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {PARTICLE_ANGLES.map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    const x = Math.cos(rad) * 20;
                    const y = Math.sin(rad) * 20;
                    return (
                      <motion.span
                        key={deg}
                        initial={{ x: 0, y: 0, scale: 1, opacity: 0.95 }}
                        animate={{ x, y, scale: 0, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                        style={{
                          position: 'absolute',
                          width: 4,
                          height: 4,
                          borderRadius: '50%',
                          backgroundColor: '#E11D48',
                        }}
                      />
                    );
                  })}
                </Box>
              )}
            </AnimatePresence>
          </Box>

          <Typography
            component="button"
            type="button"
            onClick={onOpenLikes}
            aria-label={`View ${likesCount} likes`}
            variant="body2"
            sx={{
              background: 'none',
              border: 'none',
              p: '2px 4px',
              cursor: likesCount > 0 ? 'pointer' : 'default',
              color: liked ? 'var(--color-like)' : 'var(--color-text-secondary)',
              fontWeight: 500,
              fontSize: '0.86rem',
              '&:hover': likesCount > 0 ? { textDecoration: 'underline' } : undefined,
            }}
          >
            {formatCount(likesCount)}
          </Typography>
        </Box>

        {/* Comments */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
          <Tooltip title="Comments">
            <IconButton
              size="small"
              aria-label="Toggle comments"
              onClick={onToggleComments}
              sx={{
                color: 'var(--color-text-secondary)',
                '&:hover': {
                  color: 'var(--color-primary)',
                  bgcolor: 'var(--color-primary-soft)',
                },
              }}
            >
              <ChatBubbleOutlineIcon sx={{ fontSize: 19 }} />
            </IconButton>
          </Tooltip>
          <Typography
            component="button"
            type="button"
            onClick={onToggleComments}
            variant="body2"
            sx={{
              background: 'none',
              border: 'none',
              p: '2px 4px',
              cursor: 'pointer',
              color: 'var(--color-text-secondary)',
              fontWeight: 500,
              fontSize: '0.86rem',
            }}
          >
            {formatCount(commentsCount)}
          </Typography>
        </Box>

        {/* Share */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
          <Tooltip title="Share post">
            <IconButton
              size="small"
              aria-label="Share post"
              onClick={onShare}
              sx={{
                color: 'var(--color-text-secondary)',
                '&:hover': {
                  color: 'var(--color-primary)',
                  bgcolor: 'var(--color-primary-soft)',
                },
              }}
            >
              <ShareOutlinedIcon sx={{ fontSize: 19 }} />
            </IconButton>
          </Tooltip>
          {sharesCount > 0 && (
            <Typography
              variant="body2"
              sx={{ color: 'var(--color-text-secondary)', fontWeight: 500, fontSize: '0.86rem' }}
            >
              {formatCount(sharesCount)}
            </Typography>
          )}
        </Box>
      </Box>

      {/* Bookmark with micro-scale */}
      <Tooltip title={saved ? 'Remove from saved' : 'Save post'}>
        <IconButton
          size="small"
          aria-label={saved ? 'Remove bookmark' : 'Bookmark post'}
          aria-pressed={saved}
          onClick={onToggleSave}
          sx={{
            color: saved ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            '&:hover': {
              color: 'var(--color-primary)',
              bgcolor: 'var(--color-primary-soft)',
            },
          }}
        >
          <motion.span
            key={saved ? 'saved' : 'unsaved'}
            initial={{ scale: 0.78 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 460, damping: 20 }}
            style={{ display: 'inline-flex' }}
          >
            {saved ? (
              <BookmarkIcon sx={{ fontSize: 20 }} />
            ) : (
              <BookmarkBorderIcon sx={{ fontSize: 20 }} />
            )}
          </motion.span>
        </IconButton>
      </Tooltip>
    </Box>
  );
}
