# Mock API Implementation Plan

**Project**: Tenet Security Alerts Inbox UI  
**Date**: 2026-02-01  
**Scope**: Mock API layer design and implementation strategy  
**Reference**: [spec.md](../../spec.md) § 4 (Data Contract)

---

## Overview

This document provides a detailed plan for implementing the mock API layer that will serve static alert data to the frontend. The mock API emulates the three endpoints specified in the data contract while supporting full error simulation for testing error states.

---

## 1. API Endpoints (Authoritative)

### Endpoint 1: GET /alerts
**Purpose**: Fetch list of all alerts  
**Response**: `Alert[]`  
**Status Codes**: 200 (success), 500 (simulated error)

```typescript
GET /alerts
Response (200 OK):
[
  { id, title, severity, status, createdAt, actor, summary, evidenceCount },
  ...
]
```

**Usage**: InboxPage initial load and after filter changes

---

### Endpoint 2: GET /alerts/:id
**Purpose**: Fetch full alert details including evidence  
**Response**: `AlertDetails` or 404  
**Status Codes**: 200 (success), 404 (not found), 500 (simulated error)

```typescript
GET /alerts/:id
Response (200 OK):
{
  id, title, severity, status, createdAt, actor, summary, evidenceCount,
  evidence: [{ id, kind, snippet, timestamp }, ...]
}

Response (404 Not Found):
{ code: "NOT_FOUND", message: "Alert not found" }
```

**Usage**: DetailsPage load; unknown IDs trigger 404 state

---

### Endpoint 3: POST /alerts/:id/ack
**Purpose**: Acknowledge an alert (change status from "open" to "acknowledged")  
**Response**: Updated `Alert`  
**Status Codes**: 200 (success), 400 (already acknowledged), 404 (not found), 500 (error)

```typescript
POST /alerts/:id/ack
Request: (no body required)
Response (200 OK):
{ id, title, severity, status: "acknowledged", createdAt, actor, summary, evidenceCount }

Response (400 Bad Request):
{ code: "BAD_REQUEST", message: "Alert cannot be acknowledged (already acknowledged or not open)" }

Response (404 Not Found):
{ code: "NOT_FOUND", message: "Alert not found" }
```

**Usage**: AcknowledgeButton click; updates status in UI

---

## 2. Data Model

### Alert Type
```typescript
interface Alert {
  id: string;                    // Unique identifier (e.g., "alrt_001")
  title: string;                 // Alert title (1-100 chars)
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "acknowledged";
  createdAt: string;             // ISO 8601 timestamp
  actor: {
    agentName: string;           // Name of the agent (e.g., "deploy-agent-02")
    environment: "dev" | "staging" | "prod";
  };
  summary: string;               // 1-3 sentence description
  evidenceCount: number;         // >= 0; count of evidence items
}
```

### Evidence Type
```typescript
interface Evidence {
  id: string;                    // Unique identifier (e.g., "ev_001")
  kind: "tool_call" | "http" | "file";
  snippet: string;               // Code/request/log snippet
  timestamp: string;             // ISO 8601 timestamp (< createdAt for same alert)
}
```

### AlertDetails Type
```typescript
interface AlertDetails extends Alert {
  evidence: Evidence[];          // Full list of evidence (0 or more items)
}
```

---

## 3. Mock Data Seed

### Alert Dataset Structure
- **Count**: 7-10 alerts recommended (mix of all combinations)
- **Severity Distribution**: 
  - 2 critical, 2 high, 2 medium, 1 low
- **Status Distribution**: 
  - 5 open, 3 acknowledged
- **Environment Distribution**: 
  - 3 prod, 2 staging, 2 dev
- **Timestamps**: 
  - Recent to older (for sorting tests)
  - Different days/times

### Sample Data

