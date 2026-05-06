import express from 'express';
import Post from '../models/Post.js';
import { Destination } from '../models/Destination.js';
import { Category } from '../models/Destination.js';
import User from '../models/User.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/dashboard', protect, adminOnly, async (req, res) => {
  const [
    totalPosts, publishedPosts, draftPosts,
    totalDestinations, totalCategories, totalUsers,
    topPosts, recentPosts, postsByType
  ] = await Promise.all([
    Post.countDocuments(),
    Post.countDocuments({ status: 'published' }),
    Post.countDocuments({ status: 'draft' }),
    Destination.countDocuments(),
    Category.countDocuments(),
    User.countDocuments(),
    Post.find({ status: 'published' }).sort('-views').limit(5).select('title slug views likes publishedAt'),
    Post.find().sort('-createdAt').limit(5).select('title slug status createdAt postType'),
    Post.aggregate([
      { $group: { _id: '$postType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])
  ]);

  const totalViews = (await Post.aggregate([
    { $group: { _id: null, total: { $sum: '$views' } } }
  ]))[0]?.total || 0;

  res.json({
    overview: { totalPosts, publishedPosts, draftPosts, totalDestinations, totalCategories, totalUsers, totalViews },
    topPosts,
    recentPosts,
    postsByType
  });
});

export default router;
