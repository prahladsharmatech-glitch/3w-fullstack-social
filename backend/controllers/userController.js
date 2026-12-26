const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const asyncHandler = require('../utils/asyncHandler');

const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,24}$/;

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isValidImageUrl(url) {
  if (!url) return true;
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('data:')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * @desc    Get authenticated user's own profile
 * @route   GET /api/users/me
 * @access  Private
 */
const getMyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  return res.status(200).json({
    success: true,
    user: user.toSafeObject(),
  });
});

/**
 * @desc    Get public profile information and aggregated stats
 * @route   GET /api/users/:id
 * @access  Public (optional JWT)
 */
const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid user ID.' });
  }

  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  const posts = await Post.find({ userId: user._id }).sort({ createdAt: -1 }).lean();
  const totalLikes = posts.reduce((sum, p) => sum + (p.likes?.length || 0), 0);
  const totalComments = posts.reduce((sum, p) => sum + (p.comments?.length || 0), 0);

  const safeUser = user.toSafeObject();
  const isFollowing = Boolean(
    req.user?.id &&
      Array.isArray(user.followers) &&
      user.followers.some((fId) => fId.toString() === req.user.id)
  );

  // Never expose email on another user's public profile
  if (req.user?.id !== user._id.toString()) {
    delete safeUser.email;
  }

  return res.status(200).json({
    success: true,
    user: { ...safeUser, isFollowing },
    stats: {
      postsCount: posts.length,
      totalLikes,
      totalComments,
    },
    posts,
  });
});

/**
 * @desc    Update authenticated user's profile (email & password cannot be changed here)
 * @route   PUT /api/users/profile  (alias: PUT /api/users/me)
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  const { fullName, name, username, profileImage, avatar, bio } = req.body || {};

  if (fullName !== undefined || name !== undefined) {
    const cleanName = String(fullName ?? name).trim();
    if (cleanName.length > 80) {
      return res.status(400).json({
        success: false,
        message: 'Full name cannot exceed 80 characters.',
      });
    }
    user.fullName = cleanName;
  }

  if (username !== undefined) {
    const cleanUsername = String(username)
      .trim()
      .replace(/^@+/, '')
      .toLowerCase();
    if (!USERNAME_REGEX.test(cleanUsername)) {
      return res.status(400).json({
        success: false,
        message: 'Username must be 3–24 characters using letters, numbers, or underscores.',
      });
    }
    if (cleanUsername !== user.username) {
      const existing = await User.findOne({ username: cleanUsername, _id: { $ne: user._id } });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'This username is already taken.',
        });
      }
      user.username = cleanUsername;
    }
  }

  const nextImage = profileImage !== undefined ? profileImage : avatar;
  if (nextImage !== undefined) {
    const cleanImage = String(nextImage).trim();
    if (!isValidImageUrl(cleanImage)) {
      return res.status(400).json({
        success: false,
        message: 'Profile image must be a valid http(s) URL.',
      });
    }
    user.profileImage = cleanImage;
  }

  if (bio !== undefined) {
    const cleanBio = String(bio).trim();
    if (cleanBio.length > 240) {
      return res.status(400).json({
        success: false,
        message: 'Bio cannot exceed 240 characters.',
      });
    }
    user.bio = cleanBio;
  }

  await user.save();

  // Keep denormalized author fields on the user's posts in sync
  await Post.updateMany(
    { userId: user._id },
    {
      $set: {
        username: user.username,
        fullName: user.fullName || user.username,
        userAvatar: user.profileImage || '',
      },
    }
  );

  return res.status(200).json({
    success: true,
    user: user.toSafeObject(),
  });
});

/**
 * @desc    Update authenticated user's privacy settings
 * @route   PUT /api/users/me/settings
 * @access  Private
 */
const updateSettings = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  const { privacy } = req.body || {};
  if (privacy && typeof privacy === 'object') {
    const allowedVisibility = ['public', 'followers', 'private'];
    if (allowedVisibility.includes(privacy.profileVisibility)) {
      user.privacy.profileVisibility = privacy.profileVisibility;
    }
    if (typeof privacy.showActivityStatus === 'boolean') {
      user.privacy.showActivityStatus = privacy.showActivityStatus;
    }
    if (typeof privacy.allowTagging === 'boolean') {
      user.privacy.allowTagging = privacy.allowTagging;
    }
  }

  await user.save();

  return res.status(200).json({
    success: true,
    privacy: user.privacy,
    user: user.toSafeObject(),
  });
});

/**
 * @desc    Get suggested users (excluding authenticated user)
 * @route   GET /api/users/suggestions  (alias: GET /api/users/suggested)
 * @access  Private
 */
const getSuggestedUsers = asyncHandler(async (req, res) => {
  const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 5));

  const currentUser = await User.findById(req.user.id).select('following').lean();
  const followingIds = new Set(
    (currentUser?.following || []).map((id) => id.toString())
  );

  const users = await User.find({ _id: { $ne: req.user.id } })
    .select('username fullName profileImage bio followers following')
    .sort({ createdAt: -1 })
    .limit(limit);

  const list = users.map((u) => {
    const safe = u.toSafeObject();
    delete safe.email;
    return {
      ...safe,
      isFollowing: followingIds.has(u._id.toString()),
    };
  });

  return res.status(200).json({
    success: true,
    users: list,
  });
});

/**
 * @desc    Search users by username or full name
 * @route   GET /api/users/search?q=keyword
 * @access  Public (optional JWT)
 */
const searchUsers = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    return res.status(200).json({ success: true, users: [] });
  }

  const regex = new RegExp(escapeRegex(q), 'i');
  const users = await User.find({
    $or: [{ username: regex }, { fullName: regex }],
  })
    .select('username fullName profileImage bio')
    .limit(20);

  return res.status(200).json({
    success: true,
    users: users.map((u) => {
      const safe = u.toSafeObject();
      delete safe.email;
      return safe;
    }),
  });
});

/**
 * @desc    Toggle follow / unfollow (embedded in users collection — no third collection)
 * @route   POST /api/users/:id/follow
 * @access  Private
 */
const toggleFollowUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid user ID.' });
  }
  if (id === req.user.id) {
    return res.status(400).json({
      success: false,
      message: 'You cannot follow yourself.',
    });
  }

  const targetUser = await User.findById(id).select('_id followers');
  if (!targetUser) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  const currentUserIdObj = new mongoose.Types.ObjectId(req.user.id);
  const targetUserIdObj = new mongoose.Types.ObjectId(id);

  const alreadyFollowing = targetUser.followers.some(
    (fId) => fId.toString() === req.user.id
  );

  let updatedTarget;
  if (alreadyFollowing) {
    await User.findByIdAndUpdate(currentUserIdObj, {
      $pull: { following: targetUserIdObj },
    });
    updatedTarget = await User.findByIdAndUpdate(
      targetUserIdObj,
      { $pull: { followers: currentUserIdObj } },
      { new: true }
    ).select('followers');
  } else {
    await User.findByIdAndUpdate(currentUserIdObj, {
      $addToSet: { following: targetUserIdObj },
    });
    updatedTarget = await User.findByIdAndUpdate(
      targetUserIdObj,
      { $addToSet: { followers: currentUserIdObj } },
      { new: true }
    ).select('followers');
  }

  return res.status(200).json({
    success: true,
    following: !alreadyFollowing,
    followersCount: updatedTarget?.followers?.length || 0,
  });
});

module.exports = {
  getMyProfile,
  getUserById,
  updateProfile,
  updateSettings,
  getSuggestedUsers,
  searchUsers,
  toggleFollowUser,
};
