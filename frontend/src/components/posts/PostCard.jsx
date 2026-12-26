import { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Box,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Snackbar,
  Typography,
} from '@mui/material';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import LinkIcon from '@mui/icons-material/Link';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import FavoriteIcon from '@mui/icons-material/Favorite';
import UserAvatar from '../users/UserAvatar';
import FollowButton from '../users/FollowButton';
import PostActions from './PostActions';
import CommentSection from './CommentSection';
import LikesModal from './LikesModal';
import ConfirmDialog from '../common/ConfirmDialog';
import { useAuth } from '../../hooks/useAuth';
import { useSettings } from '../../context/SettingsContext';
import { formatRelativeTime } from '../../utils/formatDate';
import { normalizeHandle } from '../../utils/validators';

function renderTextWithHashtags(text, onTagClick) {
  if (!text) return null;
  const parts = String(text).split(/(#[a-zA-Z0-9_]+)/g);
  return parts.map((part, idx) => {
    if (/^#[a-zA-Z0-9_]+$/.test(part)) {
      return (
        <span
          key={`${part}-${idx}`}
          className="post-card__hashtag"
          role="button"
          tabIndex={0}
          onClick={() => onTagClick(part)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onTagClick(part);
            }
          }}
        >
          {part}
        </span>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export default function PostCard({
  post,
  onToggleLike,
  onCommentCountChange,
  onDeletePost,
  compact = false,
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isPostSaved, toggleSavePost } = useSettings();

  const currentUserId = String(user?.id || user?._id || '');
  const isOwner = Boolean(currentUserId && post?.author?.id === currentUserId);
  const saved = isPostSaved(post.id);

  const [showComments, setShowComments] = useState(false);
  const [likesModalOpen, setLikesModalOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState('');
  const [imageLoaded, setImageLoaded] = useState(false);
  const [heartBurst, setHeartBurst] = useState(null);

  const handleTagClick = (tag) => {
    navigate(`/explore?tag=${encodeURIComponent(tag.replace(/^#/, ''))}`);
  };

  const handleLikeClick = async () => {
    if (!onToggleLike) return;
    try {
      await onToggleLike(post.id);
    } catch (err) {
      setToast(err?.message || 'Failed to update like.');
    }
  };

  // Instagram-style double-click heart burst on post image
  const handleImageDoubleClick = async (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const id = Date.now();
    setHeartBurst({ id, x, y });

    setTimeout(() => {
      setHeartBurst((curr) => (curr && curr.id === id ? null : curr));
    }, 820);

    // Only trigger API like if not already liked (never accidentally unlike on double-tap)
    if (!post.likedByMe && onToggleLike) {
      try {
        await onToggleLike(post.id);
      } catch (err) {
        setToast(err?.message || 'Failed to like post.');
      }
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/?post=${encodeURIComponent(post.id)}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setToast('Post link copied to clipboard.');
      } else {
        setToast('Share link ready.');
      }
    } catch {
      setToast('Unable to copy link.');
    }
  };

  const handleToggleSave = () => {
    const nowSaved = toggleSavePost(post.id);
    setToast(nowSaved ? 'Post saved.' : 'Removed from saved posts.');
    setMenuAnchor(null);
  };

  const handleConfirmDelete = async () => {
    if (!onDeletePost) return;
    setDeleting(true);
    try {
      await onDeletePost(post.id);
      setConfirmDeleteOpen(false);
    } catch (err) {
      setToast(err?.message || 'Failed to delete post.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="surface-card surface-card--interactive post-card"
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.25,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <UserAvatar
            src={post.author.avatar}
            name={post.author.fullName}
            size={compact ? 38 : 42}
          />
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="body2"
              noWrap
              sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1.3 }}
            >
              {post.author.fullName}
            </Typography>
            <Typography
              variant="caption"
              noWrap
              color="text.secondary"
              sx={{ display: 'block', lineHeight: 1.3 }}
            >
              {normalizeHandle(post.author.username)}
              {post.createdAt ? ` · ${formatRelativeTime(post.createdAt)}` : ''}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
          {!compact && !isOwner && post.author.id && (
            <FollowButton
              userId={post.author.id}
              initialFollowing={post.author.isFollowing}
              onError={(msg) => setToast(msg)}
            />
          )}
          <IconButton
            size="small"
            aria-label="Post options"
            onClick={(e) => setMenuAnchor(e.currentTarget)}
            sx={{ color: 'var(--color-text-secondary)' }}
          >
            <MoreHorizIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* Content Text */}
      {post.text && (
        <p className="post-card__text">
          {renderTextWithHashtags(post.text, handleTagClick)}
        </p>
      )}

      {/* Optional Post Image with Double-Click Heart Burst */}
      {post.image && (
        <div
          className="post-card__media"
          onDoubleClick={handleImageDoubleClick}
          title="Double-click to like"
          style={compact ? { maxHeight: 220 } : undefined}
        >
          {!imageLoaded && (
            <div
              className="skeleton-box"
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 0,
              }}
            />
          )}
          <img
            src={post.image}
            alt={`Post by ${post.author.fullName}`}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            className="post-card__image"
            style={{
              ...(compact ? { maxHeight: 220 } : {}),
              opacity: imageLoaded ? 1 : 0,
            }}
          />

          <AnimatePresence>
            {heartBurst && (
              <motion.div
                key={heartBurst.id}
                aria-hidden="true"
                initial={{ scale: 0, opacity: 0.95 }}
                animate={{ scale: [0, 1.35, 1.15], opacity: [0.95, 1, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.72, ease: 'easeOut' }}
                style={{
                  position: 'absolute',
                  left: heartBurst.x - 42,
                  top: heartBurst.y - 42,
                  pointerEvents: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 84,
                  height: 84,
                }}
              >
                <FavoriteIcon
                  sx={{
                    fontSize: 78,
                    color: '#FFFFFF',
                    filter: 'drop-shadow(0 6px 20px rgba(225, 29, 72, 0.55))',
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Footer Actions */}
      <PostActions
        liked={post.likedByMe}
        likesCount={post.likesCount}
        commentsCount={post.commentsCount}
        sharesCount={post.sharesCount}
        saved={saved}
        onToggleLike={handleLikeClick}
        onOpenLikes={() => {
          if (post.likesCount > 0) setLikesModalOpen(true);
        }}
        onToggleComments={() => setShowComments((prev) => !prev)}
        onShare={handleShare}
        onToggleSave={handleToggleSave}
      />

      {/* Animated Expandable Comments */}
      <AnimatePresence initial={false}>
        {showComments && (
          <motion.div
            key="comments"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <CommentSection
              postId={post.id}
              onCommentAdded={(nextCount) => {
                if (onCommentCountChange) {
                  if (typeof nextCount === 'number') {
                    onCommentCountChange(post.id, nextCount, true);
                  } else {
                    onCommentCountChange(post.id, 1, false);
                  }
                }
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* More Options Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem onClick={handleToggleSave}>
          <ListItemIcon>
            {saved ? (
              <BookmarkIcon fontSize="small" color="primary" />
            ) : (
              <BookmarkBorderIcon fontSize="small" />
            )}
          </ListItemIcon>
          {saved ? 'Unsave Post' : 'Save Post'}
        </MenuItem>
        <MenuItem
          onClick={() => {
            setMenuAnchor(null);
            handleShare();
          }}
        >
          <ListItemIcon>
            <LinkIcon fontSize="small" />
          </ListItemIcon>
          Copy Link
        </MenuItem>
        {isOwner && onDeletePost && (
          <MenuItem
            onClick={() => {
              setMenuAnchor(null);
              setConfirmDeleteOpen(true);
            }}
            sx={{ color: 'var(--color-danger)' }}
          >
            <ListItemIcon sx={{ color: 'var(--color-danger)' }}>
              <DeleteOutlineIcon fontSize="small" />
            </ListItemIcon>
            Delete Post
          </MenuItem>
        )}
      </Menu>

      {/* Likes Modal */}
      <LikesModal
        open={likesModalOpen}
        postId={post.id}
        onClose={() => setLikesModalOpen(false)}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete Post"
        message="Are you sure you want to permanently delete this post? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setConfirmDeleteOpen(false)}
      />

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={2600}
        onClose={() => setToast('')}
        message={toast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </motion.article>
  );
}
