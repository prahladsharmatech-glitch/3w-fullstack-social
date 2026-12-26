import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import FeedFilters from '../components/posts/FeedFilters';
import UserAvatar from '../components/users/UserAvatar';
import { useAuth } from '../hooks/useAuth';
import { useSettings } from '../context/SettingsContext';
import { useThemeMode } from '../context/ThemeContext';
import {
  updatePrivacySettingsRequest,
  updateProfileRequest,
} from '../services/userService';
import { validateEmail, validateFullName, validateUsername } from '../utils/validators';

const SETTINGS_TABS = [
  { key: 'account', label: 'Account' },
  { key: 'privacy', label: 'Privacy' },
  { key: 'notifications', label: 'Notifications' },
  { key: 'appearance', label: 'Appearance' },
];

export default function Settings() {
  const { user, updateUser } = useAuth();
  const { settings, updateSettings } = useSettings();
  const { mode, isDark, setThemeMode } = useThemeMode();

  const [activeTab, setActiveTab] = useState('account');

  // Account Form
  const [accountForm, setAccountForm] = useState({
    fullName: user?.fullName || user?.name || '',
    username: (user?.username || '').replace(/^@+/, ''),
    email: user?.email || '',
    bio: user?.bio || '',
  });
  const [accountSaving, setAccountSaving] = useState(false);
  const [accountStatus, setAccountStatus] = useState({ type: '', message: '' });

  // Privacy Form
  const [privacySaving, setPrivacySaving] = useState(false);
  const [privacyStatus, setPrivacyStatus] = useState({ type: '', message: '' });

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    setAccountStatus({ type: '', message: '' });

    const nameErr = validateFullName(accountForm.fullName);
    const userErr = validateUsername(accountForm.username);
    const emailErr = validateEmail(accountForm.email);

    if (nameErr || userErr || emailErr) {
      setAccountStatus({
        type: 'error',
        message: nameErr || userErr || emailErr,
      });
      return;
    }

    setAccountSaving(true);
    try {
      const updated = await updateProfileRequest(accountForm);
      updateUser(updated);
      setAccountStatus({ type: 'success', message: 'Account details saved successfully.' });
    } catch (err) {
      setAccountStatus({
        type: 'error',
        message: err?.message || 'Failed to save account details.',
      });
    } finally {
      setAccountSaving(false);
    }
  };

  const handleSavePrivacy = async () => {
    setPrivacyStatus({ type: '', message: '' });
    setPrivacySaving(true);
    try {
      await updatePrivacySettingsRequest(settings.privacy);
      setPrivacyStatus({ type: 'success', message: 'Privacy preferences saved.' });
    } catch (err) {
      setPrivacyStatus({
        type: 'error',
        message:
          err?.message ||
          'Could not save privacy preferences to the server.',
      });
    } finally {
      setPrivacySaving(false);
    }
  };

  const displayName = user?.fullName || user?.name || user?.username || 'User';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary' }}>
          Settings
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
          Manage your account and preferences
        </Typography>
      </Box>

      <FeedFilters
        filters={SETTINGS_TABS}
        activeFilter={activeTab}
        onChange={setActiveTab}
        ariaLabel="Settings sections"
      />

      {/* Account Tab */}
      {activeTab === 'account' && (
        <Box
          component="form"
          onSubmit={handleSaveAccount}
          className="surface-card"
          sx={{ p: { xs: 2.25, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Profile Information
          </Typography>

          {accountStatus.message && (
            <Alert severity={accountStatus.type} sx={{ borderRadius: '10px' }}>
              {accountStatus.message}
            </Alert>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <UserAvatar
              src={user?.avatar || user?.profilePicture}
              name={displayName}
              size={64}
            />
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {displayName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Profile photo updates use your backend avatar field.
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2,
            }}
          >
            <TextField
              fullWidth
              label="Full Name"
              size="small"
              value={accountForm.fullName}
              onChange={(e) => setAccountForm((p) => ({ ...p, fullName: e.target.value }))}
            />
            <TextField
              fullWidth
              label="Username"
              size="small"
              value={accountForm.username}
              onChange={(e) => setAccountForm((p) => ({ ...p, username: e.target.value }))}
            />
            <TextField
              fullWidth
              label="Email"
              size="small"
              type="email"
              value={accountForm.email}
              onChange={(e) => setAccountForm((p) => ({ ...p, email: e.target.value }))}
            />
            <TextField
              fullWidth
              label="Bio"
              size="small"
              multiline
              rows={3}
              value={accountForm.bio}
              onChange={(e) => setAccountForm((p) => ({ ...p, bio: e.target.value }))}
            />
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="submit"
              variant="contained"
              disabled={accountSaving}
              sx={{ px: 3, py: 0.9 }}
            >
              {accountSaving ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                'Save Changes'
              )}
            </Button>
          </Box>
        </Box>
      )}

      {/* Privacy Tab */}
      {activeTab === 'privacy' && (
        <Box
          className="surface-card"
          sx={{ p: { xs: 2.25, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2.25 }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Privacy Preferences
          </Typography>

          {privacyStatus.message && (
            <Alert severity={privacyStatus.type} sx={{ borderRadius: '10px' }}>
              {privacyStatus.message}
            </Alert>
          )}

          <FormControl fullWidth size="small">
            <InputLabel id="profile-visibility-label">Profile Visibility</InputLabel>
            <Select
              labelId="profile-visibility-label"
              label="Profile Visibility"
              value={settings.privacy.profileVisibility}
              onChange={(e) =>
                updateSettings({ privacy: { profileVisibility: e.target.value } })
              }
            >
              <MenuItem value="public">Public (Anyone can view)</MenuItem>
              <MenuItem value="followers">Followers Only</MenuItem>
              <MenuItem value="private">Private</MenuItem>
            </Select>
          </FormControl>

          <Divider />

          <FormControlLabel
            control={
              <Switch
                checked={settings.privacy.showActivityStatus}
                onChange={(e) =>
                  updateSettings({ privacy: { showActivityStatus: e.target.checked } })
                }
              />
            }
            label={
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Show Activity Status
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Let others see when you are online
                </Typography>
              </Box>
            }
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.privacy.allowTagging}
                onChange={(e) =>
                  updateSettings({ privacy: { allowTagging: e.target.checked } })
                }
              />
            }
            label={
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Allow Mentions &amp; Tagging
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Allow other members to mention your username
                </Typography>
              </Box>
            }
          />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              onClick={handleSavePrivacy}
              disabled={privacySaving}
              sx={{ px: 3 }}
            >
              {privacySaving ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                'Save Privacy Settings'
              )}
            </Button>
          </Box>
        </Box>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <Box
          className="surface-card"
          sx={{ p: { xs: 2.25, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2 }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Notification Preferences
          </Typography>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Email Notifications
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Receive updates about likes and comments
              </Typography>
            </Box>
            <Switch
              checked={settings.notifications.emailNotifications}
              onChange={(e) =>
                updateSettings({
                  notifications: { emailNotifications: e.target.checked },
                })
              }
            />
          </Box>

          <Divider />

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Push Notifications
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Real-time alerts on your device
              </Typography>
            </Box>
            <Switch
              checked={settings.notifications.pushNotifications}
              onChange={(e) =>
                updateSettings({
                  notifications: { pushNotifications: e.target.checked },
                })
              }
            />
          </Box>

          <Typography variant="caption" color="text.secondary">
            Stored in your browser for this account.
          </Typography>
        </Box>
      )}

      {/* Appearance Tab */}
      {activeTab === 'appearance' && (
        <Box
          className="surface-card"
          sx={{ p: { xs: 2.25, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2.25 }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Appearance
          </Typography>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Dark Mode
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Toggle dark theme for the interface (persisted automatically)
              </Typography>
            </Box>
            <Switch
              checked={isDark}
              onChange={(e) => setThemeMode(e.target.checked ? 'dark' : 'light')}
              inputProps={{ 'aria-label': 'Toggle dark mode' }}
            />
          </Box>

          <Divider />

          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            <Button
              variant={mode === 'light' ? 'contained' : 'outlined'}
              onClick={() => setThemeMode('light')}
            >
              Light Mode
            </Button>
            <Button
              variant={mode === 'dark' ? 'contained' : 'outlined'}
              onClick={() => setThemeMode('dark')}
            >
              Dark Mode
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
}
