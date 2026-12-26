import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from '@mui/material';
import WifiIcon from '@mui/icons-material/Wifi';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AddIcon from '@mui/icons-material/Add';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import CloseIcon from '@mui/icons-material/Close';
import UserAvatar from '../users/UserAvatar';
import { useAuth } from '../../hooks/useAuth';
import { useSettings } from '../../context/SettingsContext';
import { useThemeMode } from '../../context/ThemeContext';
import { normalizeHandle } from '../../utils/validators';

export default function Header() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { searchQuery, setSearchQuery, setCreatePostModalOpen } = useSettings();
  const { isDark, toggleTheme } = useThemeMode();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [userAnchor, setUserAnchor] = useState(null);
  const [notifAnchor, setNotifAnchor] = useState(null);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  // Debounced search query update
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(localSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch, setSearchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchQuery(localSearch);
    if (localSearch.trim()) {
      navigate(`/explore?q=${encodeURIComponent(localSearch.trim())}`);
    }
  };

  const handleLogout = async () => {
    setUserAnchor(null);
    await logout();
    navigate('/login', { replace: true });
  };

  const displayName = user?.fullName || user?.name || user?.username || 'User';

  return (
    <header className="app-header">
      <div className="app-header__inner">
        {/* Left: Brand Logo */}
        <Link to="/" className="app-logo" aria-label="3W Social Home">
          <span className="app-logo__icon" aria-hidden="true">
            <WifiIcon sx={{ fontSize: 22 }} />
          </span>
          <span className="app-logo__text">3W Social</span>
        </Link>

        {/* Center: Search */}
        <form
          className="header-search"
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Search posts and users"
        >
          <span className="header-search__icon" aria-hidden="true">
            <SearchIcon sx={{ fontSize: 20 }} />
          </span>
          <input
            type="search"
            className="header-search__input"
            placeholder="Search posts, users, topics..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            aria-label="Search posts, users, topics"
          />
          {localSearch && (
            <IconButton
              size="small"
              aria-label="Clear search"
              onClick={() => {
                setLocalSearch('');
                setSearchQuery('');
              }}
              sx={{
                position: 'absolute',
                right: 6,
                top: '50%',
                transform: 'translateY(-50%)',
                p: 0.4,
              }}
            >
              <CloseIcon sx={{ fontSize: 16 }} />
            </IconButton>
          )}
        </form>

        {/* Right: Actions */}
        <div className="header-actions">
          <Tooltip title="Notifications">
            <IconButton
              aria-label="Notifications"
              onClick={(e) => setNotifAnchor(e.currentTarget)}
              sx={{ color: 'var(--color-text-primary)' }}
            >
              <Badge variant="dot" color="primary" invisible>
                <NotificationsNoneIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          <Tooltip title={displayName}>
            <IconButton
              onClick={(e) => setUserAnchor(e.currentTarget)}
              aria-label="Open user menu"
              aria-controls={userAnchor ? 'user-dropdown-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={Boolean(userAnchor)}
              sx={{ p: 0.25 }}
            >
              <UserAvatar
                src={user?.avatar || user?.profilePicture}
                name={displayName}
                size={36}
                online
              />
            </IconButton>
          </Tooltip>

          <Button
            className="header-create-btn"
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreatePostModalOpen(true)}
            sx={{
              px: 2.25,
              py: 0.85,
              borderRadius: '10px',
              whiteSpace: 'nowrap',
              fontSize: '0.88rem',
            }}
          >
            Create Post
          </Button>
        </div>
      </div>

      {/* Notifications Popover Menu */}
      <Menu
        anchorEl={notifAnchor}
        open={Boolean(notifAnchor)}
        onClose={() => setNotifAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 300, p: 1 } } }}
      >
        <Box sx={{ px: 1.5, py: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Notifications
          </Typography>
        </Box>
        <Divider />
        <Box sx={{ px: 2, py: 3, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            You&apos;re all caught up! No new notifications.
          </Typography>
        </Box>
      </Menu>

      {/* User Dropdown Menu */}
      <Menu
        id="user-dropdown-menu"
        anchorEl={userAnchor}
        open={Boolean(userAnchor)}
        onClose={() => setUserAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 230, py: 0.5 } } }}
      >
        <Box sx={{ px: 2, py: 1.25 }}>
          <Typography variant="subtitle2" noWrap sx={{ fontWeight: 700 }}>
            {displayName}
          </Typography>
          <Typography variant="caption" noWrap color="text.secondary" sx={{ display: 'block' }}>
            {normalizeHandle(user?.username)}
          </Typography>
        </Box>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem
          onClick={() => {
            setUserAnchor(null);
            navigate('/profile');
          }}
        >
          <ListItemIcon>
            <PersonOutlineIcon fontSize="small" />
          </ListItemIcon>
          My Profile
        </MenuItem>
        <MenuItem
          onClick={() => {
            setUserAnchor(null);
            navigate('/saved');
          }}
        >
          <ListItemIcon>
            <BookmarkBorderIcon fontSize="small" />
          </ListItemIcon>
          Saved Posts
        </MenuItem>
        <MenuItem
          onClick={() => {
            setUserAnchor(null);
            navigate('/settings');
          }}
        >
          <ListItemIcon>
            <SettingsOutlinedIcon fontSize="small" />
          </ListItemIcon>
          Settings
        </MenuItem>
        <MenuItem
          onClick={() => {
            toggleTheme();
          }}
        >
          <ListItemIcon>
            {isDark ? (
              <LightModeOutlinedIcon fontSize="small" />
            ) : (
              <DarkModeOutlinedIcon fontSize="small" />
            )}
          </ListItemIcon>
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </MenuItem>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem onClick={handleLogout} sx={{ color: 'var(--color-danger)' }}>
          <ListItemIcon sx={{ color: 'var(--color-danger)' }}>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>
    </header>
  );
}
