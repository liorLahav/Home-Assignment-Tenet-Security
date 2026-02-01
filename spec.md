# Alerts Inbox 

## 1. Overview
The Alerts experience allows security analysts to review, filter, and triage alerts, inspect full details including evidence, and acknowledge alerts.  


---

## 2. Goals
- Provide an alerts inbox at `/alerts` with:
  - Structured list/table view
  - Filtering, search, and sorting
  - Explicit loading, error, and empty states
- Provide an alert details view at `/alerts/:id` with:
  - Full alert information and evidence list
  - Acknowledge action for open alerts
  - Graceful handling of unknown IDs
  - Stable back navigation that preserves inbox context

---

## 3. Non-Goals
- Authentication or authorization
- Real-time updates or polling
- Pagination

---

## 4. Data Contract
The frontend consumes the following types and endpoints without deviation.

### Types
- `Severity`: `"low" | "medium" | "high" | "critical"`
- `AlertStatus`: `"open" | "acknowledged"`

- `Alert`
  - `id: string`
  - `title: string`
  - `severity: Severity`
  - `status: AlertStatus`
  - `createdAt: string` (ISO)
  - `actor: { agentName: string; environment: "dev" | "staging" | "prod" }`
  - `summary: string`
  - `evidenceCount: number`

- `Evidence`
  - `id: string`
  - `kind: "tool_call" | "http" | "file"`
  - `snippet: string`
  - `timestamp: string` (ISO)

- `AlertDetails = Alert & { evidence: Evidence[] }`

### Endpoints
- `GET /alerts → Alert[]`
- `GET /alerts/:id → AlertDetails`
- `POST /alerts/:id/ack → Alert`

---

## 5. Product Principles
- No misleading UI: if something looks clickable, it must perform an action
- Disabled actions are visually distinct and non-interactive
- All user-visible states are explicit and intentional
- Behavior is consistent across routes and refreshes

---

## 6. Routing & URL State

### Inbox State in URL
Inbox view state is encoded in query parameters to allow refresh-safe navigation and context preservation.

Supported params:
- `severity`: multi-value (`?severity=high&severity=critical`)
- `status`: `all | open | acknowledged` (default: `all`)
- `q`: search query (default: empty)
- `sort`: `createdAt | severity` (default: `createdAt`)
- `order`: `asc | desc` (default: `desc`)

Rationale: query params provide a single source of truth for the inbox view and ensure correct behavior when navigating back from details.

---

## 7. Route Specifications

### 7.1 `/alerts` – Alerts Inbox

#### Display
Render a list of **Cards** with the following content per card:
- **Severity Strip**: Visual indicator of severity on the left edge.
- **Header**: Title and Relative Time (`createdAt`, formatted).
- **Body**: Summary text (truncated).
- **Footer**: Metadata badges for Severity, Status, Agent, and Environment.

Additional elements:
- **Filters Bar**:
  - **Search Input**: Full width (top row).
  - **Severity Filters**:
    - Mobile: Split into two rows (Low/Medium, High/Critical).
    - Desktop: Single row alignment.
  - **Sorting Controls**: Custom styled dropdown (replacing native browser select) for "Sort By" and toggle button for "Order".
  - **Clear Button**:
    - Mobile: Large, full-width button on a dedicated bottom row.
    - Desktop: Inline with sorting controls.

#### Visual Theme
- **Cyber Security Theme**:
  - Dark Mode: **Soft Dark Slate** (`#0f172a`) background to reduce eye strain.
  - Cards: Slightly lighter slate (`#1e293b`) for depth and separation.
  - Neon Accents: Neon green for active states and primary actions.
  - Text: High contrast white (`#f8fafc`) for readability.

#### Filtering
- Severity: multi-select
- Status: open / acknowledged / all
- Filters combine using AND logic across groups

#### Search
- Case-insensitive substring match over:
  - `title`
  - `actor.agentName`

#### Sorting
- Default: newest first (`createdAt desc`)
- User-selectable sort:
  - `createdAt`
  - `severity`
- **Severity sorting**: supported (Low < Medium < High < Critical)
- Active sort is visually indicated
`low < medium < high < critical`

#### Required UI States
- Loading: placeholder rows or skeleton
- Error: message with retry action
- Empty: "No alerts match your filters"

#### Edge Cases
- `evidenceCount = 0` renders explicitly as `0`
- Long titles/summaries do not break layout
- Unexpected missing optional data does not crash rendering

