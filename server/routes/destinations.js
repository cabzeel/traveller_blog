import express from 'express';
import { Destination } from '../models/Destination.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const { continent, featured, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (continent) filter.continent = continent;
  if (featured === 'true') filter.featured = true;

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Destination.countDocuments(filter);
  const destinations = await Destination.find(filter)
    .sort('-postCount name')
    .skip(skip)
    .limit(Number(limit));

  res.json({ destinations, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
});

router.get('/:slug', async (req, res) => {
  const dest = await Destination.findOne({ slug: req.params.slug });
  if (!dest) return res.status(404).json({ error: 'Destination not found' });
  res.json({ destination: dest });
});

router.post('/', protect, adminOnly, async (req, res) => {
  const dest = await Destination.create(req.body);
  res.status(201).json({ destination: dest });
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  const dest = await Destination.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!dest) return res.status(404).json({ error: 'Destination not found' });
  res.json({ destination: dest });
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  await Destination.findByIdAndDelete(req.params.id);
  res.json({ message: 'Destination deleted' });
});

export default router;
