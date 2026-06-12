import { useEffect, useState, useCallback } from 'react';
import { api, buildQuery } from '../../lib/api';
import type { Store } from '../../types';
import SortableHeader, { FilterBar, DataTable, useSort } from '../../components/DataTable';

export default function UserStoresPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [ratingInputs, setRatingInputs] = useState<Record<string, number>>({});
  const { sortBy, sortOrder, handleSort } = useSort('name');

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const query = buildQuery({ ...filters, sortBy, sortOrder });
      const data = await api.get<{ stores: Store[] }>(`/user/stores${query}`);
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

  const handleSubmitRating = async (storeId: string, existingRating: number | null | undefined) => {
    const value = ratingInputs[storeId];
    if (!value || value < 1 || value > 5) {
      setError('Please select a rating between 1 and 5');
      return;
    }

    setError('');
    setSuccess('');
    try {
      if (existingRating !== null && existingRating !== undefined) {
        await api.put(`/user/stores/${storeId}/ratings`, { value });
        setSuccess('Rating updated successfully');
      } else {
        await api.post(`/user/stores/${storeId}/ratings`, { value });
        setSuccess('Rating submitted successfully');
      }
      fetchStores();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit rating');
    }
  };

  return (
    <div className="page-container">
      <h1>Stores</h1>
      <p className="page-description">Browse stores and submit your ratings.</p>

      <FilterBar
        filters={[
          { key: 'name', label: 'Store Name', placeholder: 'Search by name' },
          { key: 'address', label: 'Address', placeholder: 'Search by address' },
        ]}
        values={filters}
        onChange={(key, value) => setFilters((prev) => ({ ...prev, [key]: value }))}
        onClear={() => setFilters({ name: '', address: '' })}
      />

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="loading-inline">Loading stores...</div>
      ) : (
        <DataTable>
          <thead>
            <tr>
              <SortableHeader label="Store Name" field="name" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
              <SortableHeader label="Address" field="address" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
              <th>Overall Rating</th>
              <th>Your Rating</th>
              <th>Submit / Modify</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((store) => (
              <tr key={store.id}>
                <td>{store.name}</td>
                <td className="address-cell">{store.address}</td>
                <td>{store.overallRating ?? 'N/A'}</td>
                <td>{store.userRating ?? 'Not rated'}</td>
                <td>
                  <div className="rating-actions">
                    <select
                      value={ratingInputs[store.id] ?? store.userRating ?? ''}
                      onChange={(e) =>
                        setRatingInputs((prev) => ({
                          ...prev,
                          [store.id]: Number(e.target.value),
                        }))
                      }
                    >
                      <option value="">Select</option>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleSubmitRating(store.id, store.userRating)}
                    >
                      {store.userRating ? 'Update' : 'Submit'}
                    </button>
                  </div>
                </td>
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
