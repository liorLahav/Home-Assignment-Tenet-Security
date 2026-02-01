import React, { useState, useCallback } from 'react';
import { Search, Check, XCircle } from 'lucide-react';
import type { Severity } from '../types/alerts';
import { twMerge } from 'tailwind-merge';

interface FiltersBarProps {
  severity: Severity[];
  status: 'all' | 'open' | 'acknowledged';
  q: string;
  onSeverityChange: (selected: Severity[]) => void;
  onStatusChange: (status: 'all' | 'open' | 'acknowledged') => void;
  onSearchChange: (query: string) => void;
  onClear: () => void;
}

const SEVERITY_OPTIONS: { value: Severity; color: string; ring: string }[] = [
  { value: 'low', color: 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20', ring: 'ring-blue-500/40' },
  { value: 'medium', color: 'bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20', ring: 'ring-yellow-500/40' },
  { value: 'high', color: 'bg-orange-500/10 text-orange-400 hover:bg-orange-500/20', ring: 'ring-orange-500/40' },
  { value: 'critical', color: 'bg-red-500/10 text-red-400 hover:bg-red-500/20', ring: 'ring-red-500/40' },
];

export const FiltersBar: React.FC<FiltersBarProps> = ({
  severity,
  status,
  q,
  onSeverityChange,
  onStatusChange,
  onSearchChange,
  onClear,
}) => {
  const [searchInput, setSearchInput] = useState(q);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchInput(value);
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
    <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 shadow-xl shadow-black/20">
      {/* Search Input - Top Floor */}
      <div className="w-full">
        <div className="relative group w-full">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground group-focus-within:text-primary transition-colors">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search alerts..."
            value={searchInput}
            onChange={handleSearchChange}
            className="w-full rounded-xl border-0 bg-muted/30 py-2.5 pl-10 pr-4 text-sm font-medium text-foreground ring-1 ring-inset ring-border placeholder:text-muted-foreground focus:bg-card focus:ring-2 focus:ring-primary transition-all"
          />
        </div>
      </div>

      {/* Filters Group - Bottom Floor */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center lg:gap-8">
          {/* Status Tabs */}
          <div className="flex flex-row items-center gap-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap">Status:</label>
            <div className="flex rounded-lg bg-muted/50 p-1">
              {(['all', 'open', 'acknowledged'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => onStatusChange(s)}
                  className={twMerge(
                    'relative rounded-md px-4 py-1.5 text-sm font-semibold transition-all duration-200 ease-out',
                    status === s
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  )}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Severity Pills */}
          <div className="flex flex-row items-center gap-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap">Severity:</label>
            <div className="flex flex-wrap gap-2">
              {SEVERITY_OPTIONS.map((opt) => {
                const isSelected = severity.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    onClick={() => toggleSeverity(opt.value)}
                    className={twMerge(
                      'group flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200',
                      opt.color,
                      isSelected ? `ring-2 ${opt.ring} scale-105` : 'opacity-70 hover:opacity-100 grayscale-[0.3] hover:grayscale-0'
                    )}
                  >
                    {isSelected && <Check className="h-3 w-3" />}
                    <span className="capitalize">{opt.value}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <div className="flex sm:justify-end mt-4 sm:mt-0">
            <button
              onClick={() => {
                setSearchInput('');
                onClear();
              }}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
            >
              <XCircle className="h-4 w-4" />
              Clear
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

