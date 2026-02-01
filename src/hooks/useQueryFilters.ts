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
    setSeverity: (severity: Severity[]) => void;
    setStatus: (status: 'all' | 'open' | 'acknowledged') => void;
    setQ: (q: string) => void;
    setSort: (sort: SortKey) => void;
    setOrder: (order: SortOrder) => void;
    reset: () => void;
}

export function useQueryFilters(): UseQueryFiltersReturn {
    const [searchParams, setSearchParams] = useSearchParams();

    // --- Read from URL ---

    // Severity: managed as iterate search params "severity=low&severity=high"
    // or simple comma separated if query-string is used, but native URLSearchParams 
    // supports getAll('severity').
    const severity = (searchParams.getAll('severity') as Severity[]) || [];

    const status = (searchParams.get('status') as 'all' | 'open' | 'acknowledged') || 'all';
    const q = searchParams.get('q') || '';
    const sort = (searchParams.get('sort') as SortKey) || 'createdAt';
    const order = (searchParams.get('order') as SortOrder) || 'desc';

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

    const setSeverity = (newSeverity: Severity[]) => {
        updateParams({ severity: newSeverity });
    };

    const setStatus = (newStatus: 'all' | 'open' | 'acknowledged') => {
        updateParams({ status: newStatus === 'all' ? null : newStatus });
    };

    const setQ = (newQ: string) => {
        updateParams({ q: newQ === '' ? null : newQ });
    };

    const setSort = (newSort: SortKey) => {
        updateParams({ sort: newSort === 'createdAt' ? null : newSort });
    };

    const setOrder = (newOrder: SortOrder) => {
        updateParams({ order: newOrder === 'desc' ? null : newOrder });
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
        setSeverity,
        setStatus,
        setQ,
        setSort,
        setOrder,
        reset,
    };
}
