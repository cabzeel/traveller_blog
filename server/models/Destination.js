import mongoose from 'mongoose';
import slugify from 'slugify';

const destinationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Destination name is required'],
    trim: true,
    unique: true
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  country: {
    type: String,
    required: true,
    trim: true
  },
  continent: {
    type: String,
    enum: ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania', 'Antarctica'],
    required: true
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  coverImage: {
    url: { type: String, default: '' },
    publicId: { type: String }
  },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number }
  },
  currency: { type: String, default: '' },
  language: { type: String, default: '' },
  timezone: { type: String, default: '' },
  bestTimeToVisit: { type: String, default: '' },
  featured: { type: Boolean, default: false },
  postCount: { type: Number, default: 0 }
}, { timestamps: true });

destinationSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

export const Destination = mongoose.model('Destination', destinationSchema);

// ─── Category Model ──────────────────────────────────────────────────────────

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    unique: true
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    maxlength: 300
  },
  icon: {
    type: String,
    default: '✈️'
  },
  color: {
    type: String,
    default: '#D97706'
  },
  postCount: { type: Number, default: 0 }
}, { timestamps: true });

categorySchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

export const Category = mongoose.model('Category', categorySchema);
