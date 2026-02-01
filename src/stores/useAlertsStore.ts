import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Severity } from '../types/alerts';
import type { SortKey } from '../utils/alerts';

interface AlertsState {
    severity: Severity[];
    status: 'all' | 'open' | 'acknowledged';
    q: string;
    sort: SortKey;
    order: 'asc' | 'desc';
    setSeverity: (severity: Severity[]) => void;
    setStatus: (status: 'all' | 'open' | 'acknowledged') => void;
    setQ: (q: string) => void;
    setSort: (sort: SortKey) => void;
    setOrder: (order: 'asc' | 'desc') => void;
    reset: () => void;
}

export const useAlertsStore = create<AlertsState>()(
    persist(
        (set) => ({
            severity: [],
            status: 'all',
            q: '',
            sort: 'createdAt',
            order: 'desc',
            setSeverity: (severity) => set({ severity }),
            setStatus: (status) => set({ status }),
            setQ: (q) => set({ q }),
            setSort: (sort) => set({ sort }),
            setOrder: (order) => set({ order }),
            reset: () => set({
                severity: [],
                status: 'all',
                q: '',
                sort: 'createdAt',
                order: 'desc'
            }),
        }),
        {
            name: 'alerts-storage',
        }
    )
);
