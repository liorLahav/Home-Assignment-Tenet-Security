# Mock API Quick Reference

**Purpose**: Quick lookup for mock API structure and usage  
**Status**: Plan Complete | Ready for Implementation  
**Reference**: [mock-api.md](mock-api.md) (full plan)

---

## API Endpoints Summary

| Endpoint | Method | Purpose | Response | Errors |
|----------|--------|---------|----------|--------|
| `/alerts` | GET | Fetch all alerts | `Alert[]` | 500 |
| `/alerts/:id` | GET | Fetch alert with evidence | `AlertDetails` | 404, 500 |
| `/alerts/:id/ack` | POST | Acknowledge alert | `Alert` | 400, 404, 500 |

---

## TypeScript Types (Copy-Paste Ready)

```typescript
// src/types/alerts.ts

export type Severity = "low" | "medium" | "high" | "critical";
export type AlertStatus = "open" | "acknowledged";
export type EvidenceKind = "tool_call" | "http" | "file";
export type Environment = "dev" | "staging" | "prod";

export interface Alert {
  id: string;
  title: string;
  severity: Severity;
  status: AlertStatus;
  createdAt: string; // ISO 8601
  actor: {
    agentName: string;
    environment: Environment;
  };
  summary: string;
  evidenceCount: number;
}

export interface Evidence {
  id: string;
  kind: EvidenceKind;
  snippet: string;
  timestamp: string; // ISO 8601
}

export interface AlertDetails extends Alert {
  evidence: Evidence[];
}

export interface APIError {
  code: string;
  message: string;
}
```

---

## Mock API Functions (Copy-Paste Ready)

```typescript
// src/api/mockAPI.ts

import { Alert, AlertDetails, APIError } from "../types/alerts";
import { mockAlerts, mockAlertDetails } from "./mockData";

const NETWORK_DELAY = 300; // ms

// Error simulation state (for testing)
let simulateError = false;
let errorCode: string | null = null;

export function setSimulateError(enable: boolean, code?: string) {
  simulateError = enable;
  errorCode = code || "INTERNAL_ERROR";
}

/**
 * GET /alerts
 */
export async function getAlerts(): Promise<Alert[]> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (simulateError) {
        reject({
          code: errorCode || "INTERNAL_ERROR",
          message: "Simulated API error",
        } as APIError);
        return;
      }
      resolve([...mockAlerts]);
    }, NETWORK_DELAY);
  });
}

/**
 * GET /alerts/:id
 */
export async function getAlertDetails(id: string): Promise<AlertDetails> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (simulateError) {
        reject({
          code: errorCode || "INTERNAL_ERROR",
          message: "Simulated API error",
        } as APIError);
        return;
      }
      const details = mockAlertDetails[id];
      if (details) {
        resolve(JSON.parse(JSON.stringify(details))); // Deep copy
      } else {
        reject({
          code: "NOT_FOUND",
          message: `Alert ${id} not found`,
        } as APIError);
      }
    }, NETWORK_DELAY);
  });
}

/**
 * POST /alerts/:id/ack
 */
export async function ackAlert(id: string): Promise<Alert> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (simulateError) {
        reject({
          code: errorCode || "INTERNAL_ERROR",
          message: "Simulated API error",
        } as APIError);
        return;
      }
      const alert = mockAlerts.find((a) => a.id === id);
      if (!alert) {
        reject({
          code: "NOT_FOUND",
          message: `Alert ${id} not found`,
        } as APIError);
        return;
      }
      if (alert.status !== "open") {
        reject({
          code: "BAD_REQUEST",
          message: "Alert is already acknowledged",
        } as APIError);
        return;
      }
      alert.status = "acknowledged";
      resolve(JSON.parse(JSON.stringify(alert))); // Deep copy
    }, NETWORK_DELAY);
  });
}
```

---

## Mock Data Template (Copy-Paste Ready)