---

### 7.2 `/alerts/:id` – Alert Details

#### Display
Fetch alert details by ID and render:
- title, severity, status
- summary
- actor name + environment
- createdAt (formatted)
- evidence list

#### Evidence Rendering
- Each evidence item shows:
  - kind
  - timestamp
  - snippet
- Empty evidence list renders an explicit empty state

#### Acknowledge Action
- Available only when status is `open`
- When status is `acknowledged`, the action is visibly disabled
- Non-optimistic update:
  - show loading state on click
  - update status on success
  - surface error if request fails

#### Navigation
- Back navigation returns to inbox with preserved query params

#### Edge Cases
- Unknown or missing ID renders a 404-style message with a link back to inbox
- Refresh on details route preserves behavior
- Evidence list may be empty

---

## 8. Technical Approach

### Architecture
- Route-level pages:
  - `AlertsInboxPage`
  - `AlertDetailsPage`
- Shared components:
  - `AlertsTable`
  - `FiltersBar`
  - `EvidenceList`
  - `AcknowledgeButton`

### Data Layer
- API abstraction:
  - `getAlerts`
  - `getAlertDetails(id)`
  - `ackAlert(id)`

### State & Data Flow
- Request state (loading/error/retry) handled via a query layer
- Inbox filters/sort/search derived from URL query params
- Filter/sort/search implemented as pure functions to remain testable

Decision:
- Use a query-caching approach (e.g., React Query) for predictable async behavior and retries.

---

## 9. UI States Per Route

### `/alerts` – Inbox States

| State | Condition | Rendering | User Action |
|-------|-----------|-----------|-------------|
| **Loading** | Initial fetch or filter applied | Skeleton placeholder rows | None; await completion |
| **Success** | Alerts fetched and available | Populated table with sortable headers | Interact: filter, search, sort, click row |
| **Empty** | Success but no alerts match current filters | "No alerts match your filters" message with option to clear filters | Clear filters or modify search |
| **Error** | Network/API error | Error message + **Retry** button | Click retry or modify filters |

### `/alerts/:id` – Details States

| State | Condition | Rendering | User Action |
|-------|-----------|-----------|-------------|
| **Loading** | Fetching alert details by ID | Skeleton placeholders for title, summary, evidence list | None; await completion |
| **Success** | Alert details and evidence fetched | Full alert info + evidence list + acknowledge button (if open) | Review, acknowledge (if open), navigate back |
| **Not Found** | Alert ID does not exist (404) | 404-style message: "Alert not found" + link back to inbox | Click back to inbox |
| **Error** | Network/API failure | Error message + **Retry** button | Click retry or navigate back |

---

## 10. Component Architecture

### Page Components
- **`InboxPage`** (`/alerts`): Owns filter state, manages query params, delegates to `AlertsTable` and `FiltersBar`
- **`DetailsPage`** (`/alerts/:id`): Fetches alert by ID, displays full details, manages acknowledge flow, handles 404

### Shared Components
- **`AlertsTable`**: Renders sortable, filterable table from alert data; no state responsibility
- **`FiltersBar`**: Multi-select severity dropdown, status radio buttons, search input; passes changes to parent
- **`EvidenceList`**: Renders evidence items (kind, timestamp, snippet); handles empty state
- **`AcknowledgeButton`**: Non-optimistic flow (loading → success/error); disabled when status !== "open"

### Data Layer
```typescript
// API functions (mocked)
async getAlerts(filters?: { severity?: string[]; status?: string; q?: string }): Promise<Alert[]>
async getAlertDetails(id: string): Promise<AlertDetails | 404>
async ackAlert(id: string): Promise<Alert | error>

// Pure utility functions (testable)
filterAndSearchAlerts(alerts: Alert[], filters: FilterState): Alert[]
sortAlerts(alerts: Alert[], sortKey: 'createdAt' | 'severity', order: 'asc' | 'desc'): Alert[]
matchesSeverityOrder(sev: Severity): number // for sorting
```

---

## 11. Testing Strategy

### Scope
- **Unit tests only** using Jest + React Testing Library
- **Behavioral focus**: Test what users experience, not implementation
- **Avoid snapshots**: Assert on DOM behavior and state changes

### Test Categories (Exactly 3 Tests Required)

