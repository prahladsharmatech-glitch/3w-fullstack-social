import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  TextField,
  Typography,
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import UserAvatar from '../components/users/UserAvatar';
import PostCard from '../components/posts/PostCard';
import FeedFilters from '../components/posts/FeedFilters';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import ErrorMessage from '../components/common/ErrorMessage';
import { useAuth } from '../hooks/useAuth';
import {
  deletePostRequest,
  fetchLikedPostsRequest,
  fetchPostsRequest,
  toggleLikePostRequest,
} from '../services/postService';
import {
  fetchUserProfileRequest,
  updateProfileRequest,
} from '../services/userService';
import { normalizePost } from '../utils/postHelpers';
import { normalizeHandle } from '../utils/validators';

const PROFILE_TABS = [
  { key: 'posts', label: 'My Posts' },
  { key: 'liked', label: 'Liked Posts' },
];

export default function MyProfile() {
  const { user, updateUser } = useAuth();
  const userId = String(user?.id || user?._id || '');

  const [activeTab, setActiveTab] = useState('posts');
  const [profile, setProfile] = useState(user);
  const [myPosts, setMyPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [likedLoading, setLikedLoading] = useState(false);
  const [error, setError] = useState('');
  const [likedError, setLikedError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: '',
    username: '',
    bio: '',
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [toast, setToast] = useState('');

  const loadProfileAndPosts = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError('');

    try {
      const [profileData, postsData] = await Promise.all([
        fetchUserProfileRequest().catch(() => user),
        fetchPostsRequest({ authorId: userId, page: 1, limit: 50 }),
      ]);

      if (profileData) {
        setProfile(profileData);
        updateUser(profileData);
      }
      const normalized = postsData.posts
        .map((p) => normalizePost(p, userId))
        .filter(Boolean)
        .filter((p) => !p.author.id || p.author.id === userId);
      setMyPosts(normalized);
    } catch (err) {
      setError(err?.message || 'Unable to load profile data.');
    } finally {
      setLoading(false);
    }
  }, [userId, user, updateUser]);

  useEffect(() => {
    loadProfileAndPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    if (activeTab !== 'liked') return undefined;
    let active = true;
    setLikedLoading(true);
    setLikedError('');

    fetchLikedPostsRequest()
      .then((list) => {
        if (!active) return;
        const normalized = (Array.isArray(list) ? list : [])
          .map((p) => normalizePost(p, userId))
          .filter(Boolean);
        setLikedPosts(normalized);
      })
      .catch((err) => {
        if (!active) return;
        setLikedError(err?.message || 'Liked posts endpoint is not available.');
      })
      .finally(() => {
        if (active) setLikedLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeTab, userId]);

  const stats = useMemo(() => {
    const totalLikes = myPosts.reduce((sum, p) => sum + (p.likesCount || 0), 0);
    const totalComments = myPosts.reduce((sum, p) => sum + (p.commentsCount || 0), 0);
    return {
      posts: myPosts.length,
      likes: totalLikes,
      comments: totalComments,
    };
  }, [myPosts]);

  const openEditDialog = () => {
    setEditForm({
      fullName: profile?.fullName || profile?.name || '',
      username: (profile?.username || '').replace(/^@+/, ''),
      bio: profile?.bio || '',
    });
    setSaveError('');
    setEditOpen(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      const updated = await updateProfileRequest({
        fullName: editForm.fullName,
        username: editForm.username,
        email: profile?.email,
        bio: editForm.bio,
      });
      setProfile(updated);
      updateUser(updated);
      setEditOpen(false);
      setToast('Profile updated successfully.');
    } catch (err) {
      setSaveError(err?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleLike = async (postId) => {
    const updateList = (list) =>
      list.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.likedByMe;
        return {
          ...p,
          likedByMe: nextLiked,
          likesCount: Math.max(0, p.likesCount + (nextLiked ? 1 : -1)),
        };
      });

    setMyPosts(updateList);
    setLikedPosts(updateList);

    try {
      await toggleLikePostRequest(postId);
    } catch (err) {
      setMyPosts(updateList);
      setLikedPosts(updateList);
      throw err;
    }
  };

  const handleCommentCount = (postId, value, isAbsolute) => {
    const update = (list) =>
      list.map((p) =>
        p.id === postId
          ? {
              ...p,
              commentsCount: isAbsolute
                ? Math.max(0, value)
                : Math.max(0, p.commentsCount + value),
            }
          : p
      );
    setMyPosts(update);
    setLikedPosts(update);
  };

  const handleDeletePost = async (postId) => {
    await deletePostRequest(postId);
    setMyPosts((prev) => prev.filter((p) => p.id !== postId));
    setLikedPosts((prev) => prev.filter((p) => p.id !== postId));
    setToast('Post deleted.');
  };

  const displayName = profile?.fullName || profile?.name || profile?.username || 'User';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
      {/* Profile Header Card */}
      <Box className="surface-card" sx={{ overflow: 'hidden' }}>
        <div className="profile-banner" />

        <Box sx={{ px: { xs: 2.25, sm: 3 }, pb: 3 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 2,
              mt: { xs: -6, sm: -7 },
              mb: 1.5,
              flexWrap: 'wrap',
            }}
          >
            <UserAvatar
              src={profile?.avatar || profile?.profilePicture}
              name={displayName}
              size={104}
              sx={{
                border: '4px solid var(--color-card)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
              }}
            />
            <Button
              variant="contained"
              startIcon={<EditOutlinedIcon fontSize="small" />}
              onClick={openEditDialog}
              sx={{ px: 2.5, py: 0.9, mb: 0.5 }}
            >
              Edit Profile
            </Button>
          </Box>

          <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary' }}>
            {displayName}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {normalizeHandle(profile?.username)}
          </Typography>

          {profile?.bio && (
            <Typography variant="body2" sx={{ color: 'text.primary', mb: 2, lineHeight: 1.5 }}>
              {profile.bio}
            </Typography>
          )}

          {/* Profile Statistics */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap', mt: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                {stats.posts}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Posts
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                {stats.likes}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Likes
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                {stats.comments}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Comments
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Profile Tabs */}
      <FeedFilters
        filters={PROFILE_TABS}
        activeFilter={activeTab}
        onChange={setActiveTab}
        ariaLabel="Profile tabs"
      />

      {/* Tab Content */}
      {activeTab === 'posts' ? (
        loading ? (
          <Loader label="Loading your posts..." />
        ) : error ? (
          <ErrorMessage message={error} onRetry={loadProfileAndPosts} />
        ) : myPosts.length === 0 ? (
          <EmptyState
            icon={<ArticleOutlinedIcon sx={{ fontSize: 28 }} />}
            title="You haven't posted anything yet"
            description="Share your thoughts, projects, or images with the 3W Social community."
          />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {myPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onToggleLike={handleToggleLike}
                onCommentCountChange={handleCommentCount}
                onDeletePost={handleDeletePost}
              />
            ))}
          </Box>
        )
      ) : likedLoading ? (
        <Loader label="Loading liked posts..." />
      ) : likedError ? (
        <ErrorMessage message={likedError} />
      ) : likedPosts.length === 0 ? (
        <EmptyState
          icon={<FavoriteBorderIcon sx={{ fontSize: 28 }} />}
          title="No liked posts yet"
          description="Posts you like in the feed will appear here."
        />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {likedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onToggleLike={handleToggleLike}
              onCommentCountChange={handleCommentCount}
            />
          ))}
        </Box>
      )}

      {/* Edit Profile Dialog */}
      <Dialog
        open={editOpen}
        onClose={saving ? undefined : () => setEditOpen(false)}
        fullWidth
        maxWidth="sm"
        aria-labelledby="edit-profile-title"
      >
        <DialogTitle id="edit-profile-title" sx={{ fontWeight: 700 }}>
          Edit Profile
        </DialogTitle>
        <Box component="form" onSubmit={handleSaveProfile}>
          <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {saveError && <Alert severity="error">{saveError}</Alert>}
            <TextField
              fullWidth
              label="Full Name"
              value={editForm.fullName}
              onChange={(e) => setEditForm((p) => ({ ...p, fullName: e.target.value }))}
              required
            />
            <TextField
              fullWidth
              label="Username"
              value={editForm.username}
              onChange={(e) => setEditForm((p) => ({ ...p, username: e.target.value }))}
              required
            />
            <TextField
              fullWidth
              label="Bio"
              multiline
              rows={3}
              value={editForm.bio}
              onChange={(e) => setEditForm((p) => ({ ...p, bio: e.target.value }))}
              inputProps={{ maxLength: 240 }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setEditOpen(false)} disabled={saving} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? <CircularProgress size={18} color="inherit" /> : 'Save Changes'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={2600}
        onClose={() => setToast('')}
        message={toast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}
