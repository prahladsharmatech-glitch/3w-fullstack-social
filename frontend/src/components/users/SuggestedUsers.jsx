import { useEffect, useState } from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import UserAvatar from './UserAvatar';
import FollowButton from './FollowButton';
import { fetchSuggestedUsersRequest } from '../../services/userService';
import { getEntityId } from '../../services/api';
import { normalizeHandle } from '../../utils/validators';
import { useAuth } from '../../hooks/useAuth';

export default function SuggestedUsers({ limit = 4, horizontal = false }) {
  const { user: currentUser } = useAuth();
  const currentUserId = getEntityId(currentUser);

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    fetchSuggestedUsersRequest(limit)
      .then((list) => {
        if (!active) return;
        const filtered = (Array.isArray(list) ? list : []).filter(
          (item) => getEntityId(item) !== currentUserId
        );
        setUsers(filtered);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Unable to load suggestions.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [limit, currentUserId]);

  return (
    <Box className="surface-card" sx={{ p: 2.25 }}>
      <Typography
        variant="subtitle1"
        sx={{ fontWeight: 700, mb: 1.75, fontSize: '1rem', color: 'text.primary' }}
      >
        Suggested for you
      </Typography>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2.5 }}>
          <CircularProgress size={22} />
        </Box>
      ) : error ? (
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.84rem' }}>
          {error}
        </Typography>
      ) : users.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
          No suggestions available right now.
        </Typography>
      ) : (
        <Box
          className={horizontal ? 'suggested-scroll' : undefined}
          sx={
            horizontal
              ? { display: 'flex', gap: 1.5 }
              : { display: 'flex', flexDirection: 'column', gap: 1.25 }
          }
        >
          {users.map((person) => {
            const personId = getEntityId(person);
            const fullName = person.fullName || person.name || person.username || 'User';
            return (
              <Box
                key={personId || fullName}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.25,
                  p: 1,
                  borderRadius: '12px',
                  border: '1px solid var(--color-border)',
                  bgcolor: 'var(--color-card)',
                  minWidth: horizontal ? 215 : 0,
                  flexShrink: horizontal ? 0 : 1,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                  <UserAvatar
                    src={person.avatar || person.profilePicture}
                    name={fullName}
                    size={38}
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="body2"
                      noWrap
                      sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.25 }}
                    >
                      {fullName}
                    </Typography>
                    <Typography
                      variant="caption"
                      noWrap
                      color="text.secondary"
                      sx={{ display: 'block', lineHeight: 1.3 }}
                    >
                      {normalizeHandle(person.username)}
                    </Typography>
                  </Box>
                </Box>
                <FollowButton
                  userId={personId}
                  initialFollowing={Boolean(person.isFollowing)}
                />
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
