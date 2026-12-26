import { useEffect, useState } from 'react';
import WifiIcon from '@mui/icons-material/Wifi';
import { useAuth } from '../../hooks/useAuth';
import '../../styles/SplashScreen.css';

const SESSION_KEY = '3w_social_splash_shown';
const MIN_DISPLAY_MS = 2000;
const EXIT_DURATION_MS = 480;

export default function SplashScreen({ children }) {
  const { initializing } = useAuth();

  const [shouldShow, setShouldShow] = useState(() => {
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [minElapsed, setMinElapsed] = useState(false);
  const [exiting, setExiting] = useState(false);

  // Respect prefers-reduced-motion with a shorter display time
  useEffect(() => {
    if (!shouldShow) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const timer = setTimeout(
      () => setMinElapsed(true),
      prefersReduced ? 320 : MIN_DISPLAY_MS
    );

    return () => clearTimeout(timer);
  }, [shouldShow]);

  // Begin exit transition only when BOTH min intro time AND real auth init finish
  useEffect(() => {
    if (!shouldShow || !minElapsed || initializing) return undefined;

    setExiting(true);
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }

    const doneTimer = setTimeout(() => {
      setShouldShow(false);
    }, EXIT_DURATION_MS);

    return () => clearTimeout(doneTimer);
  }, [shouldShow, minElapsed, initializing]);

  return (
    <>
      {children}

      {shouldShow && (
        <div
          className={`splash-overlay${exiting ? ' splash-overlay--exiting' : ''}`}
          role="status"
          aria-live="polite"
          aria-label="Launching 3W Social"
        >
          <div className="splash-ambient" aria-hidden="true" />

          <div className="splash-stage">
            <div className="splash-logo-wrap">
              <div className="splash-orbit" aria-hidden="true" />
              <div className="splash-logo-card">
                <WifiIcon sx={{ fontSize: { xs: 40, sm: 46 } }} />
              </div>
            </div>

            <h1 className="splash-title">3W Social</h1>
            <p className="splash-tagline">Connect. Share. Belong.</p>

            <div className="splash-progress-track" aria-hidden="true">
              <div className="splash-progress-bar" />
            </div>
          </div>

          <div className="splash-footer">3W Full Stack Social Platform</div>
        </div>
      )}
    </>
  );
}
