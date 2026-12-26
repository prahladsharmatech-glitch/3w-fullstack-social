import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, IconButton, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import UserAvatar from '../users/UserAvatar';
import { normalizeHandle } from '../../utils/validators';

const STORY_DURATION_MS = 5000;

export default function StoryViewer({ stories, initialIndex = 0, onClose, onSeen }) {
  const [index, setIndex] = useState(initialIndex);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const pointerStartY = useRef(null);

  const currentStory = stories[index];

  useEffect(() => {
    setIndex(initialIndex);
    setProgress(0);
  }, [initialIndex]);

  useEffect(() => {
    if (currentStory && onSeen) {
      onSeen(currentStory.id);
    }
  }, [currentStory, onSeen]);

  // Animated progress bar timer with press-and-hold pause support
  useEffect(() => {
    if (!currentStory || paused) return undefined;

    const tickMs = 50;
    const step = (tickMs / STORY_DURATION_MS) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          if (index < stories.length - 1) {
            setIndex((i) => i + 1);
            return 0;
          }
          onClose();
          return 100;
        }
        return prev + step;
      });
    }, tickMs);

    return () => clearInterval(timer);
  }, [currentStory, paused, index, stories.length, onClose]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && index < stories.length - 1) {
        setIndex((i) => i + 1);
        setProgress(0);
      }
      if (e.key === 'ArrowLeft' && index > 0) {
        setIndex((i) => i - 1);
        setProgress(0);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [index, stories.length, onClose]);

  if (!currentStory) return null;

  const goNext = () => {
    if (index < stories.length - 1) {
      setIndex((i) => i + 1);
      setProgress(0);
    } else {
      onClose();
    }
  };

  const goPrev = () => {
    if (index > 0) {
      setIndex((i) => i - 1);
      setProgress(0);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Story viewer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1400,
          backgroundColor: 'rgba(10, 14, 23, 0.92)',
          backdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16,
        }}
      >
        <motion.div
          key={currentStory.id}
          initial={{ scale: 0.94, opacity: 0.6, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 24 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => {
            setPaused(true);
            pointerStartY.current = e.clientY;
          }}
          onPointerUp={(e) => {
            setPaused(false);
            if (pointerStartY.current !== null && e.clientY - pointerStartY.current > 90) {
              onClose();
            }
            pointerStartY.current = null;
          }}
          onPointerLeave={() => {
            setPaused(false);
            pointerStartY.current = null;
          }}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: 400,
            height: 'min(82vh, 660px)',
            borderRadius: 20,
            overflow: 'hidden',
            background: currentStory.gradient,
            boxShadow: '0 24px 64px rgba(0,0,0,0.55)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            userSelect: 'none',
          }}
        >
          {/* Progress bars */}
          <Box sx={{ display: 'flex', gap: 0.6, p: 1.75, pb: 0, zIndex: 2 }}>
            {stories.map((story, idx) => (
              <Box
                key={story.id}
                sx={{
                  flex: 1,
                  height: 3,
                  borderRadius: 99,
                  bgcolor: 'rgba(255,255,255,0.32)',
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    height: '100%',
                    bgcolor: '#FFFFFF',
                    width:
                      idx < index
                        ? '100%'
                        : idx === index
                          ? `${progress}%`
                          : '0%',
                    transition: idx === index ? 'width 50ms linear' : 'none',
                  }}
                />
              </Box>
            ))}
          </Box>

          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2,
              pt: 1.25,
              zIndex: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <UserAvatar
                src={currentStory.avatar}
                name={currentStory.fullName}
                size={36}
                sx={{ border: '2px solid rgba(255,255,255,0.9)' }}
              />
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2 }}>
                  {currentStory.fullName}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.82)' }}>
                  {normalizeHandle(currentStory.username)}
                </Typography>
              </Box>
            </Box>
            <IconButton
              aria-label="Close story"
              onClick={onClose}
              size="small"
              sx={{ color: '#FFFFFF', bgcolor: 'rgba(0,0,0,0.28)' }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {/* Story Content */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              px: 4,
              zIndex: 2,
            }}
          >
            <Typography
              variant="h5"
              sx={{
                color: '#FFFFFF',
                fontWeight: 800,
                lineHeight: 1.35,
                textShadow: '0 2px 14px rgba(0,0,0,0.24)',
              }}
            >
              {currentStory.caption}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: 'rgba(255,255,255,0.8)',
                mt: 2,
              }}
            >
              {paused ? 'Paused' : 'Hold to pause · Tap sides to navigate · Swipe down to close'}
            </Typography>
          </Box>

          {/* Tap Left / Right Invisible Zones */}
          <button
            type="button"
            aria-label="Previous story"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            style={{
              position: 'absolute',
              left: 0,
              top: 72,
              bottom: 0,
              width: '32%',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              zIndex: 3,
            }}
          />
          <button
            type="button"
            aria-label="Next story"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            style={{
              position: 'absolute',
              right: 0,
              top: 72,
              bottom: 0,
              width: '32%',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              zIndex: 3,
            }}
          />
        </motion.div>

        {/* Desktop Arrow Controls */}
        {index > 0 && (
          <IconButton
            aria-label="Previous story"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              position: 'fixed',
              left: 24,
              color: '#FFFFFF',
              bgcolor: 'rgba(255,255,255,0.14)',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.24)' },
            }}
          >
            <ChevronLeftIcon />
          </IconButton>
        )}
        {index < stories.length - 1 && (
          <IconButton
            aria-label="Next story"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              position: 'fixed',
              right: 24,
              color: '#FFFFFF',
              bgcolor: 'rgba(255,255,255,0.14)',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.24)' },
            }}
          >
            <ChevronRightIcon />
          </IconButton>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
