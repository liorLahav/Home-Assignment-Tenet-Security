# Alerts Inbox UI – Project Setup & Initialization

**Status**: Ready for Implementation  
**Date**: 2026-02-01  
**Reference**: [spec.md](../../spec.md) | [constitution.md](../memory/constitution.md)

---

## Phase 1: Project Structure

### Directory Layout
```
src/
├── types/
│   └── alerts.ts              # Type definitions (Severity, Alert, Evidence, AlertDetails)
├── api/
│   ├── mockData.ts            # Static alert data (seed)
│   └── mockAPI.ts             # API functions (getAlerts, getAlertDetails, ackAlert)
├── pages/
│   ├── InboxPage.tsx          # /alerts route
│   └── DetailsPage.tsx        # /alerts/:id route
├── components/
│   ├── AlertsTable.tsx        # Reusable table component
│   ├── FiltersBar.tsx         # Filter controls (severity, status, search)
│   ├── EvidenceList.tsx       # Evidence list display
│   ├── AcknowledgeButton.tsx  # Acknowledge action with loading state
│   └── StateMessages.tsx      # Loading, error, empty, not-found displays
├── hooks/
│   ├── useAlerts.ts           # Hook for inbox data fetching + filtering
│   └── useAlertDetails.ts     # Hook for details page data fetching
├── utils/
│   ├── filterAndSearch.ts     # Pure filter/search logic (testable)
│   ├── sortAlerts.ts          # Pure sorting logic with severity order
│   └── dateFormat.ts          # Date formatting utility
├── App.tsx                    # Router configuration
├── App.css                    # Global styles (Tailwind)
├── main.tsx                   # Entry point
└── __tests__/
    ├── filterAndSearch.test.ts       # Test 1: Filtering & search logic
    ├── sorting.test.ts               # Test 2: Sorting & active sort indicator
    └── acknowledgeFlow.test.ts       # Test 3: Acknowledge state transitions
```

---

## Phase 2: Type Definitions

### File: `src/types/alerts.ts`

```typescript
// Severity levels (order: low < medium < high < critical)
export type Severity = "low" | "medium" | "high" | "critical";

// Alert status
export type AlertStatus = "open" | "acknowledged";

// Environment
export type Environment = "dev" | "staging" | "prod";

// Evidence kind
export type EvidenceKind = "tool_call" | "http" | "file";

// Base alert (returned from GET /alerts)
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
  evidenceCount: number; // >= 0
}

// Evidence item (within AlertDetails)
export interface Evidence {
  id: string;
  kind: EvidenceKind;
  snippet: string;
  timestamp: string; // ISO 8601
}

// Full alert with evidence (returned from GET /alerts/:id)
export interface AlertDetails extends Alert {
  evidence: Evidence[];
}

// Filter state for inbox
export interface FilterState {
  severity: Severity[]; // Empty = no filter (all severities)
  status: "all" | "open" | "acknowledged"; // "all" = no filter
  q: string; // Search query
  sort: "createdAt" | "severity";
  order: "asc" | "desc";
}

// API error response
export interface APIError {
  code: string;
  message: string;
}
```

---

## Phase 3: Mock Data

### File: `src/api/mockData.ts`

```typescript
import { Alert, AlertDetails } from "../types/alerts";

// Seed data – exactly as provided in assignment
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
  // Add 2–3 more alerts with various combinations:
  // - mix of severities (low, medium, high, critical)
  // - mix of statuses (open, acknowledged)
  // - mix of environments (dev, staging, prod)
  // - recent and older timestamps
];

export const mockAlertDetails: Record<string, AlertDetails> = {
  alrt_001: {
    id: "alrt_001",
    title: "Agent attempted to access production secrets",
    severity: "critical",
    status: "open",
    createdAt: "2026-01-18T09:12:34Z",
    actor: { agentName: "deploy-agent-02", environment: "prod" },
    summary:
      "The agent attempted to read environment variables matching secret patterns during a deployment workflow.",
    evidenceCount: 3,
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
  // Add other alert details...
};
```

---

## Phase 4: Mock API Layer

### File: `src/api/mockAPI.ts`

