import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { validateName, validateEmail, validatePassword, validateAddress } from '../../lib/validation';
import type { Role } from '../../types';

export default function AdminAddUserPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'USER' as Role,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
    const passwordError = validatePassword(form.password);
    const addressError = validateAddress(form.address);

    if (nameError) fieldErrors.name = nameError;
    if (emailError) fieldErrors.email = emailError;
    if (passwordError) fieldErrors.password = passwordError;
    if (addressError) fieldErrors.address = addressError;

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      await api.post('/admin/users', form);
      navigate('/admin/users');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container narrow">
      <Link to="/admin/users" className="back-link">
        ← Back to Users
      </Link>
      <h1>Add User</h1>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <div className="form-group">
          <label htmlFor="name">Name (20-60 characters)</label>
          <input id="name" type="text" value={form.name} onChange={(e) => handleChange('name', e.target.value)} required />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} required />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="address">Address</label>
          <textarea id="address" value={form.address} onChange={(e) => handleChange('address', e.target.value)} rows={3} required />
          {errors.address && <span className="field-error">{errors.address}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" value={form.password} onChange={(e) => handleChange('password', e.target.value)} required />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="role">Role</label>
          <select id="role" value={form.role} onChange={(e) => handleChange('role', e.target.value)}>
            <option value="USER">Normal User</option>
            <option value="ADMIN">Administrator</option>
            <option value="STORE_OWNER">Store Owner</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create User'}
        </button>
      </form>
    </div>
  );
}
