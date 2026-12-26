import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Typography,
} from '@mui/material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import AuthLayout from '../components/auth/AuthLayout';
import AuthInput from '../components/auth/AuthInput';
import PasswordInput from '../components/auth/PasswordInput';
import PasswordStrength from '../components/auth/PasswordStrength';
import { useAuth } from '../hooks/useAuth';
import {
  isValidHttpUrl,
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
    profileImage: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && !success) {
    return <Navigate to="/" replace />;
  }

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const showAvatarPreview = Boolean(
    form.profileImage.trim() && isValidHttpUrl(form.profileImage.trim())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setFormError('');

    const errors = {
      fullName: validateFullName(form.fullName),
      username: validateUsername(form.username),
      email: validateEmail(form.email),
      password: validatePassword(form.password, 6),
      confirmPassword: !form.confirmPassword
        ? 'Please confirm your password.'
        : form.confirmPassword !== form.password
          ? 'Passwords do not match.'
          : '',
      profileImage:
        form.profileImage.trim() && !isValidHttpUrl(form.profileImage.trim())
          ? 'Enter a valid http(s) image URL.'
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
        profileImage: form.profileImage.trim(),
      });
      setSuccess(true);
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 360);
    } catch (err) {
      setFormError(err?.message || 'Unable to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}>
          Join the Community!
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.6 }}>
          Create your account and start sharing your world.
        </Typography>
      </Box>

      {success && (
        <Alert
          icon={<CheckCircleOutlineIcon fontSize="inherit" />}
          severity="success"
          sx={{ mb: 2, borderRadius: '10px' }}
        >
          Account created! Taking you to your feed...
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
        sx={{ display: 'flex', flexDirection: 'column', gap: 1.65 }}
      >
        {/* Full Name & Username */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            gap: 1.5,
          }}
        >
          <AuthInput
            id="signup-fullname"
            label="Full Name"
            placeholder="Prahlad Sharma"
            autoComplete="name"
            icon={<PersonOutlineIcon fontSize="small" />}
            value={form.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            error={Boolean(fieldErrors.fullName)}
            helperText={fieldErrors.fullName}
            disabled={submitting || success}
          />
          <AuthInput
            id="signup-username"
            label="Username"
            placeholder="alex_dev"
            autoComplete="username"
            prefix="@"
            value={form.username}
            onChange={(e) => updateField('username', e.target.value)}
            error={Boolean(fieldErrors.username)}
            helperText={fieldErrors.username}
            disabled={submitting || success}
          />
        </Box>

        <AuthInput
          id="signup-email"
          label="Email Address"
          type="email"
          placeholder="Enter your email address"
          autoComplete="email"
          icon={<MailOutlineIcon fontSize="small" />}
          value={form.email}
          onChange={(e) => updateField('email', e.target.value)}
          error={Boolean(fieldErrors.email)}
          helperText={fieldErrors.email}
          disabled={submitting || success}
        />

        <Box>
          <PasswordInput
            id="signup-password"
            label="Password"
            placeholder="Minimum 6 characters"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => updateField('password', e.target.value)}
            error={Boolean(fieldErrors.password)}
            helperText={fieldErrors.password}
            disabled={submitting || success}
          />
          <PasswordStrength password={form.password} />
        </Box>

        <PasswordInput
          id="signup-confirm"
          label="Confirm Password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={(e) => updateField('confirmPassword', e.target.value)}
          error={Boolean(fieldErrors.confirmPassword)}
          helperText={fieldErrors.confirmPassword}
          disabled={submitting || success}
        />

        {/* Optional Profile Image URL with live preview */}
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1.25 }}>
          <AuthInput
            id="signup-avatar"
            label="Profile Image URL (optional)"
            placeholder="https://example.com/avatar.jpg"
            icon={<ImageOutlinedIcon fontSize="small" />}
            value={form.profileImage}
            onChange={(e) => updateField('profileImage', e.target.value)}
            error={Boolean(fieldErrors.profileImage)}
            helperText={fieldErrors.profileImage}
            disabled={submitting || success}
            sx={{ flex: 1 }}
          />
          <Avatar
            src={showAvatarPreview ? form.profileImage.trim() : undefined}
            alt="Avatar preview"
            sx={{
              width: 40,
              height: 40,
              mb: fieldErrors.profileImage ? 2.75 : 0.25,
              bgcolor: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              fontWeight: 700,
              fontSize: 14,
              flexShrink: 0,
            }}
          >
            {(form.fullName || 'U').slice(0, 1).toUpperCase()}
          </Avatar>
        </Box>

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={submitting || success}
          className="auth-submit-btn"
          sx={{ py: 1.3, fontSize: '0.95rem', mt: 0.75 }}
        >
          {submitting ? (
            <CircularProgress size={22} color="inherit" />
          ) : (
            'Create My Account →'
          )}
        </Button>
      </Box>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ textAlign: 'center', mt: 2.5, fontSize: '0.88rem' }}
      >
        Already have an account?{' '}
        <Link
          to="/login"
          style={{ color: 'var(--color-primary)', fontWeight: 700 }}
        >
          Sign In
        </Link>
      </Typography>
    </AuthLayout>
  );
}