```typescript
import { Alert, AlertDetails, FilterState } from "../types/alerts";
import { mockAlerts, mockAlertDetails } from "./mockData";

// Simulate network delay for realistic loading states
const NETWORK_DELAY = 300; // ms

export async function getAlerts(): Promise<Alert[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockAlerts]), NETWORK_DELAY);
  });
}

export async function getAlertDetails(id: string): Promise<AlertDetails> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const details = mockAlertDetails[id];
      if (details) {
        resolve(details);
      } else {
        reject({ code: "NOT_FOUND", message: `Alert ${id} not found` });
      }
    }, NETWORK_DELAY);
  });
}

export async function ackAlert(id: string): Promise<Alert> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const alert = mockAlerts.find((a) => a.id === id);
      if (alert && alert.status === "open") {
        alert.status = "acknowledged";
        resolve({ ...alert });
      } else {
        reject({
          code: "BAD_REQUEST",
          message: "Alert cannot be acknowledged",
        });
      }
    }, NETWORK_DELAY);
  });
}
```

---

## Phase 5: Pure Utility Functions (Testable)

### File: `src/utils/filterAndSearch.ts`

```typescript
import { Alert, FilterState, Severity } from "../types/alerts";

// Pure function: returns index for severity ordering (for sorting)
export function getSeverityOrder(severity: Severity): number {
  const order: Record<Severity, number> = {
    low: 0,
    medium: 1,
    high: 2,
    critical: 3,
  };
  return order[severity];
}

// Pure function: filter and search alerts
export function filterAndSearchAlerts(
  alerts: Alert[],
  filters: FilterState
): Alert[] {
  return alerts.filter((alert) => {
    // Severity filter: if selected, include only matching severities
    if (filters.severity.length > 0) {
      if (!filters.severity.includes(alert.severity)) return false;
    }

    // Status filter: if not "all", filter by status
    if (filters.status !== "all") {
      if (alert.status !== filters.status) return false;
    }

    // Search filter: case-insensitive substring match on title or agentName
    if (filters.q.trim() !== "") {
      const query = filters.q.toLowerCase();
      const matchesTitle = alert.title.toLowerCase().includes(query);
      const matchesAgent = alert.actor.agentName.toLowerCase().includes(query);
      if (!matchesTitle && !matchesAgent) return false;
    }

    return true;
  });
}
```

### File: `src/utils/sortAlerts.ts`

```typescript
import { Alert, FilterState } from "../types/alerts";
import { getSeverityOrder } from "./filterAndSearch";

export function sortAlerts(
  alerts: Alert[],
  sort: FilterState["sort"],
  order: FilterState["order"]
): Alert[] {
  const sorted = [...alerts].sort((a, b) => {
    let comparison = 0;

    if (sort === "createdAt") {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      comparison = timeA - timeB;
    } else if (sort === "severity") {
      const sevA = getSeverityOrder(a.severity);
      const sevB = getSeverityOrder(b.severity);
      comparison = sevA - sevB;
    }

    return order === "desc" ? -comparison : comparison;
  });

  return sorted;
}
```

### File: `src/utils/dateFormat.ts`

```typescript
export function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
```

---

## Phase 6: Router Configuration

### File: `src/App.tsx`

