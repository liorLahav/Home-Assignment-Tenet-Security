import React, { useState, useCallback } from 'react';
import { Search, Check, XCircle, ChevronDown, ArrowUp, ArrowDown } from 'lucide-react';
import type { Severity } from '../types/alerts';
import { SEVERITY_CONFIG } from '../utils/alerts';
import { twMerge } from 'tailwind-merge';

interface FiltersBarProps {
  severity: Severity[];
  status: 'all' | 'open' | 'acknowledged';
  q: string;
  sort: 'createdAt' | 'severity';
  order: 'asc' | 'desc';
  onSeverityChange: (selected: Severity[]) => void;
  onStatusChange: (status: 'all' | 'open' | 'acknowledged') => void;
  onSearchChange: (query: string) => void;
  onSortChange: (sort: 'createdAt' | 'severity', order: 'asc' | 'desc') => void;
  onClear: () => void;
}

export const FiltersBar: React.FC<FiltersBarProps> = ({
  severity,
  status,
  q,
  sort,
  order,
  onSeverityChange,
  onStatusChange,
  onSearchChange,
  onSortChange,
  onClear,
}) => {
  const [searchInput, setSearchInput] = useState(q);
  const [isSortOpen, setIsSortOpen] = useState(false);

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
      <div className="flex flex-col gap-6">
        {/* Row 1 & 2: Status & Severity */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-8">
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
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-2">
              <div className="flex gap-2">
                {(['low', 'medium'] as Severity[]).map((sev) => {
                  const config = SEVERITY_CONFIG[sev];
                  const isSelected = severity.includes(sev);
                  return (
                    <button
                      key={sev}
                      onClick={() => toggleSeverity(sev)}
                      className={twMerge(
                        'group flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200',
                        // Reuse badge style but ensure hover effects
                        config.style.badge,
                        'hover:brightness-110', // Generic hover effect instead of hardcoded
                        isSelected
                          ? 'ring-2 ring-offset-1 ring-offset-card scale-105'
                          : 'opacity-70 hover:opacity-100 grayscale-[0.3] hover:grayscale-0 ring-1 ring-transparent'
                      )}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                      <span className="capitalize">{config.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                {(['high', 'critical'] as Severity[]).map((sev) => {
                  const config = SEVERITY_CONFIG[sev];
                  const isSelected = severity.includes(sev);
                  return (
                    <button
                      key={sev}
                      onClick={() => toggleSeverity(sev)}
                      className={twMerge(
                        'group flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200',
                        config.style.badge,
                        'hover:brightness-110',
                        isSelected
                          ? 'ring-2 ring-offset-1 ring-offset-card scale-105'
                          : 'opacity-70 hover:opacity-100 grayscale-[0.3] hover:grayscale-0 ring-1 ring-transparent'
                      )}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                      <span className="capitalize">{config.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Sort & Clear (aligned together) */}
        <div className="flex items-center justify-between gap-4 border-t border-border pt-4 lg:border-0 lg:pt-0">
          {/* Sorting Controls */}
          <div className="flex flex-row items-center gap-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap">Sort:</label>
            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  onClick={() => setIsSortOpen(!isSortOpen)}
                  onBlur={() => setTimeout(() => setIsSortOpen(false), 200)}
                  className="flex items-center gap-2 rounded-lg bg-muted/30 py-1.5 pl-3 pr-2 text-sm font-medium text-foreground hover:bg-muted/50 focus:ring-2 focus:ring-primary transition-all"
                >
                  <span>{sort === 'createdAt' ? 'Created Time' : 'Severity'}</span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>

                {isSortOpen && (
                  <div className="absolute top-full left-0 z-50 mt-1 w-40 rounded-lg border border-border bg-popover p-1 shadow-lg shadow-black/20 animate-in fade-in zoom-in-95 duration-200">
                    <button
                      onClick={() => {
                        onSortChange('createdAt', order);
                        setIsSortOpen(false);
                      }}
                      className={twMerge(
                        "flex w-full items-center rounded-md px-2 py-1.5 text-sm text-left transition-colors",
                        sort === 'createdAt' ? "bg-accent text-accent-foreground" : "text-card-foreground hover:bg-muted"
                      )}
                    >
                      Created Time
                    </button>
                    <button
                      onClick={() => {
                        onSortChange('severity', order);
                        setIsSortOpen(false);
                      }}
                      className={twMerge(
                        "flex w-full items-center rounded-md px-2 py-1.5 text-sm text-left transition-colors",
                        sort === 'severity' ? "bg-accent text-accent-foreground" : "text-card-foreground hover:bg-muted"
                      )}
                    >
                      Severity
                    </button>
                  </div>
                )}
              </div>
              <button
                onClick={() => onSortChange(sort, order === 'asc' ? 'desc' : 'asc')}
                className="p-1.5 rounded-lg bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                title={order === 'asc' ? 'Ascending' : 'Descending'}
              >
                {order === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
              </button>
            </div>
          </div>



          {/* Clear Filters (Desktop Inline) */}
          {hasActiveFilters && (
            <button
              onClick={() => {
                setSearchInput('');
                onClear();
              }}
              className="hidden md:flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors ml-auto lg:ml-0"
            >
              <XCircle className="h-4 w-4" />
              Clear
            </button>
          )}

        </div>

        {/* Clear Filters - Bottom Row */}
        {hasActiveFilters && (
          <div className="flex md:hidden border-t border-border pt-4">
            <button
              onClick={() => {
                setSearchInput('');
                onClear();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-destructive/10 px-4 py-3 text-base font-semibold text-destructive hover:bg-destructive/15 transition-all active:scale-[0.98]"
            >
              <XCircle className="h-5 w-5" />
              Clear Active Filters
            </button>
          </div>
        )}
      </div>
    </div >
  );
};
