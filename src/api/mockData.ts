import type { Alert, AlertDetails, Evidence, Severity } from '../types/alerts';

// Mock Data: 7 alerts with complete variance
const alerts: Alert[] = [
  {
    id: 'ALT-001',
    title: 'Unauthorized SSH Access Attempt',
    severity: 'critical',
    status: 'open',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    actor: { agentName: 'system@prod1', environment: 'prod' },
    summary: 'Multiple failed SSH login attempts detected from 192.168.1.100',
    evidenceCount: 3,
  },
  {
    id: 'ALT-002',
    title: 'High Memory Usage on Database Server',
    severity: 'high',
    status: 'open',
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
    actor: { agentName: 'monitoring@prod2', environment: 'prod' },
    summary: 'Memory usage exceeded 90% threshold for 15 minutes',
    evidenceCount: 5,
  },
  {
    id: 'ALT-003',
    title: 'SSL Certificate Expiration Warning',
    severity: 'medium',
    status: 'acknowledged',
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
    actor: { agentName: 'certs@admin', environment: 'staging' },
    summary: 'SSL certificate for api.example.com expires in 7 days',
    evidenceCount: 1,
  },
  {
    id: 'ALT-004',
    title: 'Disk Space Critical',
    severity: 'high',
    status: 'open',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 minutes ago
    actor: { agentName: 'storage@infra', environment: 'prod' },
    summary: '/var/log partition is 98% full',
    evidenceCount: 2,
  },
  {
    id: 'ALT-005',
    title: 'Slow Query Detected',
    severity: 'low',
    status: 'open',
    createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 minutes ago
    actor: { agentName: 'db-monitor@perf', environment: 'prod' },
    summary: 'Query execution time exceeded 5 seconds threshold',
    evidenceCount: 4,
  },
  {
    id: 'ALT-006',
    title: 'Backup Job Failed',
    severity: 'high',
    status: 'open',
    createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(), // 2 minutes ago
    actor: { agentName: 'backup@maintenance', environment: 'prod' },
    summary: 'Daily backup job failed with exit code 1',
    evidenceCount: 2,
  },
  {
    id: 'ALT-007',
    title: 'API Rate Limit Exceeded',
    severity: 'low',
    status: 'acknowledged',
    createdAt: new Date(Date.now() - 1 * 60 * 1000).toISOString(), // 1 minute ago
    actor: { agentName: 'api-gateway@edge', environment: 'prod' },
    summary: 'Rate limit exceeded for client IP 10.0.0.50',
    evidenceCount: 1,
  },
];

// Generate 25 more mock alerts for pagination testing
const generatedAlerts: Alert[] = Array.from({ length: 25 }, (_, i) => {
  const id = `ALT-GENERATED-${i + 1}`;
  return {
    id,
    title: `Simulated Alert #${i + 1}`,
    severity: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)] as Severity,
    status: Math.random() > 0.3 ? 'open' : 'acknowledged',
    createdAt: new Date(Date.now() - (i + 1) * 24 * 60 * 60 * 1000).toISOString(), // 1 day older each
    actor: { agentName: `sim-agent-${i + 1}`, environment: 'prod' },
    summary: `This is a simulated alert for testing pagination. Index: ${i + 1}`,
    evidenceCount: Math.floor(Math.random() * 5),
  };
});

const allAlerts = [...alerts, ...generatedAlerts];

