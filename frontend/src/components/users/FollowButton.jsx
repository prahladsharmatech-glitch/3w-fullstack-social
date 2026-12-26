import { useEffect, useState } from 'react';
import { Button } from '@mui/material';
import { toggleFollowUserRequest } from '../../services/userService';

export default function FollowButton({
  userId,
  initialFollowing = false,
  size = 'small',
  onToggle,
  onError,
  disabled = false,
}) {
  const [following, setFollowing] = useState(Boolean(initialFollowing));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFollowing(Boolean(initialFollowing));
  }, [initialFollowing]);

  const handleClick = async (event) => {
    event.stopPropagation();
    if (!userId || loading || disabled) return;

    const previous = following;
    setFollowing(!previous);
    setLoading(true);

    try {
      const result = await toggleFollowUserRequest(userId);
      const nextState =
        typeof result?.following === 'boolean' ? result.following : !previous;
      setFollowing(nextState);
      if (onToggle) onToggle(userId, nextState);
    } catch (err) {
      setFollowing(previous);
      if (onError) onError(err?.message || 'Could not update follow status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={following ? 'outlined' : 'contained'}
      size={size}
      onClick={handleClick}
      disabled={disabled || loading || !userId}
      aria-pressed={following}
      sx={{
        minWidth: 78,
        px: 1.75,
        py: 0.45,
        fontSize: '0.8rem',
        fontWeight: 600,
        borderRadius: '8px',
        flexShrink: 0,
      }}
    >
      {following ? 'Following' : 'Follow'}
    </Button>
  );
}
