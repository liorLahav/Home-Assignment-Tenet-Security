import React from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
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

export const InboxPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { alerts, loading, error, refetch } = useAlerts();

  // Parse query params
  const severity = (params.getAll('severity') || []) as Severity[];
  const status = (params.get('status') || 'all') as 'all' | 'open' | 'acknowledged';
  const q = params.get('q') || '';
  const sort = (params.get('sort') || 'createdAt') as SortKey;
  const order = (params.get('order') || 'desc') as 'asc' | 'desc';

  // Apply filters and sorting
  const filtered = filterAlerts(alerts, { severity, status, q });
  const sorted = sortAlerts(filtered, sort, order);

  // Update URL params
  const updateParams = (newParams: Record<string, any>) => {
    const updated = new URLSearchParams();

    // Severity (multi-value)
    if (newParams.severity?.length) {
      newParams.severity.forEach((s: string) => updated.append('severity', s));
    }

    // Status
    if (newParams.status && newParams.status !== 'all') {
      updated.set('status', newParams.status);
    }

    // Search
    if (newParams.q) {
      updated.set('q', newParams.q);
    }

    // Sort
    if (newParams.sort) {
      updated.set('sort', newParams.sort);
    }

    // Order
    if (newParams.order && newParams.order !== 'desc') {
      updated.set('order', newParams.order);
    }

    setParams(updated);
  };

  // Event handlers
  const handleSeverityChange = (selected: Severity[]) => {
    updateParams({ severity: selected, status, q, sort, order });
  };

  const handleStatusChange = (newStatus: 'all' | 'open' | 'acknowledged') => {
    updateParams({ severity, status: newStatus, q, sort, order });
  };

  const handleSearchChange = (newQ: string) => {
    updateParams({ severity, status, q: newQ, sort, order });
  };

  const handleSortChange = (newSort: SortKey, newOrder: 'asc' | 'desc') => {
    updateParams({ severity, status, q, sort: newSort, order: newOrder });
  };

  const handleRowClick = (alertId: string) => {
    const queryString = params.toString();
    navigate(`/alerts/${alertId}${queryString ? `?${queryString}` : ''}`);
  };

  const handleClear = () => {
    setParams({});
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
            onClearFilters={() => {
              setParams({});
            }}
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
