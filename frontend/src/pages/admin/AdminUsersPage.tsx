import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api, buildQuery } from '../../lib/api';
import type { User } from '../../types';
import SortableHeader, { FilterBar, DataTable, useSort } from '../../components/DataTable';

const ROLE_OPTIONS = [
  { value: '', label: 'All Roles' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'USER', label: 'User' },
  { value: 'STORE_OWNER', label: 'Store Owner' },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const { sortBy, sortOrder, handleSort } = useSort('name');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const query = buildQuery({ ...filters, sortBy, sortOrder });
      const data = await api.get<{ users: User[] }>(`/admin/users${query}`);
      setUsers(data.users);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, sortOrder]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const roleLabels: Record<string, string> = {
    ADMIN: 'Administrator',
    USER: 'Normal User',
    STORE_OWNER: 'Store Owner',
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Users</h1>
        <Link to="/admin/add-user" className="btn btn-primary">
          Add User
        </Link>
      </div>

      <FilterBar
        filters={[
          { key: 'name', label: 'Name', placeholder: 'Filter by name' },
          { key: 'email', label: 'Email', placeholder: 'Filter by email' },
          { key: 'address', label: 'Address', placeholder: 'Filter by address' },
        ]}
        values={filters}
        onChange={(key, value) => setFilters((prev) => ({ ...prev, [key]: value }))}
        onClear={() => setFilters({ name: '', email: '', address: '', role: '' })}
      />

      <div className="filter-field role-filter">
        <label htmlFor="role">Role</label>
        <select
          id="role"
          value={filters.role}
          onChange={(e) => setFilters((prev) => ({ ...prev, role: e.target.value }))}
        >
          {ROLE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="loading-inline">Loading users...</div>
      ) : (
        <DataTable>
          <thead>
            <tr>
              <SortableHeader label="Name" field="name" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
              <SortableHeader label="Email" field="email" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
              <SortableHeader label="Address" field="address" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
              <SortableHeader label="Role" field="role" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
              <th>Rating</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td className="address-cell">{user.address}</td>
                <td>{roleLabels[user.role]}</td>
                <td>{user.role === 'STORE_OWNER' ? (user.rating ?? 'N/A') : '—'}</td>
                <td>
                  <Link to={`/admin/users/${user.id}`} className="btn btn-ghost btn-sm">
                    View
                  </Link>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={6} className="empty-row">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </DataTable>
      )}
    </div>
  );
}
