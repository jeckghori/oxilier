import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api, buildQuery } from '../../lib/api';
import type { Store } from '../../types';
import SortableHeader, { FilterBar, DataTable, useSort } from '../../components/DataTable';

export default function AdminStoresPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const { sortBy, sortOrder, handleSort } = useSort('name');

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const query = buildQuery({ ...filters, sortBy, sortOrder });
      const data = await api.get<{ stores: Store[] }>(`/admin/stores${query}`);
      setStores(data.stores);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load stores');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, sortOrder]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Stores</h1>
        <Link to="/admin/add-store" className="btn btn-primary">
          Add Store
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
        onClear={() => setFilters({ name: '', email: '', address: '' })}
      />

      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="loading-inline">Loading stores...</div>
      ) : (
        <DataTable>
          <thead>
            <tr>
              <SortableHeader label="Name" field="name" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
              <SortableHeader label="Email" field="email" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
              <SortableHeader label="Address" field="address" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
              <th>Rating</th>
              <th>Owner</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((store) => (
              <tr key={store.id}>
                <td>{store.name}</td>
                <td>{store.email}</td>
                <td className="address-cell">{store.address}</td>
                <td>{store.rating ?? 'N/A'}</td>
                <td>{store.owner?.name ?? '—'}</td>
              </tr>
            ))}
            {stores.length === 0 && (
              <tr>
                <td colSpan={5} className="empty-row">
                  No stores found
                </td>
              </tr>
            )}
          </tbody>
        </DataTable>
      )}
    </div>
  );
}
