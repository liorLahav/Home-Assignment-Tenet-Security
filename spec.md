# Alerts Inbox 

## 1. Overview
The Alerts experience allows security analysts to review, filter, and triage alerts, inspect full details including evidence, and acknowledge alerts.  

---

## 2. Goals
- Provide an alerts inbox at `/alerts` with:
  - Structured list/table view
  - Filtering, search, and sorting
  - Explicit loading, error, and empty states
  - **Persistent preferences**: Filters and sorting settings are saved automatically to local storage.
- Provide an alert details view at `/alerts/:id` with:
  - Full alert information and evidence list
  - Acknowledge action for open alerts
  - Graceful handling of unknown IDs
  - Stable back navigation that preserves inbox context via global state.

---

## 3. Non-Goals
- Authentication or authorization
- Real-time updates or polling
- Pagination

---

## 4. Data Contract
The frontend consumes the following types and endpoints without deviation.

### Types
Ref: `src/types/alerts.ts`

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

## 6. Routing & State Management

### Global State (Zustand + LocalStorage)
Inbox view state is managed via a global Zustand store and persisted to `localStorage` to allow refresh-safe navigation and context preservation without polluting the URL.

**Persisted State:**
- `severity`: multi-value array
- `status`: `all | open | acknowledged`
- `q`: search query string
- `sort`: `createdAt | severity`
- `order`: `asc | desc`

**Rationale:**
- Keeps the URL clean (`/alerts`) while maintaining user context.
- Allows users to navigate deep into details and back without losing their place.
- Persists preferences across sessions / browsing contexts.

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
- Severity: multi-select (checkboxes/pills)
- Status: **Tabs** for All | Open | Ack'd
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
  - kind (with specific icon and color)
  - timestamp
  - snippet (formatted code block)
- Visual Distinction:
  - `tool_call`: Terminal icon, distinctive color
  - `http`: Globe icon, distinctive color
  - `file`: File icon, distinctive color
- Empty evidence list renders an explicit empty state

#### Acknowledge Action
- Available only when status is `open`
- When status is `acknowledged`, the action is visibly disabled
- **Loading State with Redirect**:
  - On click: button shows loading spinner.
  - On success:
    1. Toast notification appears: "Alert {id} acknowledged".
    2. User is redirected to `/alerts` inbox.
  - On failure: toast error message appears, user remains on page to retry.

#### Navigation
- Back navigation returns to inbox.
- Inbox state (filters/sort) is preserved via global store.

#### Edge Cases
- Unknown or missing ID renders a 404-style message with a link back to inbox
- Refresh on details route preserves behavior
- Evidence list may be empty

---

## 8. Technical Approach

### Architecture
- Route-level pages:
  - `InboxPage`
  - `DetailsPage`
- Shared components:
  - `AlertsList` (Card based)
  - `FiltersBar`
  - `EvidenceList`
  - `AcknowledgeButton`
  - `LoadingState` / `ErrorState` / `EmptyState`

### Data Layer
- API abstraction:
  - `getAlerts`
  - `getAlertDetails(id)`
  - `acknowledgeAlert(id)`

### State & Data Flow
- Request state (loading/error/retry) handled via custom hooks (`useAlerts`, `useAlertDetails`).
- Inbox filters/sort/search managed by **Zustand Store** (`useAlertsStore`).
- Filter/sort/search logic implemented as pure functions for testability.

### UI/UX Enhancements
- **Global Persistence**: Users don't lose context when refreshing or navigating.
- **Loaders**: Consistent `Loader2` spinner.
- **Toast Notifications**: `sonner` library used for action feedback (acknowledgment success/error).

---

## 9. UI States Per Route

### `/alerts` – Inbox States

| State | Condition | Rendering | User Action |
|-------|-----------|-----------|-------------|
| **Loading** | Initial fetch or filter applied | `LoadingState` component: animated spinner + "Loading alerts..." message | None; await completion |
| **Success** | Alerts fetched and available | Populated list | Interact: filter, search, sort, click card |
| **Empty** | Success but no alerts match current filters | "No alerts match your filters" message with option to clear filters | Clear filters or modify search |
| **Error** | Network/API error | Error message + **Retry** button | Click retry or modify filters |

### `/alerts/:id` – Details States

| State | Condition | Rendering | User Action |
|-------|-----------|-----------|-------------|
| **Loading** | Fetching alert details by ID | `LoadingState` component: animated spinner + "Loading alert details..." | None; await completion |
| **Success** | Alert details and evidence fetched | Full alert info + evidence list + acknowledge button (if open) | Review, acknowledge (if open), navigate back |
| **Not Found** | Alert ID does not exist (404) | 404-style message: "Alert not found" + link back to inbox | Click back to inbox |
| **Error** | Network/API failure | Error message + **Retry** button | Click retry or navigate back |

---

## 10. Component Architecture

### Page Components
- **`InboxPage`** (`/alerts`): Subscribes to `useAlertsStore` for filter state. Fetches data via `useAlerts`.
- **`DetailsPage`** (`/alerts/:id`): Fetches alert by ID via `useAlertDetails`. Handles acknowledge action (call API -> Toast -> Redirect).

### Shared Components
- **`AlertsList`**: Renders list of Alert Cards.
- **`FiltersBar`**: Controlled component receiving state from `InboxPage` (via store).
- **`AcknowledgeButton`**: Receives `onAcknowledge` callback. Shows loading state when `isLoading` prop is true.

### Data Layer
```typescript
// API functions (mocked)
async getAlerts(filters?: { severity?: string[]; status?: string; q?: string }): Promise<Alert[]>
async getAlertDetails(id: string): Promise<AlertDetails | 404>
async ackAlert(id: string): Promise<Alert | error>

// Pure utility functions (testable)
filterAndSearchAlerts(alerts: Alert[], filters: FilterState): Alert[]
sortAlerts(alerts: Alert[], sortKey: 'createdAt' | 'severity', order: 'asc' | 'desc'): Alert[]
```

---

## 11. Testing Strategy

### Scope
- **Unit tests only** using Jest + React Testing Library
- **Behavioral focus**: Test what users experience, not implementation

### Test Categories

#### Test 1: Inbox Filtering & Search (AND Logic)
**Setup**: 5 sample alerts with mixed severities, statuses, agents  
**Assert**:
- Only alerts with (severity = high OR critical) AND (status = open) AND (title or agentName contains "deploy") render

#### Test 2: Sorting & Active Sort Indicator
**Setup**: Multiple alerts with different `createdAt` and `severity` values  
**Assert**:
- Alerts reorder correctly
- Severity order respected: low < medium < high < critical

#### Test 3: Acknowledge Logic
**Setup**: Alert with status `open`  
**Assert**:
- Loading spinner visible during request
- Toast appears on success
- Redirect occurs (mocked navigation)

---

## 12. Assumptions & Trade-offs

| Assumption | Rationale |
|-----------|-----------|
| **Non-optimistic acknowledge** | Ensures status always reflects server truth; redirect flow confirms action completion clearly to user. |
| **Global Store for state** | Cleaner URL, persist preferences across sessions. |
| **Mocked API with static data** | No backend dependency; focus on UI behavior. |
| **Severity order fixed** | Security context: critical > high > medium > low. |
| **No pagination** | Small dataset; all alerts fit in one view. |