#### Test 1: Inbox Filtering & Search (AND Logic)
**Setup**: 5 sample alerts with mixed severities, statuses, agents  
**Scenario**: 
- Apply severity filter: `high, critical` → status filter: `open` → search: `deploy`
**Assert**:
- Only alerts with (severity = high OR critical) AND (status = open) AND (title or agentName contains "deploy") render
- Validates: AND logic across groups, case-insensitive search, multiple severity selection

**Example**:
```typescript
it('combines severity, status, and search filters with AND logic', () => {
  render(<InboxPage />);
  // Apply filters
  // Assert only matching alert renders
});
```

#### Test 2: Sorting & Active Sort Indicator
**Setup**: Multiple alerts with different `createdAt` and `severity` values  
**Scenario**:
- Default sort: newest first (createdAt desc)
- Click severity column header → alerts sort by severity (low → high)
- Visual indicator (arrow/highlight) shows active sort
**Assert**:
- Alerts reorder correctly
- Active sort column is visually distinguished
- Severity order respected: low < medium < high < critical

#### Test 3: Acknowledge Action State Transition
**Setup**: Alert with status `open`  
**Scenario**:
1. User clicks Acknowledge button
2. Loading state visible
3. API returns success (status → "acknowledged")
4. Button becomes disabled
**Assert**:
- Loading spinner visible during request
- Status updated in UI
- Button disabled and visually distinct
- Handles error: shows error message, button remains clickable for retry

---

## 12. Query Param Schema & Examples

### Inbox Query Parameters
| Param | Type | Values | Default | Example |
|-------|------|--------|---------|---------|
| `severity` | multi-value | low, medium, high, critical | (all) | `?severity=high&severity=critical` |
| `status` | single | all, open, acknowledged | all | `?status=open` |
| `q` | string | any | (empty) | `?q=deploy` |
| `sort` | single | createdAt, severity | createdAt | `?sort=severity` |
| `order` | single | asc, desc | desc | `?order=asc` |

### Example URLs
- **All open critical/high alerts, newest first**: `/alerts?severity=critical&severity=high&status=open&order=desc`
- **Search with filter**: `/alerts?q=agent&severity=medium`
- **Sort by severity**: `/alerts?sort=severity&order=asc`
- **Unfiltered (default)**: `/alerts` (all alerts, newest first)

### Navigation Example
User on details page (`/alerts/alrt_001?severity=high&status=open`) clicks back → returns to `/alerts?severity=high&status=open` with filters preserved

---

## 13. Filter Logic (AND Semantics)

Pseudo-code for combined filters:
```typescript
const filtered = alerts.filter(alert =>
  // Severity group: match if selected severity included OR no severities selected
  (selectedSeverities.length === 0 || selectedSeverities.includes(alert.severity)) &&
  // Status group: match if status selected OR status = "all"
  (statusFilter === "all" || statusFilter === alert.status) &&
  // Search group: match if search query in title or agentName (case-insensitive)
  (searchQuery === "" || 
    alert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    alert.actor.agentName.toLowerCase().includes(searchQuery.toLowerCase()))
);
```

---

## 14. Assumptions & Trade-offs

| Assumption | Rationale |
|-----------|-----------|
| **Non-optimistic acknowledge** | Ensures status always reflects server truth; simpler logic; better for critical actions |
| **Query params for state** | Enables bookmarkable URLs, safe refresh, browser back button works correctly |
| **Mocked API with static data** | No backend dependency; focus on UI behavior; simulate loading/error states deterministically |
| **Severity order fixed** | Security context: critical > high > medium > low; no user customization needed |
| **No pagination** | Small dataset; all alerts fit in one view; simpler UX |
| **Evidence list never paginated** | Evidence count is typically small; better UX to show all |

---

## 15. Acceptance Criteria

Your implementation is done when:

1. ✅ Inbox displays table with: Severity, Title, Status, Agent, Environment, Created time
2. ✅ Filters combine with AND logic; search is case-insensitive
3. ✅ Sorting works; active sort visually indicated; severity order respected
4. ✅ Loading, error (with retry), empty states all functional
5. ✅ Details page loads by ID; handles unknown IDs gracefully (404 message + back link)
6. ✅ Acknowledge button works when open; disabled when acknowledged
7. ✅ Back from details preserves inbox filters/sort via query params
8. ✅ No dead or misleading clickable elements
9. ✅ Code is typed (no `any`), readable, minimal duplication
10. ✅ 2–3 meaningful Jest + React Testing Library tests pass

