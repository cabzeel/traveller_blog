import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';

// Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Public pages
import Home from './pages/public/Home';
import Stories from './pages/public/Stories';
import PostDetail from './pages/public/PostDetail';
import Destinations from './pages/public/Destinations';
import DestinationDetail from './pages/public/DestinationDetail';
import CategoryPage from './pages/public/CategoryPage';
import About from './pages/public/About';

// Admin pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPosts from './pages/admin/AdminPosts';
import PostEditor from './pages/admin/PostEditor';
import AdminDestinations from './pages/admin/AdminDestinations';
import AdminCategories from './pages/admin/AdminCategories';
import AdminUsers from './pages/admin/AdminUsers';

// Auth
import useAuthStore from './context/authStore';

// Styles
import './styles/global.css';

// Public layout wrapper
function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
}

export default function App() {
  const { getMe } = useAuthStore();

  useEffect(() => {
    getMe();
  }, []);

  return (
    <HelmetProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#1C1410',
              color: 'rgba(255,255,255,0.9)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '10px',
              fontSize: '0.875rem',
              fontFamily: "'DM Sans', sans-serif",
            },
            success: {
              iconTheme: { primary: '#6B7C5C', secondary: 'white' }
            },
            error: {
              iconTheme: { primary: '#C1502E', secondary: 'white' }
            }
          }}
        />

        <Routes>
          {/* ── Public Routes ── */}
          <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
          <Route path="/stories" element={<PublicLayout><Stories /></PublicLayout>} />
          <Route path="/stories/:slug" element={<PublicLayout><PostDetail /></PublicLayout>} />
          <Route path="/destinations" element={<PublicLayout><Destinations /></PublicLayout>} />
          <Route path="/destinations/:slug" element={<PublicLayout><DestinationDetail /></PublicLayout>} />
          <Route path="/category/:type" element={<PublicLayout><CategoryPage /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />

          {/* ── Admin Routes ── */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="posts" element={<AdminPosts />} />
            <Route path="posts/new" element={<PostEditor />} />
            <Route path="posts/:id/edit" element={<PostEditor />} />
            <Route path="destinations" element={<AdminDestinations />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={
            <PublicLayout>
              <div style={{ paddingTop: 'var(--nav-height)', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, textAlign: 'center' }}>
                <span style={{ fontSize: '4rem' }}>🗺️</span>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem' }}>Page not found</h1>
                <p style={{ color: 'var(--warm-gray)' }}>Looks like this path leads nowhere. Let's get you back on track.</p>
                <a href="/" style={{ padding: '10px 24px', background: 'var(--terracotta)', color: 'white', borderRadius: 8, fontWeight: 600, fontSize: '0.9rem' }}>Go Home</a>
              </div>
            </PublicLayout>
          } />
        </Routes>
      </Router>
    </HelmetProvider>
  );
}
