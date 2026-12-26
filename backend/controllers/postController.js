const mongoose = require('mongoose');
const Post = require('../models/Post');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

function isValidHttpUrl(url) {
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

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializePost(post, currentUserId = '', followingSet = new Set()) {
  const id = post._id ? post._id.toString() : String(post.id);
  const authorId = post.userId ? post.userId.toString() : '';
  const likes = Array.isArray(post.likes) ? post.likes : [];
  const comments = Array.isArray(post.comments) ? post.comments : [];

  const likedByMe = Boolean(
    currentUserId &&
      likes.some((like) => String(like.userId) === String(currentUserId))
  );

  return {
    id,
    _id: id,
    userId: authorId,
    username: post.username,
    fullName: post.fullName || post.username,
    userAvatar: post.userAvatar || '',
    author: {
      id: authorId,
      _id: authorId,
      username: post.username,
      fullName: post.fullName || post.username,
      name: post.fullName || post.username,
      avatar: post.userAvatar || '',
      profileImage: post.userAvatar || '',
      isFollowing: followingSet.has(authorId),
    },
    text: post.text || '',
    content: post.text || '',
    imageUrl: post.imageUrl || '',
    image: post.imageUrl || '',
    category: post.category || '',
    likes: likes.map((like) => ({
      userId: like.userId ? like.userId.toString() : '',
      username: like.username,
      fullName: like.fullName || like.username,
      userAvatar: like.userAvatar || '',
      avatar: like.userAvatar || '',
    })),
    likesCount: likes.length,
    likedByMe,
    comments: comments.map((comment) => ({
      id: comment._id ? comment._id.toString() : undefined,
      _id: comment._id ? comment._id.toString() : undefined,
      userId: comment.userId ? comment.userId.toString() : '',
      username: comment.username,
      fullName: comment.fullName || comment.username,
      userAvatar: comment.userAvatar || '',
      author: {
        id: comment.userId ? comment.userId.toString() : '',
        username: comment.username,
        fullName: comment.fullName || comment.username,
        avatar: comment.userAvatar || '',
      },
      text: comment.text,
      content: comment.text,
      createdAt: comment.createdAt,
    })),
    commentsCount: comments.length,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

async function getFollowingSet(currentUserId) {
  if (!currentUserId || !mongoose.isValidObjectId(currentUserId)) return new Set();
  const currentUser = await User.findById(currentUserId).select('following').lean();
  if (!currentUser || !Array.isArray(currentUser.following)) return new Set();
  return new Set(currentUser.following.map((id) => id.toString()));
}

/**
 * @desc    Get public social feed with pagination, sorting, search & tag filters
 * @route   GET /api/posts?page=1&limit=10&sort=recent|liked|commented&search=&tag=&authorId=
 * @access  Public (optional JWT for likedByMe & isFollowing)
 */
const getPosts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const sortParam = String(req.query.sort || 'recent').toLowerCase();
  const search = String(req.query.search || '').trim();
  const tag = String(req.query.tag || '').trim().replace(/^#/, '');
  const authorId = String(req.query.authorId || '').trim();

  const matchStage = {};

  if (authorId) {
    if (!mongoose.isValidObjectId(authorId)) {
      return res.status(400).json({ success: false, message: 'Invalid authorId.' });
    }
    matchStage.userId = new mongoose.Types.ObjectId(authorId);
  }

  if (search) {
    const safeSearch = new RegExp(escapeRegex(search), 'i');
    matchStage.$or = [
      { text: safeSearch },
      { username: safeSearch },
      { fullName: safeSearch },
    ];
  }

  if (tag) {
    const safeTag = new RegExp(`#${escapeRegex(tag)}\\b|${escapeRegex(tag)}`, 'i');
    if (matchStage.$or) {
      matchStage.$and = [{ $or: matchStage.$or }, { text: safeTag }];
      delete matchStage.$or;
    } else {
      matchStage.text = safeTag;
    }
  }

  const totalPosts = await Post.countDocuments(matchStage);
  const totalPages = Math.max(1, Math.ceil(totalPosts / limit));

  let posts;
  if (sortParam === 'liked' || sortParam === 'most_liked') {
    posts = await Post.aggregate([
      { $match: matchStage },
      { $addFields: { likesLength: { $size: { $ifNull: ['$likes', []] } } } },
      { $sort: { likesLength: -1, createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
    ]);
  } else if (sortParam === 'commented' || sortParam === 'most_commented') {
    posts = await Post.aggregate([
      { $match: matchStage },
      { $addFields: { commentsLength: { $size: { $ifNull: ['$comments', []] } } } },
      { $sort: { commentsLength: -1, createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
    ]);
  } else {
    posts = await Post.find(matchStage)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
  }

  const currentUserId = req.user?.id || '';
  const followingSet = await getFollowingSet(currentUserId);
  const serialized = posts.map((post) => serializePost(post, currentUserId, followingSet));

  return res.status(200).json({
    success: true,
    posts: serialized,
    currentPage: page,
    page,
    totalPages,
    totalPosts,
    total: totalPosts,
    hasMore: page < totalPages,
  });
});

/**
 * @desc    Get single post by ID
 * @route   GET /api/posts/:id
 * @access  Public (optional JWT)
 */
const getPostById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid post ID.' });
  }

  const post = await Post.findById(id).lean();
  if (!post) {
    return res.status(404).json({ success: false, message: 'Post not found.' });
  }

  const currentUserId = req.user?.id || '';
  const followingSet = await getFollowingSet(currentUserId);

  return res.status(200).json({
    success: true,
    post: serializePost(post, currentUserId, followingSet),
  });
});

/**
 * @desc    Create a new post (text, imageUrl, or both)
 * @route   POST /api/posts
 * @access  Private
 */
const createPost = asyncHandler(async (req, res) => {
  const rawText = req.body?.text ?? req.body?.content ?? '';
  const rawImageUrl = req.body?.imageUrl ?? req.body?.image ?? '';
  const rawCategory = req.body?.category ?? '';

  const text = String(rawText).trim();
  const imageUrl = String(rawImageUrl).trim();
  const category = String(rawCategory).trim();

  if (!text && !imageUrl) {
    return res.status(400).json({
      success: false,
      message: 'A post must contain either text or an image URL.',
    });
  }

  if (text.length > 2000) {
    return res.status(400).json({
      success: false,
      message: 'Post text cannot exceed 2000 characters.',
    });
  }

  if (!isValidHttpUrl(imageUrl)) {
    return res.status(400).json({
      success: false,
      message: 'imageUrl must be a valid http(s) URL (base64 data URIs are not stored).',
    });
  }

  // Always derive author identity from authenticated req.user
  const author = await User.findById(req.user.id).select('_id username fullName profileImage');
  if (!author) {
    return res.status(401).json({ success: false, message: 'Authenticated user not found.' });
  }

  const post = await Post.create({
    userId: author._id,
    username: author.username,
    fullName: author.fullName || author.username,
    userAvatar: author.profileImage || '',
    text,
    imageUrl,
    category,
    likes: [],
    comments: [],
  });

  return res.status(201).json({
    success: true,
    post: serializePost(post.toObject(), author._id.toString()),
  });
});

/**
 * @desc    Delete own post
 * @route   DELETE /api/posts/:id
 * @access  Private (owner only)
 */
const deletePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid post ID.' });
  }

  const post = await Post.findById(id);
  if (!post) {
    return res.status(404).json({ success: false, message: 'Post not found.' });
  }

  if (post.userId.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You are not authorized to delete this post.',
    });
  }

  await post.deleteOne();

  return res.status(200).json({
    success: true,
    message: 'Post deleted successfully.',
  });
});

