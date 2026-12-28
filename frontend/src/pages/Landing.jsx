import { Link, Navigate } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import WifiIcon from '@mui/icons-material/Wifi';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useAuth } from '../hooks/useAuth';
import '../styles/Landing.css';

const FEATURES = [
  {
    num: '02',
    title: 'MongoDB Collections',
    desc: 'Strictly users and posts — likes, comments, and follows are embedded cleanly for fast queries.',
  },
  {
    num: '60fps',
    title: 'Fluid Interactions',
    desc: 'Double-click heart burst, animated stories, shimmer skeletons, and smooth light/dark themes.',
  },
  {
    num: '100%',
    title: 'Full-Stack Live',
    desc: 'React + Vite + Material UI connected to an Express REST API on Render and MongoDB Atlas.',
  },
];

export default function Landing() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="landing-page">
      {/* Sticky Glass Navbar */}
      <header className="landing-nav">
        <Link to="/welcome" className="landing-brand">
          <span className="landing-brand__icon" aria-hidden="true">
            <WifiIcon sx={{ fontSize: 21 }} />
          </span>
          <span>3W Social</span>
        </Link>

        <nav className="landing-nav__links" aria-label="Landing navigation">
          <a href="#discover">Discover</a>
          <a href="#messaging">Messaging</a>
          <a href="#architecture">Architecture</a>
        </nav>

        <div className="landing-nav__actions">
          <Button component={Link} to="/login" color="inherit" size="small">
            Sign In
          </Button>
          <Button
            component={Link}
            to="/signup"
            variant="contained"
            size="small"
            sx={{ px: 2 }}
          >
            Get Started
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-pill">Live Full-Stack Social Platform</div>
        <h1>
          Your Community.
          <br />
          <span>Built for belonging.</span>
        </h1>
        <p>
          Share stories, spark conversations, and discover creators — powered by
          React.js, Material UI, Node.js, Express, and MongoDB Atlas.
        </p>

        <div className="landing-hero__cta">
          <Button
            component={Link}
            to="/signup"
            variant="contained"
            size="large"
            endIcon={<ArrowForwardIcon />}
            sx={{ px: 3.5, py: 1.35, fontSize: '0.98rem' }}
          >
            Join 3W Social
          </Button>
          <Button
            component={Link}
            to="/login"
            variant="outlined"
            size="large"
            sx={{ px: 3, py: 1.35, fontSize: '0.98rem' }}
          >
            Sign In
          </Button>
        </div>

        <div className="landing-chips">
          <span className="landing-chip">Instant Likes</span>
          <span className="landing-chip">Embedded Comments</span>
          <span className="landing-chip">JWT Authentication</span>
          <span className="landing-chip">Responsive Mobile UI</span>
        </div>

        <div className="landing-mockup">
          <img src="/showcase/feed.webp" alt="3W Social Feed preview" />
        </div>
      </section>

      {/* Discover & Profile */}
      <div className="landing-section-band" id="discover">
        <section className="landing-section">
          <div className="landing-eyebrow">Discover &amp; Connect</div>
          <h2 className="landing-heading">
            Designed for effortless content discovery.
          </h2>
          <p className="landing-sub">
            Explore trending topics, filter posts by hashtag, follow creators, and
            build your personal developer profile.
          </p>

          <div className="landing-grid-2">
            <div className="landing-card">
              <img src="/showcase/explore.webp" alt="Explore page preview" loading="lazy" />
              <div className="landing-card__caption">
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  Explore Feed
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Trending topics &amp; grid
                </Typography>
              </div>
            </div>
            <div className="landing-card">
              <img src="/showcase/profile.webp" alt="Profile page preview" loading="lazy" />
              <div className="landing-card__caption">
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  Creator Profiles
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Stats, bio &amp; liked posts
                </Typography>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Messaging & Saved */}
      <section className="landing-section" id="messaging">
        <div className="landing-eyebrow">Rich Social Modules</div>
        <h2 className="landing-heading">Conversations that feel alive.</h2>
        <p className="landing-sub">
          Split-pane messaging with emoji reactions, replies, image previews, saved
          bookmarks, and persistent dark mode.
        </p>

        <div className="landing-grid-2">
          <div className="landing-card">
            <img src="/showcase/chat.webp" alt="Chat module preview" loading="lazy" />
            <div className="landing-card__caption">
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Interactive Messaging
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Reactions · Replies · Lightbox
              </Typography>
            </div>
          </div>
          <div className="landing-card">
            <img src="/showcase/saved.webp" alt="Saved posts preview" loading="lazy" />
            <div className="landing-card__caption">
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Saved Posts
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Per-user local bookmarks
              </Typography>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Highlights */}
      <div className="landing-section-band" id="architecture">
        <section className="landing-section">
          <div className="landing-eyebrow">Engineering Rigor</div>
          <h2 className="landing-heading">Minimal schema. Maximum speed.</h2>
          <div className="landing-grid-3">
            {FEATURES.map((item) => (
              <div key={item.title} className="landing-card landing-feature-box">
                <div className="landing-feature-num">{item.num}</div>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                  {item.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  {item.desc}
                </Typography>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Footer CTA */}
      <footer className="landing-footer">
        <h2>Start sharing your world.</h2>
        <p>Built with React.js, Vite, Material UI, Node.js, Express.js &amp; MongoDB Atlas.</p>
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            component={Link}
            to="/signup"
            variant="contained"
            size="large"
            endIcon={<ArrowForwardIcon />}
            sx={{
              bgcolor: '#FFFFFF',
              color: '#101B3D',
              px: 3.5,
              py: 1.3,
              '&:hover': { bgcolor: '#F1F5F9' },
            }}
          >
            Create Free Account
          </Button>
          <Button
            component={Link}
            to="/login"
            variant="outlined"
            size="large"
            sx={{
              borderColor: 'rgba(255,255,255,0.35)',
              color: '#FFFFFF',
              px: 3,
              py: 1.3,
              '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.08)' },
            }}
          >
            Sign In
          </Button>
        </Box>
        <div className="landing-footer__meta">
          <span>© 2026 3W Social</span>
          <span>Connect. Share. Belong.</span>
        </div>
      </footer>
    </div>
  );
}
