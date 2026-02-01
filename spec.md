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
Render a table/list with the following columns:
- Severity
- Title
- Status
- Agent (`actor.agentName`)
- Environment (`actor.environment`)
- Created time (`createdAt`, formatted)

Additional elements:
- Summary preview
- Evidence count indicator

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
- Active sort is visually indicated

Severity ordering:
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

## 9. Testing Strategy
Focus on high-signal tests that validate core behavior:

1. Inbox filter/search/sort logic
   - AND logic
   - case-insensitive search
   - severity ordering

2. Details route unknown ID
   - renders 404-style state with navigation back to inbox

3. Acknowledge action
   - updates status and disables action appropriately

---

## 10. Assumptions
- API responses are mocked but emulate loading and error paths
- All timestamps are ISO strings and formatted in the UI
- Severity ordering is fixed and explicit
- URL query params are the source of truth for inbox state
