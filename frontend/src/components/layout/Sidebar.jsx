import { NavLink, useNavigate } from 'react-router-dom';
import { Box, Button, Divider, Typography } from '@mui/material';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ChatBubbleIcon from '@mui/icons-material/ChatBubble';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import UserAvatar from '../users/UserAvatar';
import { useAuth } from '../../hooks/useAuth';
import { normalizeHandle } from '../../utils/validators';

const NAV_ITEMS = [
  { label: 'Social Feed', to: '/', icon: GridViewOutlinedIcon, end: true },
  { label: 'My Profile', to: '/profile', icon: PersonOutlineIcon },
  { label: 'Explore', to: '/explore', icon: ExploreOutlinedIcon },
  { label: 'Chat', to: '/chat', icon: ChatBubbleOutlineIcon, activeIcon: ChatBubbleIcon },
  { label: 'Saved Posts', to: '/saved', icon: BookmarkBorderIcon },
  { label: 'Settings', to: '/settings', icon: SettingsOutlinedIcon },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const displayName = user?.fullName || user?.name || user?.username || 'User';

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="sidebar-left" aria-label="Primary navigation">
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ label, to, icon: Icon, activeIcon: ActiveIcon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `sidebar-nav__link${isActive ? ' sidebar-nav__link--active' : ''}`
            }
          >
            {({ isActive }) => {
              const DisplayIcon = isActive && ActiveIcon ? ActiveIcon : Icon;
              return (
                <>
                  <DisplayIcon sx={{ fontSize: 22 }} />
                  <span>{label}</span>
                </>
              );
            }}
          </NavLink>
        ))}
      </nav>

      {/* Current User Mini Profile + Logout */}
      <Box className="surface-card" sx={{ p: 1.75, mt: 1 }}>
        <Box
          onClick={() => navigate('/profile')}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            cursor: 'pointer',
            borderRadius: '10px',
            p: 0.5,
            '&:hover': { bgcolor: 'var(--color-card-subtle)' },
          }}
        >
          <UserAvatar
            src={user?.avatar || user?.profilePicture}
            name={displayName}
            size={38}
            online
          />
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="body2"
              noWrap
              sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1.25 }}
            >
              {displayName}
            </Typography>
            <Typography
              variant="caption"
              noWrap
              color="text.secondary"
              sx={{ display: 'block', lineHeight: 1.3 }}
            >
              {normalizeHandle(user?.username)}
            </Typography>
          </Box>
        </Box>
        <Divider sx={{ my: 1.25 }} />
        <Button
          fullWidth
          variant="text"
          size="small"
          startIcon={<LogoutIcon fontSize="small" />}
          onClick={handleLogout}
          sx={{
            justifyContent: 'flex-start',
            color: 'var(--color-text-secondary)',
            px: 1,
            '&:hover': {
              color: 'var(--color-danger)',
              bgcolor: 'rgba(220, 38, 38, 0.08)',
            },
          }}
        >
          Logout
        </Button>
      </Box>
    </aside>
  );
}
