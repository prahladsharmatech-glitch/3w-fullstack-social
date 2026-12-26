import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Typography,
} from '@mui/material';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import UserAvatar from '../users/UserAvatar';
import ErrorMessage from '../common/ErrorMessage';
import {
  addCommentRequest,
  fetchPostCommentsRequest,
} from '../../services/postService';
import { getEntityId } from '../../services/api';
import { formatRelativeTime } from '../../utils/formatDate';
import { useAuth } from '../../hooks/useAuth';

export default function CommentSection({ postId, onCommentAdded }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    fetchPostCommentsRequest(postId)
      .then((list) => {
        if (!active) return;
        setComments(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Unable to load comments.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setError('');

    try {
      const { comment, commentsCount } = await addCommentRequest(postId, trimmed);
      const nextComment = comment || {
        id: `temp-${Date.now()}`,
        text: trimmed,
        author: user,
        createdAt: new Date().toISOString(),
      };
      setComments((prev) => [...prev, nextComment]);
      setText('');
      if (onCommentAdded) {
        onCommentAdded(commentsCount);
      }
    } catch (err) {
      setError(err?.message || 'Failed to post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ pt: 1 }}>
      <Divider sx={{ mb: 1.5 }} />

      {/* Comment Input */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.75 }}
      >
        <UserAvatar
          src={user?.avatar || user?.profilePicture}
          name={user?.fullName || user?.name || user?.username || 'User'}
          size={32}
        />
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment..."
          aria-label="Write a comment"
          maxLength={600}
          style={{
            flex: 1,
            height: 38,
            padding: '0 14px',
            borderRadius: '9999px',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-input-bg)',
            color: 'var(--color-text-primary)',
            fontSize: '0.88rem',
            outline: 'none',
          }}
        />
        <Button
          type="submit"
          variant="contained"
          size="small"
          disabled={!text.trim() || submitting}
          endIcon={
            submitting ? (
              <CircularProgress size={14} color="inherit" />
            ) : (
              <SendRoundedIcon sx={{ fontSize: 16 }} />
            )
          }
          sx={{ borderRadius: '9999px', px: 2, height: 38 }}
        >
          Send
        </Button>
      </Box>

      {error && <ErrorMessage message={error} sx={{ mb: 1.5 }} />}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          <CircularProgress size={20} />
        </Box>
      ) : comments.length === 0 ? (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', py: 1, textAlign: 'center' }}
        >
          No comments yet. Start the conversation!
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {comments.map((item, idx) => {
            const author =
              item.author && typeof item.author === 'object'
                ? item.author
                : item.user && typeof item.user === 'object'
                  ? item.user
                  : {};
            const authorName =
              author.fullName || author.name || item.authorName || item.username || 'User';
            const content = item.text ?? item.content ?? '';
            const key = getEntityId(item) || `${postId}-comment-${idx}`;

            return (
              <Box
                key={key}
                sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}
              >
                <UserAvatar
                  src={author.avatar || author.profilePicture}
                  name={authorName}
                  size={30}
                />
                <Box
                  sx={{
                    flex: 1,
                    bgcolor: 'var(--color-card-subtle)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '12px',
                    px: 1.5,
                    py: 1,
                    minWidth: 0,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      gap: 1,
                    }}
                  >
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      {authorName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>
                      {formatRelativeTime(item.createdAt || item.timestamp)}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: '0.87rem',
                      mt: 0.25,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}
                  >
                    {content}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