/**
 * @desc    Atomically toggle like / unlike on a post (prevents duplicate likes)
 * @route   POST /api/posts/:id/like
 * @access  Private
 */
const toggleLikePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid post ID.' });
  }

  const userIdObj = new mongoose.Types.ObjectId(req.user.id);

  // Attempt atomic unlike if user has already liked this post
  let updatedPost = await Post.findOneAndUpdate(
    { _id: id, 'likes.userId': userIdObj },
    { $pull: { likes: { userId: userIdObj } } },
    { new: true }
  ).lean();

  let liked = false;

  if (!updatedPost) {
    // User had not liked yet — atomically add like only if still not present
    const likeEntry = {
      userId: userIdObj,
      username: req.user.username,
      fullName: req.user.fullName || req.user.username,
      userAvatar: req.user.profileImage || '',
    };

    updatedPost = await Post.findOneAndUpdate(
      { _id: id, 'likes.userId': { $ne: userIdObj } },
      { $push: { likes: likeEntry } },
      { new: true }
    ).lean();

    if (!updatedPost) {
      // Either post does not exist, or a concurrent request just inserted the like
      const exists = await Post.findById(id).lean();
      if (!exists) {
        return res.status(404).json({ success: false, message: 'Post not found.' });
      }
      updatedPost = exists;
      liked = exists.likes.some((l) => String(l.userId) === req.user.id);
    } else {
      liked = true;
    }
  }

  const serialized = serializePost(updatedPost, req.user.id);

  return res.status(200).json({
    success: true,
    liked,
    likesCount: serialized.likesCount,
    likes: serialized.likes,
    post: serialized,
  });
});

