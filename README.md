# 🌍 traveller-paradise — Travel Blog (MERN Stack)

A full-stack travel blog built with MongoDB, Express, React, and Node.js. Designed with a warm terracotta + golden sand palette, editorial typography, and modern SEO best practices.

---

## 🗂 Project Structure

```
traveller-paradise/
├── server/          # Express + MongoDB API
│   ├── models/      # Mongoose models (User, Post, Destination, Category)
│   ├── routes/      # REST API routes
│   ├── middleware/  # Auth middleware (JWT)
│   └── config/      # DB + Cloudinary config
└── client/          # React frontend
    └── src/
        ├── components/   # Navbar, Footer, PostCard, AdminSidebar
        ├── pages/
        │   ├── public/   # Home, Stories, PostDetail, Destinations, About, CategoryPage
        │   └── admin/    # Dashboard, Posts, Editor, Destinations, Categories, Users
        ├── context/      # Zustand auth store
        ├── utils/        # API client, helpers
        └── styles/       # Global CSS design system
```

---

## 🚀 Setup

### 1. Install all dependencies at once

```bash
# From the root traveller-paradise/ directory
npm run install:all
```

Or manually:

```bash
npm install            # root (concurrently)
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment variables

```bash
# Server — copy and fill in your values
cp server/.env.example server/.env

# Client — only needed for production deploys
cp client/.env.example client/.env
```

**`server/.env` values to fill:**
```
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/traveller-paradise
JWT_SECRET=change_this_to_a_long_random_string
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:3000
```

### 3. Seed an admin user

```bash
cd server
node --input-type=module << 'EOF'
import { connectDB } from './config/db.js';
import User from './models/User.js';
await connectDB();
const u = await User.create({
  name: 'Admin',
  email: 'admin@traveller-paradise.blog',
  password: 'yourpassword123',
  role: 'admin'
});
console.log('✅ Admin created:', u.email);
process.exit(0);
EOF
```

### 4. Run development servers

```bash
# From the root — starts both API (5000) and Vite (3000) in parallel
npm run dev
```

Or separately:
```bash
# Terminal 1 — Express API on :5000
cd server && npm run dev

# Terminal 2 — Vite dev server on :3000 (with API proxy)
cd client && npm run dev
```

### 5. Production build

```bash
npm run build       # outputs to client/dist/
npm run preview     # preview the production build locally
```

---

## 📌 Key Routes

### Public
| Path | Description |
|------|-------------|
| `/` | Homepage with hero, featured posts, destinations |
| `/stories` | All stories with search & filter |
| `/stories/:slug` | Single post with full SEO |
| `/destinations` | All destinations, filterable by continent |
| `/destinations/:slug` | Destination detail + stories |
| `/category/:type` | Posts filtered by type |
| `/about` | About page |

### Admin (requires login)
| Path | Description |
|------|-------------|
| `/admin/login` | Admin login |
| `/admin` | Dashboard with stats |
| `/admin/posts` | Post management table |
| `/admin/posts/new` | Rich text post editor |
| `/admin/posts/:id/edit` | Edit existing post |
| `/admin/destinations` | Destination CRUD |
| `/admin/categories` | Category CRUD |
| `/admin/users` | Team management |

### API Endpoints
```
POST   /api/auth/login
GET    /api/auth/me
PUT    /api/auth/profile

GET    /api/posts           (public, paginated)
GET    /api/posts/featured
GET    /api/posts/:slug
POST   /api/posts           (auth)
PUT    /api/posts/:id       (auth)
DELETE /api/posts/:id       (auth)
PATCH  /api/posts/:id/publish

GET    /api/destinations
POST   /api/destinations    (admin)
PUT    /api/destinations/:id
DELETE /api/destinations/:id

GET    /api/categories
POST   /api/categories      (admin)
...

POST   /api/upload/image    (auth)
GET    /api/stats/dashboard (admin)
```

---

## ✨ Features

- **Rich Text Editor** — TipTap with bold, italic, headings, blockquotes, lists, images
- **SEO** — react-helmet-async, Open Graph, Twitter Cards, JSON-LD schema, canonical URLs, meta descriptions
- **Image Uploads** — Cloudinary integration with auto-optimization
- **Auth** — JWT-based, admin + editor roles
- **Post Types** — Travel Story, Weather Guide, Places to Chill, Where to Stay, Things to Do, Food & Drink, Travel Tips
- **Weather Info** — Season, avg temp, climate per post
- **Design** — Warm terracotta palette, Playfair Display + DM Sans, grain texture, parallax hero, NO slide-in animations
- **Admin Dashboard** — Stats, top posts by views, posts by type, recent activity

---

## 🎨 Design System

```css
--terracotta: #C1502E      /* Primary CTA, badges */
--sand: #F5E6C8            /* Backgrounds, cards */
--cream: #FBF6ED           /* Page bg */
--ochre: #D97706           /* Accents */
--charcoal: #1C1410        /* Text, dark sections */
--warm-gray: #6B5744       /* Body text */
```

Fonts: **Playfair Display** (headings) + **DM Sans** (body)

---

## 📦 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite 5, React Router 6, Zustand, TipTap, Framer Motion |
| Styling | Pure CSS with CSS variables (no Tailwind / CSS-in-JS) |
| Backend | Node.js, Express 4 |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Media | Cloudinary |
| SEO | react-helmet-async |
| Deploy | Vercel (client `dist/`) + Railway/Render (server) |