```typescript
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import InboxPage from "./pages/InboxPage";
import DetailsPage from "./pages/DetailsPage";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/alerts" element={<InboxPage />} />
        <Route path="/alerts/:id" element={<DetailsPage />} />
        <Route path="*" element={<Navigate to="/alerts" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

---

## Phase 7: Test Setup

### Test Files to Create

#### `src/__tests__/filterAndSearch.test.ts`
- Import `filterAndSearchAlerts` from utils
- Test 1: AND logic (severity + status + search combined)
- Test 2: Empty results render empty state message
- Sample: 5 alerts with mixed properties

#### `src/__tests__/sorting.test.ts`
- Import `sortAlerts` from utils
- Test 1: Sort by createdAt (default desc)
- Test 2: Sort by severity (low → critical)
- Test 3: Active sort indicator visibility

#### `src/__tests__/acknowledgeFlow.test.ts`
- Integration test with `AcknowledgeButton` + mock API
- Test 1: Button disabled when status = acknowledged
- Test 2: Loading state visible during request
- Test 3: Error handling with retry

---

## Phase 8: Development Checklist

### Before Coding Implementation

- [ ] Review [spec.md](../../spec.md) completely
- [ ] Review [constitution.md](../memory/constitution.md) for principles
- [ ] Set up TypeScript strict mode verification
- [ ] Install project dependencies (already in package.json)
- [ ] Verify mock data matches assignment exactly
- [ ] Create directory structure per Phase 1
- [ ] Create type definitions (Phase 2)
- [ ] Create mock data and API layer (Phase 3–4)
- [ ] Implement pure utility functions (Phase 5)
- [ ] Configure router (Phase 6)
- [ ] Create test files with skeleton setup (Phase 7)

### Dependencies Already Available
```json
{
  "react": "^19.2.0",
  "react-router-dom": "^7.13.0",
  "tailwindcss": "^4.1.18",
  "@tailwindcss/vite": "^4.1.18",
  "shadcn/ui": "^0.x.x",
  "lucide-react": "^0.563.0",
  "typescript": "~5.9.3",
  "jest": "[configured]",
  "@testing-library/react": "[configured]"
}
```

### No Additional Dependencies Needed
Per constitution principle IV (Minimal Dependencies), all required functionality can be implemented with existing stack.

---

## Phase 9: Implementation Order (Spec-Driven)

1. **Types & Data** (Phase 2–4)
   - Define all types strictly (no `any`)
   - Create seed data matching assignment
   - Create mock API with simulated delays

2. **Utilities** (Phase 5)
   - Implement pure functions first (testable, no dependencies)
   - Write tests for utilities before UI

3. **Router** (Phase 6)
   - Configure routes
   - Verify navigation works

4. **Components & Pages** (Build to spec)
   - InboxPage: manage filter state, render AlertsTable + FiltersBar
   - DetailsPage: fetch by ID, render details, handle 404
   - AlertsTable: sortable, clickable rows
   - FiltersBar: severity multi-select, status dropdown, search input
   - StateMessages: loading, error, empty, not-found components
   - AcknowledgeButton: non-optimistic flow, loading state, error handling

5. **Tests** (Phase 7)
   - Write 3 behavioral tests
   - Validate against spec acceptance criteria

---

## Phase 10: Acceptance Criteria Mapping

| Spec Section | Implementation File | Test Coverage |
|--------------|-------------------|----------------|
| Filtering (AND logic) | `filterAndSearch.ts` | Test 1 ✅ |
| Sorting & severity order | `sortAlerts.ts` | Test 2 ✅ |
| Loading states | `components/StateMessages.tsx` | All tests |
| Error with retry | `pages/InboxPage.tsx`, `DetailsPage.tsx` | All tests |
| Empty state | `components/StateMessages.tsx` | Test 1 ✅ |
| Acknowledge flow | `components/AcknowledgeButton.tsx` | Test 3 ✅ |
| Not found (404) | `pages/DetailsPage.tsx` | Test 3 variant |
| Navigation preservation | Router state (query params) | Manual ✓ |
| Strict typing | All `.ts` files | Lint + compile |
| No `any` types | TypeScript strict mode | CI check |

---

## Phase 11: Development Workflow

### Local Development
```bash
# Install and start dev server
npm install
npm run dev

# Run tests during development
npm test -- --watch

# Lint before commit
npm run lint

# Build for production
npm run build
```

### Quick Reference: Query Params

When navigating from Details back to Inbox, use:
```typescript
const queryParams = new URLSearchParams({
  severity: filters.severity.join("&severity="),
  status: filters.status,
  q: filters.q,
  sort: filters.sort,
  order: filters.order,
});
navigate(`/alerts?${queryParams.toString()}`);
```

---

## Next Steps

1. **Review**: Confirm this setup aligns with your implementation plan
2. **Setup**: Create directory structure and type definitions
3. **Implement**: Follow Phase 9 order (types → utilities → tests → components)
4. **Validate**: Run each acceptance criterion as you build
5. **Test**: Write 3 behavioral tests (Phase 7)
6. **Review**: Check against spec.md before marking complete

---

**Setup Created**: 2026-02-01  
**Status**: ✅ Ready for Implementation  
**Next Document**: Implementation plan (or begin coding)
