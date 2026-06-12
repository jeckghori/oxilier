import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabel = {
    ADMIN: 'Administrator',
    USER: 'User',
    STORE_OWNER: 'Store Owner',
  };

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="header-content">
          <Link to="/" className="logo">
            Store Ratings
          </Link>
          {user && (
            <div className="header-actions">
              <span className="user-badge">
                {user.name} · {roleLabel[user.role]}
              </span>
              <Link to="/change-password" className="btn btn-ghost btn-sm">
                Change Password
              </Link>
              <button onClick={handleLogout} className="btn btn-outline btn-sm">
                Logout
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