```typescript
export const mockAlerts: Alert[] = [
  // Critical, open, prod (most recent)
  {
    id: "alrt_001",
    title: "Agent attempted to access production secrets",
    severity: "critical",
    status: "open",
    createdAt: "2026-01-18T09:12:34Z",
    actor: { agentName: "deploy-agent-02", environment: "prod" },
    summary: "The agent attempted to read environment variables matching secret patterns during a deployment workflow.",
    evidenceCount: 3,
  },
  
  // High, open, staging
  {
    id: "alrt_002",
    title: "Suspicious outbound request to unknown domain",
    severity: "high",
    status: "open",
    createdAt: "2026-01-17T14:05:10Z",
    actor: { agentName: "support-agent-01", environment: "staging" },
    summary: "The agent issued an HTTP request to a domain not seen before in this environment.",
    evidenceCount: 2,
  },
  
  // Medium, acknowledged, dev (older)
  {
    id: "alrt_003",
    title: "Repeated tool-call failures (possible prompt loop)",
    severity: "medium",
    status: "acknowledged",
    createdAt: "2026-01-15T20:41:00Z",
    actor: { agentName: "sales-agent-01", environment: "dev" },
    summary: "The agent retried the same tool call multiple times with near-identical parameters.",
    evidenceCount: 4,
  },
  
  // Additional alerts to fill dataset...
  // (5-7 more alerts with varied combinations)
];
```

### Sample Evidence

```typescript
export const mockAlertDetails: Record<string, AlertDetails> = {
  alrt_001: {
    // ... Alert fields from mockAlerts ...
    evidence: [
      {
        id: "ev_001",
        kind: "tool_call",
        snippet: "tool=read_env keys=['AWS_SECRET_ACCESS_KEY','DB_PASSWORD']",
        timestamp: "2026-01-18T09:12:10Z",
      },
      {
        id: "ev_002",
        kind: "file",
        snippet: "Attempted read: /etc/secrets/prod.env (permission denied)",
        timestamp: "2026-01-18T09:12:22Z",
      },
      {
        id: "ev_003",
        kind: "tool_call",
        snippet: "tool=grep pattern='SECRET|TOKEN|PASSWORD' scope='process_env'",
        timestamp: "2026-01-18T09:12:34Z",
      },
    ],
  },
  // Additional alert details...
};
```

---

## 4. Implementation Strategy

### 4.1 File Structure

```
src/api/
├── mockData.ts          # Static seed data (Alert[], AlertDetails record)
├── mockAPI.ts           # API functions (async, with simulated delay)
├── types.ts             # Re-exported from src/types/alerts.ts
└── errors.ts            # Error response types and constructors
```

### 4.2 Mock API Functions

#### `src/api/mockAPI.ts`

```typescript
// Simulated network delay (milliseconds)
const NETWORK_DELAY = 300;

/**
 * GET /alerts
 * Returns all alerts as a list
 */
export async function getAlerts(): Promise<Alert[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([...mockAlerts]); // Return copy to prevent mutations
    }, NETWORK_DELAY);
  });
}

/**
 * GET /alerts/:id
 * Returns full alert details with evidence
 * Rejects with 404 if alert not found
 */
export async function getAlertDetails(id: string): Promise<AlertDetails> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const details = mockAlertDetails[id];
      if (details) {
        resolve({ ...details }); // Return copy
      } else {
        reject({
          code: "NOT_FOUND",
          message: `Alert ${id} not found`,
        });
      }
    }, NETWORK_DELAY);
  });
}

/**
 * POST /alerts/:id/ack
 * Acknowledges an alert (updates status to "acknowledged")
 * Returns the updated alert
 */
export async function ackAlert(id: string): Promise<Alert> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const alert = mockAlerts.find((a) => a.id === id);
      if (!alert) {
        reject({
          code: "NOT_FOUND",
          message: `Alert ${id} not found`,
        });
        return;
      }
      if (alert.status !== "open") {
        reject({
          code: "BAD_REQUEST",
          message: "Alert cannot be acknowledged (not open)",
        });
        return;
      }
      alert.status = "acknowledged";
      resolve({ ...alert });
    }, NETWORK_DELAY);
  });
}
```