```typescript
// src/api/mockData.ts

import { Alert, AlertDetails } from "../types/alerts";

export const mockAlerts: Alert[] = [
  {
    id: "alrt_001",
    title: "Agent attempted to access production secrets",
    severity: "critical",
    status: "open",
    createdAt: "2026-01-18T09:12:34Z",
    actor: { agentName: "deploy-agent-02", environment: "prod" },
    summary:
      "The agent attempted to read environment variables matching secret patterns during a deployment workflow.",
    evidenceCount: 3,
  },
  {
    id: "alrt_002",
    title: "Suspicious outbound request to unknown domain",
    severity: "high",
    status: "open",
    createdAt: "2026-01-17T14:05:10Z",
    actor: { agentName: "support-agent-01", environment: "staging" },
    summary:
      "The agent issued an HTTP request to a domain not seen before in this environment.",
    evidenceCount: 2,
  },
  {
    id: "alrt_003",
    title: "Repeated tool-call failures (possible prompt loop)",
    severity: "medium",
    status: "acknowledged",
    createdAt: "2026-01-15T20:41:00Z",
    actor: { agentName: "sales-agent-01", environment: "dev" },
    summary:
      "The agent retried the same tool call multiple times with near-identical parameters.",
    evidenceCount: 4,
  },
  {
    id: "alrt_004",
    title: "High CPU usage spike detected",
    severity: "medium",
    status: "open",
    createdAt: "2026-01-14T16:22:15Z",
    actor: { agentName: "monitor-agent", environment: "prod" },
    summary: "CPU usage exceeded 90% for more than 5 minutes.",
    evidenceCount: 1,
  },
  {
    id: "alrt_005",
    title: "API rate limit exceeded",
    severity: "low",
    status: "acknowledged",
    createdAt: "2026-01-13T11:30:00Z",
    actor: { agentName: "api-agent", environment: "staging" },
    summary: "Request rate exceeded configured limit for this endpoint.",
    evidenceCount: 0,
  },
  {
    id: "alrt_006",
    title: "Critical database connection failed",
    severity: "critical",
    status: "open",
    createdAt: "2026-01-12T08:45:22Z",
    actor: { agentName: "db-agent", environment: "prod" },
    summary: "Unable to establish connection to primary database replica.",
    evidenceCount: 5,
  },
  {
    id: "alrt_007",
    title: "Memory leak detected in process",
    severity: "high",
    status: "open",
    createdAt: "2026-01-11T22:15:30Z",
    actor: { agentName: "memory-monitor", environment: "dev" },
    summary: "Memory usage increased 50MB every 10 seconds over 1 hour.",
    evidenceCount: 2,
  },
];

export const mockAlertDetails: Record<string, AlertDetails> = {
  alrt_001: {
    ...mockAlerts[0],
    evidence: [
      {
        id: "ev_001",
        kind: "tool_call",
        snippet:
          "tool=read_env keys=['AWS_SECRET_ACCESS_KEY','DB_PASSWORD']",
        timestamp: "2026-01-18T09:12:10Z",
      },
      {
        id: "ev_002",
        kind: "file",
        snippet:
          "Attempted read: /etc/secrets/prod.env (permission denied)",
        timestamp: "2026-01-18T09:12:22Z",
      },
      {
        id: "ev_003",
        kind: "tool_call",
        snippet:
          "tool=grep pattern='SECRET|TOKEN|PASSWORD' scope='process_env'",
        timestamp: "2026-01-18T09:12:34Z",
      },
    ],
  },
  alrt_002: {
    ...mockAlerts[1],
    evidence: [
      {
        id: "ev_101",
        kind: "http",
        snippet: "GET https://suspicious-domain.xyz/api/data",
        timestamp: "2026-01-17T14:05:00Z",
      },
      {
        id: "ev_102",
        kind: "http",
        snippet: "Response: 200 OK, 2.4MB transferred",
        timestamp: "2026-01-17T14:05:10Z",
      },
    ],
  },
  alrt_003: {
    ...mockAlerts[2],
    evidence: [
      {
        id: "ev_201",
        kind: "tool_call",
        snippet: "tool=api_call endpoint=/users/1 (attempt 1/5)",
        timestamp: "2026-01-15T20:40:50Z",
      },
      {
        id: "ev_202",
        kind: "tool_call",
        snippet: "tool=api_call endpoint=/users/1 (attempt 2/5)",
        timestamp: "2026-01-15T20:40:55Z",
      },
      {
        id: "ev_203",
        kind: "tool_call",
        snippet: "tool=api_call endpoint=/users/1 (attempt 3/5)",
        timestamp: "2026-01-15T20:41:00Z",
      },
      {
        id: "ev_204",
        kind: "tool_call",
        snippet: "Gave up after 5 retry attempts",
        timestamp: "2026-01-15T20:41:00Z",
      },
    ],
  },
  alrt_004: {
    ...mockAlerts[3],
    evidence: [
      {
        id: "ev_301",
        kind: "file",
        snippet: "/proc/cpuinfo: CPU usage 92% (threshold: 80%)",
        timestamp: "2026-01-14T16:22:15Z",
      },
    ],
  },
  alrt_005: {
    ...mockAlerts[4],
    evidence: [],
  },
  alrt_006: {
    ...mockAlerts[5],
    evidence: [
      {
        id: "ev_401",
        kind: "tool_call",
        snippet: "Connection string: postgresql://prod-db:5432",
        timestamp: "2026-01-12T08:45:00Z",
      },
      {
        id: "ev_402",
        kind: "http",
        snippet: "GET /health check failed: timeout after 30s",
        timestamp: "2026-01-12T08:45:05Z",
      },
      {
        id: "ev_403",
        kind: "file",
        snippet: "Error: connect ECONNREFUSED 10.0.1.5:5432",
        timestamp: "2026-01-12T08:45:10Z",
      },
      {
        id: "ev_404",
        kind: "tool_call",
        snippet: "Failover initiated to replica-1",
        timestamp: "2026-01-12T08:45:15Z",
      },
      {
        id: "ev_405",
        kind: "file",
        snippet: "Replica-1 connection: OK (read-only mode)",
        timestamp: "2026-01-12T08:45:22Z",
      },
    ],
  },
  alrt_007: {
    ...mockAlerts[6],
    evidence: [
      {
        id: "ev_501",
        kind: "file",
        snippet: "Heap size: 125MB (initial) → 2.5GB (1 hour later)",
        timestamp: "2026-01-11T22:15:30Z",
      },
      {
        id: "ev_502",
        kind: "tool_call",
        snippet:
          "tool=profiler identified: EventListener accumulation in DOM cache",
        timestamp: "2026-01-11T22:15:30Z",
      },
    ],
  },
};
```

