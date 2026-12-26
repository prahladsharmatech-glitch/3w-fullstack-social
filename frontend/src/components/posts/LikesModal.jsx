import { useEffect, useState } from 'react';
import {
  Box,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import UserAvatar from '../users/UserAvatar';
import ErrorMessage from '../common/ErrorMessage';
import { fetchPostLikesRequest } from '../../services/postService';
import { getEntityId } from '../../services/api';
import { normalizeHandle } from '../../utils/validators';

export default function LikesModal({ open, postId, onClose }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !postId) return undefined;
    let active = true;

    setLoading(true);
    setError('');
    setUsers([]);

    fetchPostLikesRequest(postId)
      .then((list) => {
        if (!active) return;
        setUsers(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Unable to load likes.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, postId]);

  return (
    <Dialog
      open={Boolean(open)}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="likes-modal-title"
    >
      <DialogTitle
        id="likes-modal-title"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontWeight: 700,
          pb: 1,
        }}
      >
        Liked by
        <IconButton aria-label="Close likes modal" onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ minHeight: 160, maxHeight: 400, p: 2 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        ) : error ? (
          <ErrorMessage message={error} />
        ) : users.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textAlign: 'center', py: 4 }}
          >
            No likes yet. Be the first to like this post!
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {users.map((entry, index) => {
              const userObj =
                entry && typeof entry === 'object' ? entry.user || entry : { name: 'User' };
              const fullName =
                userObj.fullName || userObj.name || userObj.username || 'User';
              const key = getEntityId(userObj) || `${fullName}-${index}`;

              return (
                <Box
                  key={key}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}
                >
                  <UserAvatar
                    src={userObj.avatar || userObj.profilePicture}
                    name={fullName}
                    size={40}
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                      {fullName}
                    </Typography>
                    <Typography variant="caption" noWrap color="text.secondary">
                      {normalizeHandle(userObj.username)}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}