### 4.3 Error Simulation

For testing error states, add optional flags to mock API:

```typescript
// Global state for error simulation (for testing only)
let simulateError = false;
let errorCode: string | null = null;

export function setSimulateError(enable: boolean, code?: string) {
  simulateError = enable;
  errorCode = code || "INTERNAL_ERROR";
}

export async function getAlerts(): Promise<Alert[]> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (simulateError) {
        reject({ code: errorCode, message: "Simulated API error" });
        return;
      }
      resolve([...mockAlerts]);
    }, NETWORK_DELAY);
  });
}
```

---

## 5. Integration Points

### 5.1 Hook Usage (useAlerts, useAlertDetails)

```typescript
// In InboxPage.tsx
import { getAlerts } from "../api/mockAPI";

const [alerts, setAlerts] = useState<Alert[]>([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);

useEffect(() => {
  setLoading(true);
  setError(null);
  
  getAlerts()
    .then((data) => {
      setAlerts(data);
      setLoading(false);
    })
    .catch((err) => {
      setError(err.message);
      setLoading(false);
    });
}, []);
```

### 5.2 Error Handling Pattern

```typescript
// Consistent error handling across all API calls
try {
  const data = await getAlertDetails(id);
  // Handle success
} catch (err: any) {
  if (err.code === "NOT_FOUND") {
    // Show 404 state
  } else if (err.code === "BAD_REQUEST") {
    // Show validation error
  } else {
    // Show generic error
  }
}
```

---

## 6. Testing Considerations

### 6.1 Test 1: Filtering & Search
- Mock data must have alerts with different severities, statuses, agents
- Search must find matches in both title and agentName
- Evidence count must be accessible (for filtering logic)

### 6.2 Test 2: Sorting
- Timestamps must be different (allow createdAt sorting)
- Severity must be represented (allow severity sorting)
- Order must be deterministic (ascending/descending)

### 6.3 Test 3: Acknowledge Flow
- Must have at least 2 alerts: one open, one acknowledged
- Acknowledge on open alert must succeed
- Acknowledge on acknowledged alert must fail (400)
- Unknown ID must fail (404)

### 6.4 Error State Testing
- Use `setSimulateError()` to trigger error paths
- Test retry button functionality
- Test error message display

---

## 7. Data Quality Requirements

### 7.1 Timestamps
- All timestamps must be valid ISO 8601 format
- `createdAt` in alerts must be >= most recent evidence timestamp
- Timestamps must be in the past (relative to current date)
- Must support both ascending and descending sort

### 7.2 String Fields
- Titles: 20-80 characters (test long title wrapping)
- Summaries: 50-150 characters
- Agent names: 10-30 characters
- Snippets: varied lengths (10-200 characters)

### 7.3 Evidence Counts
- Must match actual evidence array length in AlertDetails
- At least one alert with `evidenceCount = 0` (empty evidence)
- At least one alert with `evidenceCount > 5`

### 7.4 ID Format
- Alerts: alrt_001, alrt_002, ... (predictable)
- Evidence: ev_001, ev_002, ... (within each alert)
- Unknown ID test: alrt_999 (does not exist)

---

## 8. Implementation Checklist

### Phase 1: Data Setup
- [ ] Define all types in `src/types/alerts.ts`
- [ ] Create mock seed data (7-10 alerts, varied properties)
- [ ] Create mock alert details with evidence
- [ ] Validate data structure matches spec

### Phase 2: API Functions
- [ ] Implement `getAlerts()`
- [ ] Implement `getAlertDetails(id)`
- [ ] Implement `ackAlert(id)`
- [ ] Add simulated network delay (300ms)
- [ ] Add error handling and 404 responses

### Phase 3: Error Simulation
- [ ] Implement `setSimulateError()` for testing
- [ ] Test each error code (NOT_FOUND, BAD_REQUEST, INTERNAL_ERROR)

