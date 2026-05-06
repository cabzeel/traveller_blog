import express from 'express';
import { upload } from '../config/cloudinary.js';
import cloudinary from '../config/cloudinary.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/image', protect, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
  res.json({
    url: req.file.path,
    publicId: req.file.filename,
    width: req.file.width,
    height: req.file.height
  });
});

router.post('/images', protect, upload.array('images', 10), async (req, res) => {
  if (!req.files?.length) return res.status(400).json({ error: 'No images uploaded' });
  const images = req.files.map(f => ({
    url: f.path,
    publicId: f.filename
  }));
  res.json({ images });
});

router.delete('/image/:publicId', protect, async (req, res) => {
  await cloudinary.uploader.destroy(req.params.publicId);
  res.json({ message: 'Image deleted' });
});

export default router;
