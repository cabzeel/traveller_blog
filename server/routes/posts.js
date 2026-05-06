import express from 'express';
import Post from '../models/Post.js';
import { protect, editorOrAdmin, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// GET /api/posts - Public, paginated
router.get('/', async (req, res) => {
  const {
    page = 1, limit = 9, category, destination,
    postType, status = 'published', featured,
    search, sort = '-publishedAt', tag
  } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (destination) filter.destination = destination;
  if (postType) filter.postType = postType;
  if (featured === 'true') filter.featured = true;
  if (tag) filter.tags = tag;
  if (search) filter.$text = { $search: search };

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Post.countDocuments(filter);
  const posts = await Post.find(filter)
    .populate('author', 'name avatar')
    .populate('category', 'name slug icon color')
    .populate('destination', 'name slug country')
    .sort(sort)
    .skip(skip)
    .limit(Number(limit))
    .select('-content');

  res.json({
    posts,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit))
    }
  });
});

// GET /api/posts/featured
router.get('/featured', async (req, res) => {
  const posts = await Post.find({ status: 'published', featured: true })
    .populate('author', 'name avatar')
    .populate('category', 'name slug icon color')
    .populate('destination', 'name slug country')
    .sort('-publishedAt')
    .limit(6)
    .select('-content');
  res.json({ posts });
});

// GET /api/posts/:slug - Public
router.get('/:slug', async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug, status: 'published' })
    .populate('author', 'name avatar bio socialLinks')
    .populate('category', 'name slug icon color')
    .populate('destination', 'name slug country continent');

  if (!post) return res.status(404).json({ error: 'Post not found' });

  // Increment views
  await Post.findByIdAndUpdate(post._id, { $inc: { views: 1 } });

  // Related posts
  const related = await Post.find({
    _id: { $ne: post._id },
    status: 'published',
    $or: [{ category: post.category }, { destination: post.destination }]
  })
    .populate('author', 'name avatar')
    .populate('category', 'name slug icon color')
    .limit(3)
    .select('-content');

  res.json({ post, related });
});

// POST /api/posts - Create
router.post('/', protect, editorOrAdmin, async (req, res) => {
  const post = await Post.create({ ...req.body, author: req.user._id });
  res.status(201).json({ post });
});

// PUT /api/posts/:id - Update
router.put('/:id', protect, editorOrAdmin, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  // Only admin can edit others' posts
  if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized to edit this post' });
  }

  const updated = await Post.findByIdAndUpdate(req.params.id, req.body, {
    new: true, runValidators: true
  });
  res.json({ post: updated });
});

// DELETE /api/posts/:id
router.delete('/:id', protect, editorOrAdmin, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized' });
  }

  await post.deleteOne();
  res.json({ message: 'Post deleted successfully' });
});

// PATCH /api/posts/:id/publish
router.patch('/:id/publish', protect, editorOrAdmin, async (req, res) => {
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { status: 'published', publishedAt: new Date() },
    { new: true }
  );
  res.json({ post });
});

// GET /api/posts/admin/all (admin sees all statuses)
router.get('/admin/all', protect, editorOrAdmin, async (req, res) => {
  const { page = 1, limit = 20, status, search } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (search) filter.$text = { $search: search };

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Post.countDocuments(filter);
  const posts = await Post.find(filter)
    .populate('author', 'name')
    .populate('category', 'name')
    .populate('destination', 'name')
    .sort('-createdAt')
    .skip(skip)
    .limit(Number(limit))
    .select('title slug status featured views createdAt publishedAt postType readTime');

  res.json({ posts, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
});

export default router;
