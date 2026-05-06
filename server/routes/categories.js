import express from 'express';
import { Category } from '../models/Destination.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const categories = await Category.find().sort('name');
  res.json({ categories });
});

router.get('/:slug', async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) return res.status(404).json({ error: 'Category not found' });
  res.json({ category });
});

router.post('/', protect, adminOnly, async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ category });
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) return res.status(404).json({ error: 'Category not found' });
  res.json({ category });
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: 'Category deleted' });
});

export default router;
