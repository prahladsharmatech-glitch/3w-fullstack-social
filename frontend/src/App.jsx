import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ThemeModeProvider } from './context/ThemeContext';
import { SettingsProvider } from './context/SettingsContext';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import ErrorBoundary from './components/common/ErrorBoundary';
import Loader from './components/common/Loader';
import SplashScreen from './components/common/SplashScreen';

const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const SocialFeed = lazy(() => import('./pages/SocialFeed'));
const MyProfile = lazy(() => import('./pages/MyProfile'));
const Explore = lazy(() => import('./pages/Explore'));
const SavedPosts = lazy(() => import('./pages/SavedPosts'));
const Chat = lazy(() => import('./pages/Chat'));
const Settings = lazy(() => import('./pages/Settings'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <ThemeModeProvider>
          <AuthProvider>
            <SettingsProvider>
              <SplashScreen>
                <BrowserRouter>
                  <Suspense fallback={<Loader fullScreen label="Loading 3W Social..." />}>
                    <Routes>
                      {/* Public Routes */}
                      <Route path="/welcome" element={<Landing />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/signup" element={<Signup />} />

                      {/* Protected Application Routes */}
                      <Route
                        element={
                          <ProtectedRoute>
                            <MainLayout />
                          </ProtectedRoute>
                        }
                      >
                        <Route path="/" element={<SocialFeed />} />
                        <Route path="/profile" element={<MyProfile />} />
                        <Route path="/explore" element={<Explore />} />
                        <Route path="/chat" element={<Chat />} />
                        <Route path="/saved" element={<SavedPosts />} />
                        <Route path="/settings" element={<Settings />} />
                      </Route>

                      {/* 404 Fallback */}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Suspense>
                </BrowserRouter>
              </SplashScreen>
            </SettingsProvider>
          </AuthProvider>
        </ThemeModeProvider>
      </ErrorBoundary>
    </MotionConfig>
  );
}
