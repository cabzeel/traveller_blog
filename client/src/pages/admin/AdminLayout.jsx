import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../../context/authStore';
import AdminSidebar from '../../components/admin/AdminSidebar';
import './AdminLayout.css';

export default function AdminLayout() {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated()) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
