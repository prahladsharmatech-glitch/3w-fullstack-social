const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,24}$/;

/**
 * Validate HTTP(S) or root-relative image URLs.
 */
function isValidImageUrl(url) {
  if (!url) return true;
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('data:')) return false; // Disallow storing base64 blobs in MongoDB
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * @desc    Register a new user
 * @route   POST /api/auth/signup  (alias: POST /api/auth/register)
 * @access  Public
 */
const signup = asyncHandler(async (req, res) => {
  const { username, name, fullName, email, password, profileImage, bio } = req.body || {};

  const cleanUsername = String(username || '')
    .trim()
    .replace(/^@+/, '')
    .toLowerCase();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanFullName = String(fullName || name || cleanUsername).trim();
  const cleanProfileImage = String(profileImage || '').trim();
  const cleanBio = String(bio || '').trim();

  if (!cleanUsername) {
    return res.status(400).json({ success: false, message: 'Username is required.' });
  }
  if (!USERNAME_REGEX.test(cleanUsername)) {
    return res.status(400).json({
      success: false,
      message: 'Username must be 3–24 characters using letters, numbers, or underscores.',
    });
  }
  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({ success: false, message: 'A valid email address is required.' });
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.',
    });
  }
  if (!isValidImageUrl(cleanProfileImage)) {
    return res.status(400).json({
      success: false,
      message: 'Profile image must be a valid http(s) URL.',
    });
  }

  const existingEmail = await User.findOne({ email: cleanEmail });
  if (existingEmail) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email already exists.',
    });
  }

  const existingUsername = await User.findOne({ username: cleanUsername });
  if (existingUsername) {
    return res.status(409).json({
      success: false,
      message: 'This username is already taken.',
    });
  }

  const user = await User.create({
    fullName: cleanFullName,
    username: cleanUsername,
    email: cleanEmail,
    password,
    profileImage: cleanProfileImage,
    bio: cleanBio,
  });

  const token = generateToken(user);

  return res.status(201).json({
    success: true,
    token,
    user: user.toSafeObject(),
  });
});

/**
 * @desc    Authenticate user and return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required.',
    });
  }

  const user = await User.findOne({ email: cleanEmail }).select('+password');
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    });
  }

  const token = generateToken(user);

  return res.status(200).json({
    success: true,
    token,
    user: user.toSafeObject(),
  });
});

/**
 * @desc    Get currently authenticated user
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found.',
    });
  }

  return res.status(200).json({
    success: true,
    user: user.toSafeObject(),
  });
});

/**
 * @desc    Logout current user (stateless JWT acknowledgement)
 * @route   POST /api/auth/logout
 * @access  Public
 */
const logout = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

module.exports = {
  signup,
  login,
  getMe,
  logout,
};
