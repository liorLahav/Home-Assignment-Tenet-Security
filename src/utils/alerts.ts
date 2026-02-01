import type { Alert, Severity } from '../types/alerts';

/**
 * Filter alerts based on severity, status, and search query
 * Uses AND logic: all conditions must match
 */
export interface FilterState {
  severity: Severity[];
  status: 'all' | 'open' | 'acknowledged';
  q: string;
}

export function filterAlerts(alerts: Alert[], filters: FilterState): Alert[] {
  return alerts.filter(alert =>
    // Severity group: match if selected severity included OR no severities selected
    (filters.severity.length === 0 || filters.severity.includes(alert.severity)) &&
    // Status group: match if status selected OR status = "all"
    (filters.status === 'all' || filters.status === alert.status) &&
    // Search group: match if search query in title or agentName (case-insensitive)
    (filters.q === '' ||
      alert.title.toLowerCase().includes(filters.q.toLowerCase()) ||
      alert.actor.agentName.toLowerCase().includes(filters.q.toLowerCase()))
  );
}

/**
 * Sort alerts by createdAt or severity
 * Severity order: low (0) < medium (1) < high (2) < critical (3)
 */
export type SortKey = 'createdAt' | 'severity';
export type SortOrder = 'asc' | 'desc';

function getSeverityRank(sev: Severity): number {
  const rank: Record<Severity, number> = {
    low: 0,
    medium: 1,
    high: 2,
    critical: 3,
  };
  return rank[sev];
}

export function sortAlerts(
  alerts: Alert[],
  sortKey: SortKey,
  order: SortOrder
): Alert[] {
  const sorted = [...alerts].sort((a, b) => {
    if (sortKey === 'createdAt') {
      const aTime = new Date(a.createdAt).getTime();
      const bTime = new Date(b.createdAt).getTime();
      return aTime - bTime;
    }
    // sortKey === 'severity'
    return getSeverityRank(a.severity) - getSeverityRank(b.severity);
  });

  return order === 'desc' ? sorted.reverse() : sorted;
}

/**
 * Format ISO timestamp for display
 * Returns relative time for recent alerts, formatted date for older
 */
export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

/**
 * Format actor (agentName + environment) for display
 */
export function formatActor(actor: Alert['actor']): string {
  return `${actor.agentName} @ ${actor.environment}`;
}

/**
 * Get display label for severity with appropriate styling class
 */
export function getSeverityLabel(severity: Severity): string {
  const labels: Record<Severity, string> = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    critical: 'Critical',
  };
  return labels[severity];
}

/**
 * Get display label for status
 */
export function getStatusLabel(status: 'open' | 'acknowledged'): string {
  return status === 'open' ? 'Open' : 'Acknowledged';
}

/**
 * Get Tailwind color classes for severity badge
 */
export function getSeverityColor(severity: Severity): string {
  const colors: Record<Severity, string> = {
    low: 'bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/20',
    medium: 'bg-yellow-500/10 text-yellow-400 ring-1 ring-yellow-500/20',
    high: 'bg-orange-500/10 text-orange-400 ring-1 ring-orange-500/20',
    critical: 'bg-red-500/10 text-red-400 ring-1 ring-red-500/20',
  };
  return colors[severity];
}

/**
 * Get Tailwind color classes for status badge
 */
export function getStatusColor(status: 'open' | 'acknowledged'): string {
  return status === 'open'
    ? 'bg-green-500/10 text-green-400 ring-1 ring-green-500/20'
    : 'bg-slate-500/10 text-slate-400 ring-1 ring-slate-500/20';
}