// Mock evidence data for each alert
const evidenceByAlertId: Record<string, Evidence[]> = {
  'ALT-001': [
    {
      id: 'EVD-001-001',
      kind: 'log-entry',
      snippet: 'Failed password for invalid user from 192.168.1.100 port 54321',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000 + 100).toISOString(),
    },
    // ... existing evidence
    {
      id: 'EVD-001-002',
      kind: 'log-entry',
      snippet: 'Received disconnect from 192.168.1.100 port 54322 [preauth]',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000 + 500).toISOString(),
    },
    {
      id: 'EVD-001-003',
      kind: 'firewall-rule',
      snippet: 'DROP [tcp 192.168.1.100:54323 > 10.0.0.1:22]',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000 + 1000).toISOString(),
    },
  ],
  'ALT-002': [
    // ... existing evidence
    {
      id: 'EVD-002-001',
      kind: 'metric',
      snippet: 'memory.usage = 92.3% (119.8 GB / 128 GB)',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'EVD-002-002',
      kind: 'process-info',
      snippet: 'PID 4521 (mysqld) consuming 48.2 GB',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000 + 60000).toISOString(),
    },
    {
      id: 'EVD-002-003',
      kind: 'process-info',
      snippet: 'PID 4522 (cache_worker) consuming 35.7 GB',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000 + 120000).toISOString(),
    },
    {
      id: 'EVD-002-004',
      kind: 'trace',
      snippet: 'Memory threshold breach lasted 15 minutes',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000 + 900000).toISOString(),
    },
    {
      id: 'EVD-002-005',
      kind: 'recommendation',
      snippet: 'Consider increasing heap size or restarting services',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000 + 900100).toISOString(),
    },
  ],
  'ALT-003': [
    {
      id: 'EVD-003-001',
      kind: 'certificate-info',
      snippet: 'Certificate CN=api.example.com expires: 2026-02-08T10:30:00Z',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
  ],
  'ALT-004': [
    {
      id: 'EVD-004-001',
      kind: 'metric',
      snippet: 'Filesystem /var/log: 98.2% full (487.3 GB / 496.0 GB)',
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    },
    {
      id: 'EVD-004-002',
      kind: 'recommendation',
      snippet: 'Archive or delete old logs. Expected growth: 50GB/week',
      timestamp: new Date(Date.now() - 15 * 60 * 1000 + 30000).toISOString(),
    },
  ],
  'ALT-005': [
    {
      id: 'EVD-005-001',
      kind: 'query',
      snippet: 'SELECT * FROM users u JOIN orders o WHERE u.status = "active"',
      timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    },
    {
      id: 'EVD-005-002',
      kind: 'metric',
      snippet: 'Query execution time: 6.234 seconds (threshold: 5.0s)',
      timestamp: new Date(Date.now() - 5 * 60 * 1000 + 100).toISOString(),
    },
    {
      id: 'EVD-005-003',
      kind: 'explain-plan',
      snippet: 'Full table scan on users (42M rows), no index available',
      timestamp: new Date(Date.now() - 5 * 60 * 1000 + 200).toISOString(),
    },
    {
      id: 'EVD-005-004',
      kind: 'recommendation',
      snippet: 'Add composite index on (status, user_id) to improve performance',
      timestamp: new Date(Date.now() - 5 * 60 * 1000 + 300).toISOString(),
    },
  ],
  'ALT-006': [
    {
      id: 'EVD-006-001',
      kind: 'log-entry',
      snippet: '[ERROR] Backup job started at 2026-02-01T02:00:00Z',
      timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    },
    {
      id: 'EVD-006-002',
      kind: 'log-entry',
      snippet: '[FATAL] Connection timeout at 2026-02-01T02:45:00Z. Exit code: 1',
      timestamp: new Date(Date.now() - 2 * 60 * 1000 + 60000).toISOString(),
    },
  ],
  'ALT-007': [
    {
      id: 'EVD-007-001',
      kind: 'metric',
      snippet: 'Requests from 10.0.0.50: 15,000 req/min (limit: 10,000 req/min)',
      timestamp: new Date(Date.now() - 1 * 60 * 1000).toISOString(),
    },
  ],
};

// Export mock data
export const mockAlerts = allAlerts;

export const mockAlertDetails: Record<string, AlertDetails> = {
  'ALT-001': { ...alerts[0], evidence: evidenceByAlertId['ALT-001'] },
  'ALT-002': { ...alerts[1], evidence: evidenceByAlertId['ALT-002'] },
  'ALT-003': { ...alerts[2], evidence: evidenceByAlertId['ALT-003'] },
  'ALT-004': { ...alerts[3], evidence: evidenceByAlertId['ALT-004'] },
  'ALT-005': { ...alerts[4], evidence: evidenceByAlertId['ALT-005'] },
  'ALT-006': { ...alerts[5], evidence: evidenceByAlertId['ALT-006'] },
  'ALT-007': { ...alerts[6], evidence: evidenceByAlertId['ALT-007'] },
  // Map generated alerts to details (with empty evidence for now)
  ...generatedAlerts.reduce((acc, alert) => ({
    ...acc,
    [alert.id]: {
      ...alert,
      evidence: []
    }
  }), {} as Record<string, AlertDetails>)
};
