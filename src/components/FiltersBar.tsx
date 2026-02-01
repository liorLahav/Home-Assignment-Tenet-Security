import React, { useState, useCallback } from 'react';
import { X } from 'lucide-react';
import type { Severity } from '../types/alerts';

interface FiltersBarProps {
  severity: Severity[];
  status: 'all' | 'open' | 'acknowledged';
  q: string;
  onSeverityChange: (selected: Severity[]) => void;
  onStatusChange: (status: 'all' | 'open' | 'acknowledged') => void;
  onSearchChange: (query: string) => void;
}

const SEVERITY_OPTIONS: Severity[] = ['low', 'medium', 'high', 'critical'];

export const FiltersBar: React.FC<FiltersBarProps> = ({
  severity,
  status,
  q,
  onSeverityChange,
  onStatusChange,
  onSearchChange,
}) => {
  const [searchInput, setSearchInput] = useState(q);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchInput(value);
      // Debounce search input
      const timer = setTimeout(() => {
        onSearchChange(value);
      }, 300);
      return () => clearTimeout(timer);
    },
    [onSearchChange]
  );

  const toggleSeverity = (sev: Severity) => {
    if (severity.includes(sev)) {
      onSeverityChange(severity.filter((s) => s !== sev));
    } else {
      onSeverityChange([...severity, sev]);
    }
  };

  const hasActiveFilters = severity.length > 0 || status !== 'all' || q !== '';

  return (
    <div className="space-y-4 rounded-lg bg-gray-50 p-4">
      {/* Search Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
        <input
          type="text"
          placeholder="Search by title or agent name..."
          value={searchInput}
          onChange={handleSearchChange}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* Severity Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Severity</label>
        <div className="flex flex-wrap gap-2">
          {SEVERITY_OPTIONS.map((sev) => (
            <label key={sev} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={severity.includes(sev)}
                onChange={() => toggleSeverity(sev)}
                className="h-4 w-4 rounded border-gray-300 text-blue-600"
              />
              <span className="text-sm capitalize text-gray-700">{sev}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Status Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
        <div className="flex gap-4">
          {(['all', 'open', 'acknowledged'] as const).map((s) => (
            <label key={s} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="status"
                checked={status === s}
                onChange={() => onStatusChange(s)}
                className="h-4 w-4 border-gray-300 text-blue-600"
              />
              <span className="text-sm capitalize text-gray-700">{s}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Clear Filters Button */}
      {hasActiveFilters && (
        <button
          onClick={() => {
            onSeverityChange([]);
            onStatusChange('all');
            onSearchChange('');
            setSearchInput('');
          }}
          className="inline-flex items-center gap-2 rounded-md bg-gray-300 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-400 transition-colors"
        >
          <X className="h-4 w-4" />
          Clear Filters
        </button>
      )}
    </div>
  );
};
