import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Typography } from '@mui/material';
import UserAvatar from '../users/UserAvatar';
import StoryViewer from './StoryViewer';
import { useAuth } from '../../hooks/useAuth';
import { fetchSuggestedUsersRequest } from '../../services/userService';
import { getEntityId } from '../../services/api';

const STORY_GRADIENTS = [
  'linear-gradient(145deg, #1976D2 0%, #4F46E5 100%)',
  'linear-gradient(145deg, #0EA5E9 0%, #0D9488 100%)',
  'linear-gradient(145deg, #DB2777 0%, #7C3AED 100%)',
  'linear-gradient(145deg, #EA580C 0%, #E11D48 100%)',
  'linear-gradient(145deg, #2563EB 0%, #06B6D4 100%)',
];

export default function StoriesBar() {
  const { user } = useAuth();
  const [suggested, setSuggested] = useState([]);
  const [seenIds, setSeenIds] = useState(() => new Set());
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    let active = true;
    fetchSuggestedUsersRequest(8)
      .then((list) => {
        if (active) setSuggested(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        // Silently show just the signed-in user's profile highlight if request fails
      });
    return () => {
      active = false;
    };
  }, []);

  const stories = useMemo(() => {
    const items = [];
    if (user) {
      const displayName = user.fullName || user.name || user.username || 'You';
      items.push({
        id: getEntityId(user) || 'me',
        fullName: 'Your Story',
        username: user.username || 'you',
        avatar: user.avatar || user.profileImage || '',
        caption: user.bio || `${displayName} is building on 3W Social!`,
        gradient: STORY_GRADIENTS[0],
      });
    }

    suggested.forEach((person, idx) => {
      const id = getEntityId(person);
      if (!id || items.some((item) => item.id === id)) return;
      const fullName = person.fullName || person.name || person.username || 'Member';
      items.push({
        id,
        fullName: fullName.split(' ')[0],
        username: person.username || 'member',
        avatar: person.avatar || person.profileImage || '',
        caption: person.bio || `Check out @${person.username}'s latest updates on 3W Social.`,
        gradient: STORY_GRADIENTS[(idx + 1) % STORY_GRADIENTS.length],
      });
    });

    return items;
  }, [user, suggested]);

  const markSeen = useCallback((id) => {
    setSeenIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  if (stories.length === 0) return null;

  return (
    <>
      <Box className="surface-card" sx={{ px: 2, py: 1.5 }}>
        <div className="stories-bar" role="region" aria-label="Member stories">
          {stories.map((story, idx) => {
            const isSeen = seenIds.has(story.id);
            return (
              <button
                key={story.id}
                type="button"
                className="story-item"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View ${story.fullName}'s story`}
              >
                <span className={`story-ring${isSeen ? ' story-ring--seen' : ''}`}>
                  <span className="story-ring__inner">
                    <UserAvatar
                      src={story.avatar}
                      name={story.fullName}
                      size={52}
                    />
                  </span>
                </span>
                <Typography
                  variant="caption"
                  noWrap
                  sx={{
                    maxWidth: 72,
                    fontWeight: isSeen ? 400 : 600,
                    color: isSeen ? 'text.secondary' : 'text.primary',
                    fontSize: '0.75rem',
                  }}
                >
                  {story.fullName}
                </Typography>
              </button>
            );
          })}
        </div>
      </Box>

      {activeIndex !== null && (
        <StoryViewer
          stories={stories}
          initialIndex={activeIndex}
          onSeen={markSeen}
          onClose={() => setActiveIndex(null)}
        />
      )}
    </>
  );
}