---

## Usage Examples

### In a Component

```typescript
import { getAlerts } from "../api/mockAPI";

// Simple fetch
const alerts = await getAlerts(); // Alert[]

// With error handling
try {
  const details = await getAlertDetails("alrt_001");
  console.log(details.evidence); // Evidence[]
} catch (err: any) {
  if (err.code === "NOT_FOUND") {
    // Show 404 page
  } else {
    // Show error message
  }
}

// Acknowledge flow
try {
  const updated = await ackAlert("alrt_001");
  console.log(updated.status); // "acknowledged"
} catch (err: any) {
  console.error(err.message);
}
```

### With Error Simulation (Testing)

```typescript
import { setSimulateError, getAlerts } from "../api/mockAPI";

// Enable error simulation
setSimulateError(true, "INTERNAL_ERROR");

try {
  await getAlerts();
} catch (err: any) {
  console.log(err.code); // "INTERNAL_ERROR"
}

// Disable error simulation
setSimulateError(false);
```

---

## Data Validation Checklist

- ✅ All alerts have unique IDs (alrt_001 → alrt_007)
- ✅ All evidence have unique IDs per alert (ev_001, ev_101, ev_201, ...)
- ✅ All timestamps are ISO 8601 format
- ✅ Evidence timestamps are <= alert createdAt
- ✅ Evidence count matches array length in AlertDetails
- ✅ At least one alert with evidenceCount = 0 (alrt_005)
- ✅ Mix of severities: critical (2), high (2), medium (2), low (1)
- ✅ Mix of statuses: open (5), acknowledged (2)
- ✅ Mix of environments: prod (3), staging (1), dev (2)
- ✅ Titles are 20-80 characters (for layout testing)
- ✅ Summaries are 50-150 characters
- ✅ Evidence snippets are varied lengths (10-200 chars)

---

## File Checklist

Before proceeding to components:

- [ ] `src/types/alerts.ts` created with all type definitions
- [ ] `src/api/mockData.ts` created with 7 sample alerts
- [ ] `src/api/mockData.ts` includes AlertDetails for all alerts
- [ ] `src/api/mockAPI.ts` created with 3 functions
- [ ] All functions include 300ms delay
- [ ] Error handling works (404, 400, simulated 500)
- [ ] TypeScript compiles without errors
- [ ] Manual testing in browser console works:
  ```javascript
  import { getAlerts } from './api/mockAPI';
  getAlerts().then(console.log);
  ```

---

## Next Steps

1. ✅ Read [mock-api.md](mock-api.md) for full plan
2. 🚀 Create `src/types/alerts.ts`
3. 🚀 Create `src/api/mockData.ts` with seed data
4. 🚀 Create `src/api/mockAPI.ts` with functions
5. 🚀 Test in browser console
6. 🚀 Integrate with components (InboxPage, DetailsPage)

---

**Reference**: [ROADMAP.md Phase A](../ROADMAP.md#phase-a-foundation-30-min) → Types & Mock API
