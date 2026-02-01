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
            expect(result).toHaveLength(mockAlerts.length);
        });

        // ... (intermediate tests unchanged)

        it('sorts by createdAt asc (oldest first)', () => {
            const result = sortAlerts(mockAlerts, 'createdAt', 'asc');
            // Oldest is now one of the generated alerts (25 days ago)
            expect(result[0].id).toBe('ALT-GENERATED-25');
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
