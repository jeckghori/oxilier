import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { validateName, validateEmail, validateAddress } from '../../lib/validation';

interface StoreOwner {
  id: string;
  name: string;
  email: string;
}

export default function AdminAddStorePage() {
  const navigate = useNavigate();
  const [owners, setOwners] = useState<StoreOwner[]>([]);
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get<{ owners: StoreOwner[] }>('/admin/store-owners')
      .then(({ owners }) => setOwners(owners))
      .catch(() => setError('Failed to load store owners'));
  }, []);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const fieldErrors: Record<string, string> = {};
    const nameError = validateName(form.name);
    const emailError = validateEmail(form.email);
    const addressError = validateAddress(form.address);

    if (nameError) fieldErrors.name = nameError;
    if (emailError) fieldErrors.email = emailError;
    if (addressError) fieldErrors.address = addressError;
    if (!form.ownerId) fieldErrors.ownerId = 'Please select a store owner';

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      await api.post('/admin/stores', form);
      navigate('/admin/stores');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create store');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container narrow">
      <Link to="/admin/stores" className="back-link">
        ← Back to Stores
      </Link>
      <h1>Add Store</h1>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <div className="form-group">
          <label htmlFor="name">Store Name (20-60 characters)</label>
          <input id="name" type="text" value={form.name} onChange={(e) => handleChange('name', e.target.value)} required />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="email">Store Email</label>
          <input id="email" type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} required />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="address">Address</label>
          <textarea id="address" value={form.address} onChange={(e) => handleChange('address', e.target.value)} rows={3} required />
          {errors.address && <span className="field-error">{errors.address}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="ownerId">Store Owner</label>
          <select id="ownerId" value={form.ownerId} onChange={(e) => handleChange('ownerId', e.target.value)} required>
            <option value="">Select a store owner</option>
            {owners.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} ({owner.email})
              </option>
            ))}
          </select>
          {errors.ownerId && <span className="field-error">{errors.ownerId}</span>}
          {owners.length === 0 && (
            <span className="field-hint">No store owners found. Create a user with Store Owner role first.</span>
          )}
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create Store'}
        </button>
      </form>
    </div>
  );
}
