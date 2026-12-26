import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Collapse,
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import LinkIcon from '@mui/icons-material/Link';
import CloseIcon from '@mui/icons-material/Close';
import UserAvatar from '../users/UserAvatar';
import { useAuth } from '../../hooks/useAuth';
import { createPostRequest } from '../../services/postService';
import { isValidHttpUrl, validateImageFile } from '../../utils/validators';

export default function CreatePost({ onPostCreated, embedded = false }) {
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const firstName = (user?.fullName || user?.name || user?.username || '')
    .trim()
    .split(/\s+/)[0];

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      event.target.value = '';
      return;
    }

    setError('');
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(file);
    setImageUrl('');
    setShowUrlInput(false);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(null);
    setImageUrl('');
    setPreviewUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleApplyUrl = (val) => {
    setImageUrl(val);
    setError('');
    if (val.trim() && isValidHttpUrl(val.trim())) {
      setImageFile(null);
      setPreviewUrl(val.trim());
    } else if (!val.trim()) {
      setPreviewUrl('');
    }
  };

  const canSubmit =
    !submitting && (Boolean(text.trim()) || Boolean(imageFile) || Boolean(imageUrl.trim()));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const hasText = Boolean(text.trim());
    const hasImageFile = Boolean(imageFile);
    const hasImageUrl = Boolean(imageUrl.trim());

    if (!hasText && !hasImageFile && !hasImageUrl) {
      setError('Please write something or attach an image before posting.');
      return;
    }

    if (hasImageUrl && !isValidHttpUrl(imageUrl.trim())) {
      setError('Please enter a valid http(s) image URL.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createPostRequest({
        text,
        imageFile: hasImageFile ? imageFile : null,
        imageUrl: hasImageUrl ? imageUrl.trim() : '',
      });

      setText('');
      handleRemoveImage();
      setShowUrlInput(false);

      if (onPostCreated) {
        onPostCreated(created);
      }
    } catch (err) {
      setError(err?.message || 'Failed to publish post. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      className={embedded ? undefined : 'surface-card'}
      sx={
        embedded
          ? { display: 'flex', flexDirection: 'column', gap: 1.75 }
          : { p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.75 }
      }
    >
      {!embedded && (
        <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: '1.05rem' }}>
          Create Post
        </Typography>
      )}

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ borderRadius: '10px' }}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
        <UserAvatar
          src={user?.avatar || user?.profilePicture}
          name={user?.fullName || user?.name || user?.username || 'User'}
          size={40}
        />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            firstName ? `What's on your mind, ${firstName}?` : "What's on your mind?"
          }
          rows={3}
          maxLength={2000}
          aria-label="Post content"
          style={{
            flex: 1,
            width: '100%',
            resize: 'vertical',
            minHeight: 82,
            borderRadius: 'var(--radius-input)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-card-subtle)',
            color: 'var(--color-text-primary)',
            padding: '12px 14px',
            fontSize: '0.95rem',
            lineHeight: 1.5,
            outline: 'none',
          }}
        />
      </Box>

      {/* Optional image URL input */}
      <Collapse in={showUrlInput}>
        <TextField
          fullWidth
          size="small"
          label="Image URL"
          placeholder="https://example.com/photo.jpg"
          value={imageUrl}
          onChange={(e) => handleApplyUrl(e.target.value)}
          sx={{ mt: 0.5 }}
        />
      </Collapse>

      {/* Image Preview */}
      {previewUrl && (
        <Box
          sx={{
            position: 'relative',
            borderRadius: 'var(--radius-media)',
            overflow: 'hidden',
            border: '1px solid var(--color-border)',
            maxHeight: 320,
            bgcolor: 'var(--color-card-subtle)',
          }}
        >
          <img
            src={previewUrl}
            alt="Post attachment preview"
            style={{
              width: '100%',
              maxHeight: 320,
              objectFit: 'cover',
              display: 'block',
            }}
          />
          <IconButton
            aria-label="Remove image"
            onClick={handleRemoveImage}
            size="small"
            sx={{
              position: 'absolute',
              top: 10,
              right: 10,
              bgcolor: 'rgba(15, 23, 42, 0.72)',
              color: '#FFFFFF',
              '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.9)' },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      {/* Action Bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          pt: 0.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            hidden
            onChange={handleFileChange}
          />
          <Tooltip title="Upload image">
            <IconButton
              aria-label="Upload image"
              onClick={() => fileInputRef.current?.click()}
              sx={{ color: 'var(--color-text-secondary)' }}
            >
              <ImageOutlinedIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Attach image URL">
            <IconButton
              aria-label="Attach image URL"
              onClick={() => setShowUrlInput((prev) => !prev)}
              sx={{
                color: showUrlInput ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              }}
            >
              <LinkIcon />
            </IconButton>
          </Tooltip>
        </Box>

        <Button
          type="submit"
          variant="contained"
          disabled={!canSubmit}
          sx={{ px: 3, py: 0.85, minWidth: 92 }}
        >
          {submitting ? (
            <CircularProgress size={18} color="inherit" />
          ) : (
            'Post'
          )}
        </Button>
      </Box>
    </Box>
  );
}
