import React from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import type { Severity } from '../types/alerts';
import { useAlerts } from '../hooks/useAlerts';
import {
  AlertsList,
  FiltersBar,
  LoadingState,
  ErrorState,
  EmptyState,
} from '../components';
import { filterAlerts, sortAlerts, type SortKey } from '../utils/alerts';

import { useQueryFilters } from '../hooks/useQueryFilters';

export const InboxPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { alerts, loading, error, refetch } = useAlerts();

  // Global state for filters and sorting (synced with URL)
  const {
    severity, status, q, sort, order,
    setSeverity, setStatus, setQ, setSort, setOrder, reset
  } = useQueryFilters();

  // Apply filters and sorting
  const filtered = filterAlerts(alerts, { severity, status, q });
  const sorted = sortAlerts(filtered, sort, order);

  // Event handlers
  const handleSeverityChange = (selected: Severity[]) => {
    setSeverity(selected);
  };

  const handleStatusChange = (newStatus: 'all' | 'open' | 'acknowledged') => {
    setStatus(newStatus);
  };

  const handleSearchChange = (newQ: string) => {
    setQ(newQ);
  };

  const handleSortChange = (newSort: SortKey, newOrder: 'asc' | 'desc') => {
    setSort(newSort);
    setOrder(newOrder);
  };

  const handleRowClick = (alertId: string) => {
    navigate(`/alerts/${alertId}`, { state: { search: location.search } });
  };

  const handleClear = () => {
    reset();
  };


  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <div>
        <Link to="/alerts" className="inline-block hover:opacity-80 transition-opacity">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Alerts</h1>
        </Link>
        <p className="mt-2 text-muted-foreground">Review and manage security alerts</p>
      </div>

      {/* Filters */}
      <FiltersBar
        severity={severity}
        status={status}
        q={q}
        sort={sort}
        order={order}
        onSeverityChange={handleSeverityChange}
        onStatusChange={handleStatusChange}
        onSearchChange={handleSearchChange}
        onSortChange={handleSortChange}
        onClear={handleClear}
      />


      {/* Content */}
      <div className="">
        {loading ? (
          <LoadingState message="Loading alerts..." />
        ) : error ? (
          <ErrorState message={error.message} onRetry={refetch} />
        ) : sorted.length === 0 ? (
          <EmptyState
            message="No alerts match your filters"
            onClearFilters={handleClear}
          />
        ) : (
          <AlertsList
            alerts={sorted}
            onRowClick={handleRowClick}
          />
        )}
      </div>

      {/* Info */}
      {!loading && !error && sorted.length > 0 && (
        <div className="text-sm text-muted-foreground">
          Showing {sorted.length} of {alerts.length} alert{alerts.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
};
