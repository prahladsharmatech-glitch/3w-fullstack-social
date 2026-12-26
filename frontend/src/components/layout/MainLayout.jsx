import { Outlet, useLocation } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Fab,
  IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import Header from './Header';
import Sidebar from './Sidebar';
import RightSidebar from './RightSidebar';
import BottomNavigation from './BottomNavigation';
import CreatePost from '../posts/CreatePost';
import { useSettings } from '../../context/SettingsContext';

export default function MainLayout({ onPostCreated }) {
  const { createPostModalOpen, setCreatePostModalOpen } = useSettings();
  const { pathname } = useLocation();
  const isChatRoute = pathname.startsWith('/chat');

  const handleCloseModal = () => setCreatePostModalOpen(false);

  const handleCreated = (newPost) => {
    setCreatePostModalOpen(false);
    if (onPostCreated) onPostCreated(newPost);
    window.dispatchEvent(new CustomEvent('post:created', { detail: newPost }));
  };

  return (
    <>
      <Header />

      <div className={`app-shell${isChatRoute ? ' app-shell--chat' : ''}`}>
        <Sidebar />
        <main className="center-content">
          <Outlet />
        </main>
        {!isChatRoute && <RightSidebar />}
      </div>

      <BottomNavigation />

      {/* Mobile Floating Create Post Button (hidden on /chat so composer stays unobstructed) */}
      {!isChatRoute && (
        <div className="mobile-fab">
          <Fab
            color="primary"
            aria-label="Create new post"
            onClick={() => setCreatePostModalOpen(true)}
            sx={{
              boxShadow: 'var(--shadow-fab)',
              width: 54,
              height: 54,
            }}
          >
            <AddIcon />
          </Fab>
        </div>
      )}

      {/* Global Create Post Modal (used by header button & mobile FAB) */}
      <Dialog
        open={createPostModalOpen}
        onClose={handleCloseModal}
        fullWidth
        maxWidth="sm"
        aria-labelledby="create-post-modal-title"
      >
        <DialogTitle
          id="create-post-modal-title"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontWeight: 700,
            pb: 1,
          }}
        >
          Create Post
          <IconButton aria-label="Close modal" onClick={handleCloseModal} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 1, pb: 3 }}>
          <CreatePost embedded onPostCreated={handleCreated} />
        </DialogContent>
      </Dialog>
    </>
  );
}
