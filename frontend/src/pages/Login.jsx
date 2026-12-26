import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Typography,
} from '@mui/material';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import AuthLayout from '../components/auth/AuthLayout';
import AuthInput from '../components/auth/AuthInput';
import PasswordInput from '../components/auth/PasswordInput';
import { useAuth } from '../hooks/useAuth';
import { validateEmail, validatePassword } from '../utils/validators';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/';

  if (isAuthenticated && !success) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setFormError('');

    const errors = {
      email: validateEmail(email),
      password: validatePassword(password, 1),
    };
    setFieldErrors(errors);
    if (errors.email || errors.password) return;

    setSubmitting(true);
    try {
      await login({ email, password, rememberMe });
      setSuccess(true);
      setTimeout(() => {
        navigate(redirectTo, { replace: true });
      }, 320);
    } catch (err) {
      setFormError(err?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}>
          Welcome Back!
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.6 }}>
          Your community is waiting for you.
        </Typography>
      </Box>

      {success && (
        <Alert
          icon={<CheckCircleOutlineIcon fontSize="inherit" />}
          severity="success"
          sx={{ mb: 2, borderRadius: '10px' }}
        >
          Signed in! Redirecting to your feed...
        </Alert>
      )}

      {formError && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: '10px' }}>
          {formError}
        </Alert>
      )}

      <Box
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <AuthInput
          id="login-email"
          label="Email Address"
          type="email"
          placeholder="Enter your email address"
          autoComplete="email"
          icon={<MailOutlineIcon fontSize="small" />}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
          }}
          error={Boolean(fieldErrors.email)}
          helperText={fieldErrors.email}
          disabled={submitting || success}
        />

        <PasswordInput
          id="login-password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
          }}
          error={Boolean(fieldErrors.password)}
          helperText={fieldErrors.password}
          disabled={submitting || success}
        />

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                sx={{ color: 'var(--color-border-strong)' }}
              />
            }
            label={
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                Remember me on this device
              </Typography>
            }
          />
        </Box>

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={submitting || success}
          className="auth-submit-btn"
          sx={{ py: 1.3, fontSize: '0.95rem', mt: 0.5 }}
        >
          {submitting ? (
            <CircularProgress size={22} color="inherit" />
          ) : (
            'Sign In →'
          )}
        </Button>
      </Box>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ textAlign: 'center', mt: 3, fontSize: '0.88rem' }}
      >
        New to 3W Social?{' '}
        <Link
          to="/signup"
          style={{ color: 'var(--color-primary)', fontWeight: 700 }}
        >
          Create an account
        </Link>
      </Typography>
    </AuthLayout>
  );
}
