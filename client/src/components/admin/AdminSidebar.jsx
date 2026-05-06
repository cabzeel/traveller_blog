import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, MapPin, Tag, Users,
  LogOut, Settings, PlusCircle, ChevronRight, Globe
} from 'lucide-react';
import useAuthStore from '../../context/authStore';
import './AdminSidebar.css';

const NAV = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Posts', to: '/admin/posts', icon: FileText,
    sub: [
      { label: 'All Posts', to: '/admin/posts' },
      { label: 'New Post', to: '/admin/posts/new' },
    ]
  },
  { label: 'Destinations', to: '/admin/destinations', icon: MapPin },
  { label: 'Categories', to: '/admin/categories', icon: Tag },
  { label: 'Team', to: '/admin/users', icon: Users },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export default function AdminSidebar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <aside className="admin-sidebar">
      {/* Logo */}
      <div className="admin-sidebar__logo">
        <span className="admin-sidebar__logo-icon">✦</span>
        <div>
          <span className="admin-sidebar__logo-name">traveller-paradise</span>
          <span className="admin-sidebar__logo-sub">Admin Panel</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="admin-sidebar__nav">
        {NAV.map(({ label, to, icon: Icon, exact, sub }) => (
          <div key={to} className="admin-sidebar__nav-group">
            <NavLink
              to={to}
              end={exact}
              className={({ isActive }) =>
                `admin-sidebar__link ${isActive ? 'admin-sidebar__link--active' : ''}`
              }
            >
              <Icon size={17} />
              <span>{label}</span>
              {sub && <ChevronRight size={13} className="admin-sidebar__chevron" />}
            </NavLink>
            {sub && (
              <div className="admin-sidebar__sub">
                {sub.map((s) => (
                  <NavLink
                    key={s.to}
                    to={s.to}
                    end
                    className={({ isActive }) =>
                      `admin-sidebar__sub-link ${isActive ? 'admin-sidebar__sub-link--active' : ''}`
                    }
                  >
                    {s.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* View site */}
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="admin-sidebar__view-site"
      >
        <Globe size={15} />
        <span>View Site</span>
      </a>

      {/* User */}
      <div className="admin-sidebar__footer">
        <div className="admin-sidebar__user">
          <img
            src={user?.avatar || '/avatar-placeholder.jpg'}
            alt={user?.name}
            className="admin-sidebar__avatar"
          />
          <div className="admin-sidebar__user-info">
            <strong>{user?.name}</strong>
            <span>{user?.role}</span>
          </div>
        </div>
        <button className="admin-sidebar__logout" onClick={handleLogout}>
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
