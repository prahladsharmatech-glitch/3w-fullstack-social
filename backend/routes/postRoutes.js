const express = require('express');
const {
  getPosts,
  getPostById,
  createPost,
  deletePost,
  toggleLikePost,
  getPostLikes,
  getPostComments,
  addComment,
  getPostsByUser,
  getLikedPosts,
} = require('../controllers/postController');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Static routes must precede /:id
router.get('/liked', protect, getLikedPosts);
router.get('/user/:userId', optionalAuth, getPostsByUser);

router.route('/').get(optionalAuth, getPosts).post(protect, createPost);

router.route('/:id').get(optionalAuth, getPostById).delete(protect, deletePost);

router.post('/:id/like', protect, toggleLikePost);
router.get('/:id/likes', getPostLikes);

router.get('/:id/comments', getPostComments);
router.post('/:id/comment', protect, addComment);
router.post('/:id/comments', protect, addComment);

module.exports = router;
