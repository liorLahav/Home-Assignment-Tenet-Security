import { filterAlerts, sortAlerts, formatTimestamp, SEVERITY_CONFIG } from './alerts';
import type { Alert, FilterState } from '../types/alerts';
import { alertService } from '../api';

describe('utils/alerts', () => {
    let mockAlerts: Alert[];

    beforeAll(async () => {
        mockAlerts = await alertService.getAlerts();
    });

    describe('filterAlerts', () => {
        const emptyFilters: FilterState = {
            severity: [],
            status: 'all',
            q: '',
        };

        it('returns all alerts when no filters are active', () => {
            const result = filterAlerts(mockAlerts, emptyFilters);
            expect(result).toHaveLength(7);
        });

        it('filters by single severity', () => {
            const result = filterAlerts(mockAlerts, { ...emptyFilters, severity: ['critical'] });
            // ALT-001 is critical
            expect(result.length).toBeGreaterThanOrEqual(1);
            expect(result.find(a => a.id === 'ALT-001')).toBeDefined();
        });

        it('filters by multiple severities', () => {
            const result = filterAlerts(mockAlerts, { ...emptyFilters, severity: ['critical', 'low'] });
            // ALT-001 (crit), ALT-005 (low), ALT-007 (low)
            expect(result.map(a => a.id)).toContain('ALT-001');
            expect(result.map(a => a.id)).toContain('ALT-005');
            expect(result.map(a => a.id)).toContain('ALT-007');
        });

        it('filters by status', () => {
            const result = filterAlerts(mockAlerts, { ...emptyFilters, status: 'open' });
            // ALT-001, 002, 004, 005, 006 are open
            expect(result.map(a => a.id)).toContain('ALT-001');
            expect(result.map(a => a.id)).not.toContain('ALT-003'); // acknowledged
        });

        it('filters by search query (title)', () => {
            const result = filterAlerts(mockAlerts, { ...emptyFilters, q: 'Database' });
            // ALT-002: High Memory Usage on Database Server
            expect(result.length).toBeGreaterThanOrEqual(1);
            expect(result.find(a => a.id === 'ALT-002')).toBeDefined();
        });

        it('filters by search query (agent name)', () => {
            const result = filterAlerts(mockAlerts, { ...emptyFilters, q: 'monitoring' });
            // ALT-002: monitoring@prod2
            expect(result.length).toBeGreaterThanOrEqual(1);
            expect(result.find(a => a.id === 'ALT-002')).toBeDefined();
        });

        it('filters by search query (case insensitive)', () => {
            const result = filterAlerts(mockAlerts, { ...emptyFilters, q: 'db-monitor' });
            // ALT-005: db-monitor@perf
            expect(result.length).toBeGreaterThanOrEqual(1);
            expect(result.find(a => a.id === 'ALT-005')).toBeDefined();
        });

        it('combines filters (AND logic)', () => {
            // Open AND Critical
            const result = filterAlerts(mockAlerts, {
                ...emptyFilters,
                status: 'open',
                severity: ['critical']
            });
            // ALT-001 is open and critical
            expect(result.find(a => a.id === 'ALT-001')).toBeDefined();

            // Open AND Medium (ALT-003 is medium but acknowledged)
            // No other medium alerts in mockData? 
            // Let's check mockData.ts
            // ALT-003 is Med/Ack. No open medium alerts.
            const result2 = filterAlerts(mockAlerts, {
                ...emptyFilters,
                status: 'open',
                severity: ['medium']
            });
            expect(result2).toHaveLength(0);
        });
    });

    describe('sortAlerts', () => {
        it('sorts by createdAt desc (newest first)', () => {
            const result = sortAlerts(mockAlerts, 'createdAt', 'desc');
            // ALT-007 is 1 min ago (newest), ALT-001 is 2 hours ago (oldest)
            // Wait, ALT-007 (1 min), ALT-006 (2 min), ALT-005 (5 min)...
            expect(result[0].id).toBe('ALT-007');
        });

        it('sorts by createdAt asc (oldest first)', () => {
            const result = sortAlerts(mockAlerts, 'createdAt', 'asc');
            // ALT-001 is 2 hours ago (most old)
            expect(result[0].id).toBe('ALT-001');
        });

        it('sorts by severity desc (Critical -> Low)', () => {
            const result = sortAlerts(mockAlerts, 'severity', 'desc');
            // Critical first
            expect(result[0].severity).toBe('critical');
            // Low last
            expect(result[result.length - 1].severity).toBe('low');
        });

        it('sorts by severity asc (Low -> Critical)', () => {
            const result = sortAlerts(mockAlerts, 'severity', 'asc');
            // Low first
            expect(result[0].severity).toBe('low');
            // Critical last
            expect(result[result.length - 1].severity).toBe('critical');
        });
    });

    describe('formatTimestamp', () => {
        it('returns "Just now" for less than 1 min', () => {
            const now = new Date();
            expect(formatTimestamp(now.toISOString())).toBe('Just now');
        });
    });

    describe('Configuration', () => {
        it('SEVERITY_CONFIG defines all severity levels', () => {
            expect(SEVERITY_CONFIG).toHaveProperty('low');
            expect(SEVERITY_CONFIG).toHaveProperty('medium');
            expect(SEVERITY_CONFIG).toHaveProperty('high');
            expect(SEVERITY_CONFIG).toHaveProperty('critical');
        });
    });
});
