import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getSavedPostIds,
  getUserSettings,
  setSavedPostIds,
  setUserSettings,
} from '../utils/storage';
import { useAuth } from '../hooks/useAuth';

export const SettingsContext = createContext(null);

const DEFAULT_SETTINGS = {
  privacy: {
    profileVisibility: 'public',
    showActivityStatus: true,
    allowTagging: true,
  },
  notifications: {
    emailNotifications: true,
    pushNotifications: true,
  },
};

export function SettingsProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id || user?._id || 'guest';

  const [settings, setSettings] = useState(() => {
    const stored = getUserSettings(userId);
    return stored
      ? {
          privacy: { ...DEFAULT_SETTINGS.privacy, ...stored.privacy },
          notifications: { ...DEFAULT_SETTINGS.notifications, ...stored.notifications },
        }
      : DEFAULT_SETTINGS;
  });

  const [savedPostIds, setSavedPostIdsState] = useState(() => getSavedPostIds(userId));
  const [searchQuery, setSearchQuery] = useState('');
  const [createPostModalOpen, setCreatePostModalOpen] = useState(false);

  // Sync user-specific saved posts & preferences whenever user changes
  useEffect(() => {
    const stored = getUserSettings(userId);
    setSettings(
      stored
        ? {
            privacy: { ...DEFAULT_SETTINGS.privacy, ...stored.privacy },
            notifications: { ...DEFAULT_SETTINGS.notifications, ...stored.notifications },
          }
        : DEFAULT_SETTINGS
    );
    setSavedPostIdsState(getSavedPostIds(userId));
  }, [userId]);

  const updateSettings = useCallback(
    (patch) => {
      setSettings((prev) => {
        const next = {
          privacy: { ...prev.privacy, ...(patch.privacy || {}) },
          notifications: { ...prev.notifications, ...(patch.notifications || {}) },
        };
        setUserSettings(userId, next);
        return next;
      });
    },
    [userId]
  );

  const toggleSavePost = useCallback(
    (postId) => {
      const id = String(postId || '');
      if (!id) return false;
      let isNowSaved = false;
      setSavedPostIdsState((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((item) => item !== id) : [id, ...prev];
        isNowSaved = !exists;
        return setSavedPostIds(userId, next);
      });
      return isNowSaved;
    },
    [userId]
  );

  const isPostSaved = useCallback(
    (postId) => savedPostIds.includes(String(postId || '')),
    [savedPostIds]
  );

  const value = useMemo(
    () => ({
      settings,
      updateSettings,
      savedPostIds,
      toggleSavePost,
      isPostSaved,
      searchQuery,
      setSearchQuery,
      createPostModalOpen,
      setCreatePostModalOpen,
    }),
    [
      settings,
      updateSettings,
      savedPostIds,
      toggleSavePost,
      isPostSaved,
      searchQuery,
      createPostModalOpen,
    ]
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return ctx;
}
