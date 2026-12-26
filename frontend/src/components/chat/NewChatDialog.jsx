import { useMemo, useState } from 'react';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import UserAvatar from '../users/UserAvatar';
import { normalizeHandle } from '../../utils/validators';

export default function NewChatDialog({ open, contacts, onClose, onSelectContact }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (person) =>
        person.fullName.toLowerCase().includes(q) ||
        person.username.toLowerCase().includes(q)
    );
  }, [contacts, query]);

  return (
    <Dialog
      open={Boolean(open)}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="new-chat-dialog-title"
    >
      <DialogTitle
        id="new-chat-dialog-title"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontWeight: 700,
          pb: 1,
        }}
      >
        New Message
        <IconButton aria-label="Close new message dialog" onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 2 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search demo users..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          sx={{ mb: 1.5 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
          }}
        />

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', mb: 1 }}
        >
          Frontend-only demo directory (does not send to live backend users).
        </Typography>

        {filtered.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ py: 3, textAlign: 'center' }}
          >
            No matching users found.
          </Typography>
        ) : (
          <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {filtered.map((person) => (
              <ListItemButton
                key={person.id}
                onClick={() => {
                  onSelectContact(person);
                  setQuery('');
                  onClose();
                }}
                sx={{ borderRadius: '10px', px: 1.25, py: 1, gap: 1.5 }}
              >
                <UserAvatar
                  src={person.avatar}
                  name={person.fullName}
                  size={40}
                  online={Boolean(person.online)}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
                    {person.fullName}
                  </Typography>
                  <Typography variant="caption" noWrap color="text.secondary">
                    {normalizeHandle(person.username)}
                  </Typography>
                </Box>
              </ListItemButton>
            ))}
          </List>
        )}
      </DialogContent>
    </Dialog>
  );
}
