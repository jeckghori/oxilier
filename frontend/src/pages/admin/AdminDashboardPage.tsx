import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import type { DashboardStats } from '../../types';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<DashboardStats>('/admin/dashboard')
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-inline">Loading dashboard...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <div className="page-container">
      <h1>Admin Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">{stats?.totalUsers ?? 0}</span>
          <span className="stat-label">Total Users</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats?.totalStores ?? 0}</span>
          <span className="stat-label">Total Stores</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats?.totalRatings ?? 0}</span>
          <span className="stat-label">Total Ratings</span>
        </div>
      </div>

      <div className="action-grid">
        <Link to="/admin/users" className="action-card">
          <h3>Manage Users</h3>
          <p>View, filter, and add users</p>
        </Link>
        <Link to="/admin/stores" className="action-card">
          <h3>Manage Stores</h3>
          <p>View, filter, and add stores</p>
        </Link>
        <Link to="/admin/add-user" className="action-card">
          <h3>Add User</h3>
          <p>Create admin, user, or store owner accounts</p>
        </Link>
        <Link to="/admin/add-store" className="action-card">
          <h3>Add Store</h3>
          <p>Register a new store on the platform</p>
        </Link>
      </div>
    </div>
  );
}