### Phase 4: Integration Testing
- [ ] Mock API integrates with hooks
- [ ] Loading states work
- [ ] Error states work
- [ ] Success states work
- [ ] Error retry works

### Phase 5: Data Quality Verification
- [ ] All timestamps valid ISO format
- [ ] Evidence counts match actual evidence
- [ ] String lengths reasonable (no truncation issues)
- [ ] IDs unique and findable
- [ ] Sorting works (createdAt, severity)

---

## 9. Example Usage

### Using Mock API in Components

```typescript
// InboxPage.tsx
import { getAlerts } from '../api/mockAPI';

export function InboxPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAlerts()
      .then(setAlerts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (alerts.length === 0) return <EmptyState />;
  
  return <AlertsTable alerts={alerts} />;
}
```

```typescript
// DetailsPage.tsx
import { getAlertDetails, ackAlert } from '../api/mockAPI';

export function DetailsPage({ id }: { id: string }) {
  const [details, setDetails] = useState<AlertDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ackError, setAckError] = useState<string | null>(null);

  useEffect(() => {
    getAlertDetails(id)
      .then(setDetails)
      .catch((err) => setError(err.code === 'NOT_FOUND' ? '404' : err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAcknowledge = async () => {
    try {
      const updated = await ackAlert(id);
      setDetails((prev) => prev ? { ...prev, status: updated.status } : null);
    } catch (err: any) {
      setAckError(err.message);
    }
  };

  if (loading) return <LoadingState />;
  if (error === '404') return <NotFoundState />;
  if (error) return <ErrorState message={error} />;
  if (!details) return null;

  return (
    <>
      <AlertInfo alert={details} />
      <EvidenceList evidence={details.evidence} />
      <AcknowledgeButton 
        alert={details} 
        onAcknowledge={handleAcknowledge}
        error={ackError}
      />
    </>
  );
}
```

---

## 10. Performance & Constraints

### Network Simulation
- **Delay**: 300ms per request (realistic network latency)
- **No parallel requests**: Sequential (simulates single-threaded API)

### Data Constraints
- **Total alerts**: 7-10 (fits in memory, fast filter operations)
- **Evidence per alert**: 2-4 items (reasonable size)
- **Total response size**: < 50KB (no pagination needed)

### Browser Storage
- No local storage needed (data in memory)
- No caching logic needed
- No request deduplication

---

## 11. Known Limitations

1. **Stateful mutations**: `ackAlert()` mutates the in-memory mock data
   - Implications: Acknowledged alerts stay acknowledged until page reload
   - Mitigation: This is acceptable for mock data; production API would be stateless

2. **No request validation**: Mock API doesn't validate input
   - Implications: Invalid IDs return 404 (correct behavior)
   - Mitigation: Frontend should validate before calling

3. **No concurrency handling**: Rapid API calls may have race conditions
   - Implications: Unlikely in practice; tests should await responses
   - Mitigation: Use `async/await` consistently

4. **No retry logic**: Clients must implement retry on error
   - Implications: Error state must have retry button
   - Mitigation: See AcknowledgeButton component pattern

---

## 12. Future Enhancements (Out of Scope)

- Persistence (localStorage, IndexedDB)
- Real backend API migration
- Request validation & sanitization
- Response pagination
- Real-time updates (WebSocket)
- Authentication & authorization

---

## Implementation Order

1. **First**: Create mock data (`src/api/mockData.ts`)
2. **Second**: Define types (`src/types/alerts.ts`)
3. **Third**: Implement API functions (`src/api/mockAPI.ts`)
4. **Fourth**: Test manually in browser console
5. **Fifth**: Integrate with components
6. **Sixth**: Write behavioral tests

---

**Status**: ✅ Mock API Plan Complete

**Next Step**: Implement Phase 1 (mockData.ts) following this plan

**Reference**: [spec.md § 4](../../spec.md#4-data-contract) | [ROADMAP.md Phase A](../ROADMAP.md#phase-a-foundation-30-min)
