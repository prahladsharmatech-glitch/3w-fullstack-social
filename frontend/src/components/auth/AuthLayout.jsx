import { Avatar, AvatarGroup, Box, Typography } from '@mui/material';
import WifiIcon from '@mui/icons-material/Wifi';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined';
import VerifiedIcon from '@mui/icons-material/Verified';
import '../../styles/Auth.css';

export default function AuthLayout({ children }) {
  return (
    <div className="auth-split">
      {/* Left Branding & Visual Showcase */}
      <section className="auth-brand-pane" aria-label="3W Social brand showcase">
        <div>
          <div className="auth-brand-logo">
            <span className="auth-brand-logo__badge" aria-hidden="true">
              <WifiIcon sx={{ fontSize: 26 }} />
            </span>
            <span>3W Social</span>
          </div>

          <div className="auth-brand-copy">
            <h1 className="auth-brand-headline">
              Welcome to Your{' '}
              <span className="auth-brand-headline__accent">Social Universe.</span>
            </h1>
            <p className="auth-brand-subtitle">
              Connect with people, share your moments, and discover conversations that matter.
            </p>
          </div>
        </div>

        {/* Decorative Floating Social UI Showcase */}
        <div className="auth-visual-stage" aria-hidden="true">
          {/* Floating Profile Post Card */}
          <div className="auth-float-card auth-float-profile">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.25 }}>
              <Avatar
                sx={{ width: 38, height: 38, bgcolor: '#1976D2', fontSize: 14, fontWeight: 700 }}
              >
                RO
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#1F2937' }}>
                    Rejoice Okorie
                  </Typography>
                  <VerifiedIcon sx={{ fontSize: 14, color: '#1976D2' }} />
                </Box>
                <Typography variant="caption" sx={{ color: '#6B7280' }}>
                  @okoriesqld · 2m ago
                </Typography>
              </Box>
            </Box>
            <Typography variant="body2" sx={{ fontSize: '0.84rem', color: '#374151', lineHeight: 1.45 }}>
              Just launched our new React + MongoDB feed on <strong>#3WSocial</strong>! Loving the smooth UI.
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1.25, color: '#6B7280' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontSize: '0.78rem' }}>
                <FavoriteIcon sx={{ fontSize: 16, color: '#E11D48' }} /> 48
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontSize: '0.78rem' }}>
                <ChatBubbleOutlineIcon sx={{ fontSize: 15 }} /> 12
              </Box>
            </Box>
          </div>

          {/* Floating Notification Pill */}
          <div className="auth-float-card auth-float-notif">
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: '10px',
                bgcolor: 'rgba(25, 118, 210, 0.12)',
                color: '#1976D2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <NotificationsActiveOutlinedIcon sx={{ fontSize: 18 }} />
            </Box>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#1F2937', display: 'block' }}>
                New Like &amp; Comment
              </Typography>
              <Typography variant="caption" sx={{ color: '#6B7280', fontSize: '0.7rem' }}>
                Shreya liked your post
              </Typography>
            </Box>
          </div>

          {/* Floating Reaction Dock */}
          <div className="auth-float-card auth-float-reactions">
            <span style={{ fontSize: '1.15rem' }}>❤️</span>
            <span style={{ fontSize: '1.15rem' }}>🔥</span>
            <span style={{ fontSize: '1.15rem' }}>👏</span>
            <span style={{ fontSize: '1.15rem' }}>🚀</span>
          </div>
        </div>

        {/* Community Indicator */}
        <div className="auth-community-pill">
          <AvatarGroup
            max={3}
            sx={{
              '& .MuiAvatar-root': {
                width: 26,
                height: 26,
                fontSize: 11,
                border: '2px solid #1565C0',
              },
            }}
          >
            <Avatar sx={{ bgcolor: '#0EA5E9' }}>P</Avatar>
            <Avatar sx={{ bgcolor: '#DB2777' }}>S</Avatar>
            <Avatar sx={{ bgcolor: '#16A34A' }}>W</Avatar>
          </AvatarGroup>
          <span>Join the growing 3W Social community</span>
        </div>
      </section>

      {/* Right Authentication Form Panel */}
      <main className="auth-form-pane">
        <div className="auth-form-card">
          <div className="auth-mobile-brand">
            <span className="auth-mobile-brand__badge" aria-hidden="true">
              <WifiIcon sx={{ fontSize: 22 }} />
            </span>
            <span>3W Social</span>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
