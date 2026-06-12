import { useState } from 'react';

interface SortableHeaderProps {
  label: string;
  field: string;
  currentSort: string;
  currentOrder: 'asc' | 'desc';
  onSort: (field: string) => void;
}

export default function SortableHeader({
  label,
  field,
  currentSort,
  currentOrder,
  onSort,
}: SortableHeaderProps) {
  const isActive = currentSort === field;

  return (
    <th>
      <button
        type="button"
        className={`sort-btn ${isActive ? 'active' : ''}`}
        onClick={() => onSort(field)}
      >
        {label}
        {isActive && <span className="sort-indicator">{currentOrder === 'asc' ? ' ↑' : ' ↓'}</span>}
      </button>
    </th>
  );
}

interface FilterBarProps {
  filters: { key: string; label: string; placeholder: string }[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onClear: () => void;
}

export function FilterBar({ filters, values, onChange, onClear }: FilterBarProps) {
  return (
    <div className="filter-bar">
      {filters.map((f) => (
        <div key={f.key} className="filter-field">
          <label htmlFor={f.key}>{f.label}</label>
          <input
            id={f.key}
            type="text"
            placeholder={f.placeholder}
            value={values[f.key] || ''}
            onChange={(e) => onChange(f.key, e.target.value)}
          />
        </div>
      ))}
      <button type="button" className="btn btn-ghost btn-sm" onClick={onClear}>
        Clear Filters
      </button>
    </div>
  );
}

interface DataTableProps {
  children: React.ReactNode;
}

export function DataTable({ children }: DataTableProps) {
  return (
    <div className="table-wrapper">
      <table className="data-table">{children}</table>
    </div>
  );
}

export function useSort(initialField = 'name') {
  const [sortBy, setSortBy] = useState(initialField);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  return { sortBy, sortOrder, handleSort };
}
