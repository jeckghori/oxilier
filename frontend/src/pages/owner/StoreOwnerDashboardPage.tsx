import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import type { Store, Rater } from '../../types';
import SortableHeader, { DataTable, useSort } from '../../components/DataTable';

export default function StoreOwnerDashboardPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [raters, setRaters] = useState<Rater[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { sortBy, sortOrder, handleSort } = useSort('name');

  useEffect(() => {
    api
      .get<{ stores: Store[]; averageRating: number | null; raters: Rater[] }>(
        '/store-owner/dashboard'
      )
      .then(({ stores, averageRating, raters }) => {
        setStores(stores);
        setAverageRating(averageRating);
        setRaters(raters);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const sortedRaters = [...raters].sort((a, b) => {
    const field = sortBy as keyof Rater;
    const aVal = a[field];
    const bVal = b[field];
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    }
    return 0;
  });

  if (loading) return <div className="loading-inline">Loading dashboard...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <div className="page-container">
      <h1>Store Owner Dashboard</h1>

      {stores.length === 0 ? (
        <div className="alert alert-info">No store is assigned to your account yet.</div>
      ) : (
        <>
          <div className="store-summary">
            <div className="store-info">
              <h2>Your Stores</h2>
              {stores.map((store) => (
                <div key={store.id} className="store-list-item">
                  <strong>{store.name}</strong>
                  <p>{store.address}</p>
                </div>
              ))}
            </div>
            <div className="stat-card highlight">
              <span className="stat-value">{averageRating ?? 'N/A'}</span>
              <span className="stat-label">Average Rating</span>
            </div>
          </div>

          <h3>Users Who Rated Your Stores</h3>
          <DataTable>
            <thead>
              <tr>
                <SortableHeader label="Name" field="name" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                <SortableHeader label="Email" field="email" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                <SortableHeader label="Address" field="address" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                <th>Store</th>
                <SortableHeader label="Rating" field="rating" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
              </tr>
            </thead>
            <tbody>
              {sortedRaters.map((rater, index) => (
                <tr key={`${rater.id}-${index}`}>
                  <td>{rater.name}</td>
                  <td>{rater.email}</td>
                  <td className="address-cell">{rater.address}</td>
                  <td>{rater.storeName}</td>
                  <td>{rater.rating}</td>
                </tr>
              ))}
              {sortedRaters.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty-row">
                    No ratings submitted yet
                  </td>
                </tr>
              )}
            </tbody>
          </DataTable>
        </>
      )}
    </div>
  );
}