/**
 * @desc    Get list of users who liked a post
 * @route   GET /api/posts/:id/likes
 * @access  Public
 */
const getPostLikes = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid post ID.' });
  }

  const post = await Post.findById(id).select('likes').lean();
  if (!post) {
    return res.status(404).json({ success: false, message: 'Post not found.' });
  }

  const users = (post.likes || []).map((like) => ({
    id: like.userId ? like.userId.toString() : '',
    userId: like.userId ? like.userId.toString() : '',
    username: like.username,
    fullName: like.fullName || like.username,
    name: like.fullName || like.username,
    avatar: like.userAvatar || '',
    profileImage: like.userAvatar || '',
  }));

  return res.status(200).json({
    success: true,
    likesCount: users.length,
    users,
    likes: users,
  });
});

/**
 * @desc    Get comments on a post
 * @route   GET /api/posts/:id/comments
 * @access  Public
 */
const getPostComments = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid post ID.' });
  }

  const post = await Post.findById(id).select('comments').lean();
  if (!post) {
    return res.status(404).json({ success: false, message: 'Post not found.' });
  }

  const serialized = serializePost({ ...post, _id: post._id });

  return res.status(200).json({
    success: true,
    commentsCount: serialized.commentsCount,
    comments: serialized.comments,
  });
});

/**
 * @desc    Add a comment to a post
 * @route   POST /api/posts/:id/comment  (alias: POST /api/posts/:id/comments)
 * @access  Private
 */
const addComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid post ID.' });
  }

  const rawText = req.body?.text ?? req.body?.content ?? '';
  const text = String(rawText).trim();

  if (!text) {
    return res.status(400).json({
      success: false,
      message: 'Comment text cannot be empty.',
    });
  }
  if (text.length > 600) {
    return res.status(400).json({
      success: false,
      message: 'Comment cannot exceed 600 characters.',
    });
  }

  const commentEntry = {
    userId: new mongoose.Types.ObjectId(req.user.id),
    username: req.user.username,
    fullName: req.user.fullName || req.user.username,
    userAvatar: req.user.profileImage || '',
    text,
    createdAt: new Date(),
  };

  const updatedPost = await Post.findByIdAndUpdate(
    id,
    { $push: { comments: commentEntry } },
    { new: true }
  ).lean();

  if (!updatedPost) {
    return res.status(404).json({ success: false, message: 'Post not found.' });
  }

  const serialized = serializePost(updatedPost, req.user.id);
  const createdComment = serialized.comments[serialized.comments.length - 1];

  return res.status(201).json({
    success: true,
    comment: createdComment,
    commentsCount: serialized.commentsCount,
    post: serialized,
  });
});

/**
 * @desc    Get posts created by a specific user
 * @route   GET /api/posts/user/:userId
 * @access  Public (optional JWT)
 */
const getPostsByUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (!mongoose.isValidObjectId(userId)) {
    return res.status(400).json({ success: false, message: 'Invalid user ID.' });
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = { userId: new mongoose.Types.ObjectId(userId) };
  const totalPosts = await Post.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(totalPosts / limit));

  const posts = await Post.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const currentUserId = req.user?.id || '';
  const followingSet = await getFollowingSet(currentUserId);

  return res.status(200).json({
    success: true,
    posts: posts.map((p) => serializePost(p, currentUserId, followingSet)),
    currentPage: page,
    totalPages,
    totalPosts,
    hasMore: page < totalPages,
  });
});

/**
 * @desc    Get posts liked by the authenticated user
 * @route   GET /api/posts/liked
 * @access  Private
 */
const getLikedPosts = asyncHandler(async (req, res) => {
  const userIdObj = new mongoose.Types.ObjectId(req.user.id);
  const posts = await Post.find({ 'likes.userId': userIdObj })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  const followingSet = await getFollowingSet(req.user.id);

  return res.status(200).json({
    success: true,
    posts: posts.map((p) => serializePost(p, req.user.id, followingSet)),
  });
});

module.exports = {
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
};
