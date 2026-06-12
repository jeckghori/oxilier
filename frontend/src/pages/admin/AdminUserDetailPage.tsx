import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import type { User } from '../../types';

export default function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api
      .get<{ user: User }>(`/admin/users/${id}`)
      .then(({ user }) => setUser(user))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load user'))
      .finally(() => setLoading(false));
  }, [id]);

  const roleLabels: Record<string, string> = {
    ADMIN: 'Administrator',
    USER: 'Normal User',
    STORE_OWNER: 'Store Owner',
  };

  if (loading) return <div className="loading-inline">Loading user details...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!user) return <div className="alert alert-error">User not found</div>;

  return (
    <div className="page-container narrow">
      <Link to="/admin/users" className="back-link">
        ← Back to Users
      </Link>
      <h1>User Details</h1>

      <div className="detail-card">
        <div className="detail-row">
          <span className="detail-label">Name</span>
          <span className="detail-value">{user.name}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Email</span>
          <span className="detail-value">{user.email}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Address</span>
          <span className="detail-value">{user.address}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Role</span>
          <span className="detail-value">{roleLabels[user.role]}</span>
        </div>
        {user.role === 'STORE_OWNER' && (
          <div className="detail-row">
            <span className="detail-label">Rating</span>
            <span className="detail-value">{user.rating ?? 'No ratings yet'}</span>
          </div>
        )}
      </div>
    </div>
  );
}
