const express = require('express');
const {
  getMyProfile,
  getUserById,
  updateProfile,
  updateSettings,
  getSuggestedUsers,
  searchUsers,
  toggleFollowUser,
} = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Static routes must precede /:id
router.get('/me', protect, getMyProfile);
router.put('/me', protect, updateProfile);
router.put('/me/settings', protect, updateSettings);
router.put('/profile', protect, updateProfile);
router.get('/suggestions', protect, getSuggestedUsers);
router.get('/suggested', protect, getSuggestedUsers);
router.get('/search', optionalAuth, searchUsers);

router.get('/:id', optionalAuth, getUserById);
router.post('/:id/follow', protect, toggleFollowUser);

module.exports = router;
