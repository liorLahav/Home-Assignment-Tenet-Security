import { useSearchParams } from 'react-router-dom';
import { useCallback } from 'react';
import type { Severity } from '../types/alerts';
import type { SortKey, SortOrder } from '../utils/alerts';

interface UseQueryFiltersReturn {
    severity: Severity[];
    status: 'all' | 'open' | 'acknowledged';
    q: string;
    sort: SortKey;
    order: SortOrder;
    page: number;
    setSeverity: (severity: Severity[]) => void;
    setStatus: (status: 'all' | 'open' | 'acknowledged') => void;
    setQ: (q: string) => void;
    setSort: (sort: SortKey) => void;
    setOrder: (order: SortOrder) => void;
    setSortConfig: (sort: SortKey, order: SortOrder) => void;
    setPage: (page: number) => void;
    reset: () => void;
}

export function useQueryFilters(): UseQueryFiltersReturn {
    const [searchParams, setSearchParams] = useSearchParams();

    // --- Read from URL ---

    // Severity: managed as iterate search params "severity=low&severity=high"
    // or simple comma separated if query-string is used, but native URLSearchParams 
    // supports getAll('severity').
    // Severity: Validate against known keys
    const rawSeverity = searchParams.getAll('severity');
    const validSeverities: Severity[] = ['low', 'medium', 'high', 'critical'];
    const severity = rawSeverity.filter((s): s is Severity => validSeverities.includes(s as Severity));

    const rawStatus = searchParams.get('status');
    const status = (rawStatus === 'open' || rawStatus === 'acknowledged') ? rawStatus : 'all';

    const q = searchParams.get('q') || '';

    const rawSort = searchParams.get('sort');
    const sort = (rawSort === 'severity') ? 'severity' : 'createdAt';

    const rawOrder = searchParams.get('order');
    const order = (rawOrder === 'asc') ? 'asc' : 'desc';

    const rawPage = searchParams.get('page');
    const page = rawPage ? parseInt(rawPage, 10) : 1;

    // --- Write to URL ---

    const updateParams = useCallback((newParams: Record<string, string | string[] | null>) => {
        setSearchParams(prev => {
            const next = new URLSearchParams(prev);

            Object.entries(newParams).forEach(([key, value]) => {
                if (value === null || value === '' || (Array.isArray(value) && value.length === 0)) {
                    next.delete(key);
                } else if (Array.isArray(value)) {
                    next.delete(key);
                    value.forEach(v => next.append(key, v));
                } else {
                    next.set(key, value as string);
                }
            });

            return next;
        });
    }, [setSearchParams]);

    // Helper to reset page when filters change
    const updateParamsAndResetPage = (newParams: Record<string, string | string[] | null>) => {
        updateParams({ ...newParams, page: '1' });
    };

    const setSeverity = (newSeverity: Severity[]) => {
        updateParamsAndResetPage({ severity: newSeverity });
    };

    const setStatus = (newStatus: 'all' | 'open' | 'acknowledged') => {
        updateParamsAndResetPage({ status: newStatus === 'all' ? null : newStatus });
    };

    const setQ = (newQ: string) => {
        updateParamsAndResetPage({ q: newQ === '' ? null : newQ });
    };

    const setSort = (newSort: SortKey) => {
        updateParamsAndResetPage({ sort: newSort === 'createdAt' ? null : newSort });
    };

    const setOrder = (newOrder: SortOrder) => {
        updateParamsAndResetPage({ order: newOrder === 'desc' ? null : newOrder });
    };

    const setSortConfig = (newSort: SortKey, newOrder: SortOrder) => {
        updateParamsAndResetPage({
            sort: newSort === 'createdAt' ? null : newSort,
            order: newOrder === 'desc' ? null : newOrder
        });
    };

    const setPage = (newPage: number) => {
        updateParams({ page: newPage.toString() });
    };

    const reset = () => {
        setSearchParams(new URLSearchParams());
    };

    return {
        severity,
        status,
        q,
        sort,
        order,
        page,
        setSeverity,
        setStatus,
        setQ,
        setSort,
        setOrder,
        setSortConfig,
        setPage,
        reset,
    };
}
