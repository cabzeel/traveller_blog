import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// POST /api/auth/register (admin creates users)
router.post('/register', protect, adminOnly, async (req, res) => {
  const { name, email, password, role } = req.body;
  if (await User.findOne({ email })) {
    return res.status(400).json({ error: 'Email already in use' });
  }
  const user = await User.create({ name, email, password, role });
  res.status(201).json({ user, token: generateToken(user._id) });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  if (!user.isActive) {
    return res.status(403).json({ error: 'Account deactivated' });
  }
  const { password: _, ...userData } = user.toObject();
  res.json({ user: userData, token: generateToken(user._id) });
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  const { name, bio, avatar, socialLinks } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, bio, avatar, socialLinks },
    { new: true, runValidators: true }
  );
  res.json({ user });
});

// PUT /api/auth/change-password
router.put('/change-password', protect, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated successfully' });
});

// GET /api/auth/users (admin only)
router.get('/users', protect, adminOnly, async (req, res) => {
  const users = await User.find().sort('-createdAt');
  res.json({ users });
});

// PUT /api/auth/users/:id (admin only)
router.put('/users/:id', protect, adminOnly, async (req, res) => {
  const { name, role, isActive, bio } = req.body;
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { name, role, isActive, bio },
    { new: true, runValidators: true }
  );
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});

export default router;
