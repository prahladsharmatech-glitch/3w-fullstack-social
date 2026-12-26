import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import WifiIcon from '@mui/icons-material/Wifi';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { useAuth } from '../hooks/useAuth';
import {
  validateEmail,
  validateFullName,
  validatePassword,
  validateUsername,
} from '../utils/validators';

export default function Signup() {
  const navigate = useNavigate();
  const { signup, isAuthenticated } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const errors = {
      fullName: validateFullName(form.fullName),
      username: validateUsername(form.username),
      email: validateEmail(form.email),
      password: validatePassword(form.password, 6),
      confirmPassword:
        form.confirmPassword !== form.password
          ? 'Passwords do not match.'
          : !form.confirmPassword
            ? 'Please confirm your password.'
            : '',
    };

    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) return;

    setSubmitting(true);
    try {
      await signup({
        fullName: form.fullName,
        username: form.username,
        email: form.email,
        password: form.password,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setFormError(err?.message || 'Unable to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <Box className="surface-card auth-card">
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2.5 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '14px',
              bgcolor: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1.5,
            }}
          >
            <WifiIcon sx={{ fontSize: 28 }} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}>
            Create your account
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Join the 3W Social community today
          </Typography>
        </Box>

        {formError && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: '10px' }}>
            {formError}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            fullWidth
            margin="dense"
            label="Full Name"
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            error={Boolean(fieldErrors.fullName)}
            helperText={fieldErrors.fullName}
            disabled={submitting}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Username"
            placeholder="e.g. alex_dev"
            autoComplete="username"
            value={form.username}
            onChange={(e) => updateField('username', e.target.value)}
            error={Boolean(fieldErrors.username)}
            helperText={fieldErrors.username}
            disabled={submitting}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Typography color="text.secondary">@</Typography>
                </InputAdornment>
              ),
            }}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Email Address"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            error={Boolean(fieldErrors.email)}
            helperText={fieldErrors.email}
            disabled={submitting}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => updateField('password', e.target.value)}
            error={Boolean(fieldErrors.password)}
            helperText={fieldErrors.password}
            disabled={submitting}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    edge="end"
                    size="small"
                  >
                    {showPassword ? (
                      <VisibilityOffOutlinedIcon fontSize="small" />
                    ) : (
                      <VisibilityOutlinedIcon fontSize="small" />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          {/* Live Password Strength Indicator */}
          {form.password && (() => {
            const p = form.password;
            let score = 0;
            if (p.length >= 6) score += 1;
            if (p.length >= 10) score += 1;
            if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score += 1;
            if (/[0-9]/.test(p) || /[^A-Za-z0-9]/.test(p)) score += 1;
            const meta = [
              { label: 'Weak', color: '#DC2626', pct: 25 },
              { label: 'Fair', color: '#D97706', pct: 50 },
              { label: 'Good', color: '#0284C7', pct: 75 },
              { label: 'Strong', color: '#16A34A', pct: 100 },
            ][Math.max(0, Math.min(3, score - 1))];
            return (
              <Box sx={{ mt: 0.75, mb: 0.5 }}>
                <Box
                  sx={{
                    height: 4,
                    width: '100%',
                    borderRadius: 99,
                    bgcolor: 'var(--color-pill-bg)',
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      height: '100%',
                      width: `${meta.pct}%`,
                      bgcolor: meta.color,
                      transition: 'width 220ms ease, background-color 220ms ease',
                    }}
                  />
                </Box>
                <Typography
                  variant="caption"
                  sx={{ color: meta.color, fontWeight: 600, display: 'block', mt: 0.4 }}
                >
                  Password strength: {meta.label}
                </Typography>
              </Box>
            );
          })()}
          <TextField
            fullWidth
            margin="dense"
            label="Confirm Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            error={Boolean(fieldErrors.confirmPassword)}
            helperText={fieldErrors.confirmPassword}
            disabled={submitting}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={submitting}
            sx={{ mt: 2.25, py: 1.25, fontSize: '0.95rem' }}
          >
            {submitting ? <CircularProgress size={22} color="inherit" /> : 'Sign Up'}
          </Button>
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: 'center', mt: 2.5 }}
        >
          Already have an account?{' '}
          <Link
            to="/login"
            style={{ color: 'var(--color-primary)', fontWeight: 600 }}
          >
            Login
          </Link>
        </Typography>
      </Box>
    </div>
  );
}
