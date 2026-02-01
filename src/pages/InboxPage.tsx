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
    severity, status, q, sort, order, page,
    setSeverity, setStatus, setQ, setSortConfig, setPage, reset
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
    setSortConfig(newSort, newOrder);
  };

  const handleRowClick = (alertId: string) => {
    navigate(`/alerts/${alertId}`, { state: { search: location.search } });
  };

  const handleClear = () => {
    reset();
  };


  // Pagination Logic
  const ITEMS_PER_PAGE = 10;
  const totalItems = sorted.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  // Removed redundant useQueryFilters call

  // Ensure current page is valid
  const currentPage = Math.min(Math.max(1, page), Math.max(1, totalPages));

  const paginatedAlerts = sorted.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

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
          <>
            <AlertsList
              alerts={paginatedAlerts}
              onRowClick={handleRowClick}
            />

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                <div className="text-sm text-muted-foreground">
                  Showing <span className="font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to <span className="font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, totalItems)}</span> of <span className="font-medium">{totalItems}</span> results
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="rounded-md border border-border bg-card px-3 py-1 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      /* Only show reasonable number of pages, but for this assignment, simple map is fine as mocking 20 items = 2 pages */
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={`h-8 w-8 rounded-md text-sm font-medium transition-colors ${currentPage === p
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                          }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="rounded-md border border-border bg-card px-3 py-1 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Info - Old one removed as now integrated into pagination bar */}
    </div>
  );
};
