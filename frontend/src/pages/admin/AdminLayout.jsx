import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FaChartPie, FaBoxes, FaTags, FaReceipt, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../../context/useAuth';

export default function AdminLayout() {
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <h5>Admin Panel</h5>
        <NavLink end to="/admin"><FaChartPie />Admin Dashboard</NavLink>
        <NavLink to="/admin/products"><FaBoxes />Manage Products</NavLink>
        <NavLink to="/admin/categories"><FaTags />Manage Categories</NavLink>
        <NavLink to="/admin/orders"><FaReceipt />Manage Orders</NavLink>
        <button className="admin-logout" onClick={handleLogout}><FaSignOutAlt />Logout</button>
      </aside>
      <div className="admin-content">
        {location.state?.notice && <div className="notice notice-success" role="status">{location.state.notice}</div>}
        <Outlet />
      </div>
    </div>
  );
}
