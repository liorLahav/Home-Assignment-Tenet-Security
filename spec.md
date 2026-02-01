# Alerts Inbox 

## 1. Overview
The Alerts experience allows security analysts to review, filter, and triage alerts, inspect full details including evidence, and acknowledge alerts.  

---

## 2. Goals
- Provide an alerts inbox at `/alerts` with:
  - Structured list/table view
  - Filtering, search, and sorting
  - **Pagination**: Client-side pagination (10 items/page).
  - Explicit loading, error, and empty states
  - **Persistent preferences**: Filters, sorting, and pagination settings are managed via URL query parameters for deep linking.
- Provide an alert details view at `/alerts/:id` with:
  - Full alert information and evidence list
  - Acknowledge action for open alerts
  - Graceful handling of unknown IDs
  - Stable back navigation that preserves inbox context via URL state.

---

## 3. Non-Goals
- Authentication or authorization
- Real-time updates or polling

---

## 4. Data Contract
The frontend consumes the following types and endpoints without deviation.

### Types
Ref: `src/types/alerts.ts`, `src/api/interface.ts`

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

### Global State (URL Query Params)
Inbox view state is managed via **URL Query Parameters** to allow deep linking, history navigation, and shareable views.

**Persisted State (in URL):**
- `severity`: repeated param (e.g. `?severity=high&severity=critical`)
- `status`: `all | open | acknowledged`
- `status`: `all | open | acknowledged`
- `q`: search query string
- `sort`: `createdAt | severity`
- `order`: `asc | desc`
- `page`: current page number (default 1)

**Rationale:**
- **Deep Linking**: Users can bookmark or share specific views.
- **History Support**: Browser back/forward buttons work naturally.
- **Single Source of Truth**: The URL determines what is rendered.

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
- Visual Distinction (Semantic Coloring):
  - `tool_call`: Indigo (Technical/System)
  - `http`: Emerald (Network)
  - `file`: Amber (Asset)
  - `log-entry`: Slate
  - `metric`: Cyan
  - `certificate-info`: Pink
  - ...and specific colors for all 12 supported kinds.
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

#### Navigation & Back Button Interaction
- **Standard State**: Top-left "Back to Alerts" button allows returning to the inbox.
- **Not Found State**: If the alert is not found (404), the top-left button is **hidden** to avoid redundancy. The user is presented with a specific "Alert Not Found" message and a centered "Back to Alerts" action button.
- Inbox state (filters/sort) is preserved via global store.

#### Edge Cases
- **Unknown ID**: Renders specific "Alert Not Found" message (differentiated from generic 404).
- **Refresh**: Preserves behavior.
- **Empty Evidence**: Renders empty state.

---

### 7.3 `/alerts/:id` - Bonus: Draft Suppression Rule
A form located below the evidence list allows analysts to draft a suppression rule based on the current alert.

#### Form Fields
| Field | Validation | Pre-fill Behavior |
|-------|------------|-------------------|
| `ruleName` | Required, 3–40 chars | Empty |
| `match.environment` | Required: `dev \| staging \| prod` | `alert.actor.environment` |
| `match.agentName` | Optional string | `alert.actor.agentName` |
| `match.severityAtMost` | Required (Severity) | `alert.severity` |
| `match.titleContains` | Optional string | Empty |
| `expiresInDays` | Required int, 1–90 | `30` |

#### Behavior
- **Inline Validation**: Errors appear below invalid fields as the user types/blurs.
- **Rule Preview**: A JSON code block updates in real-time to show the constructed rule object.
- **Submit Action**: Since no backend exists for rules, "Creating" the rule triggers a success toast ("Rule simulated") and logs the JSON to the console.

#### UI Structure
- **Container**: Collapsible Card (Accordion style) to save space.
  - **Collapsed**: Shows Header "Draft Suppression Rule".
  - **Expanded**: Shows full form.
- **Header**: "Draft Suppression Rule" with toggle chevron.
- **Layout**: Grid layout for fields.
- **Severity Dropdown**: Simplified labels (e.g., "High") without internal rank numbers.
- **Validation State**: Submit button disabled if form is invalid.

---

### 7.4 `*` – General 404 Page

#### Display
- Renders a generic "Page Not Found" message.
- Provides a link back to `/alerts`.
- Distinguishable from "Alert Not Found" (which is specific to valid routes with invalid IDs).

---

## 8. Technical Approach

### Architecture
- Route-level pages:
  - `InboxPage`
  - `DetailsPage`
  - `NotFoundPage` (Generic 404)
- Shared components:
  - `AlertsList` (Card based)
  - `FiltersBar`
  - `EvidenceList`
  - `AcknowledgeButton`
  - `LoadingState` / `ErrorState` / `EmptyState` / `NotFoundState`

### Data Layer
- API abstraction:
  - `getAlerts`
  - `getAlertDetails(id)`
  - `acknowledgeAlert(id)`

### State & Data Flow
- Request state (loading/error/retry) handled via custom hooks (`useAlerts`, `useAlertDetails`).
- Inbox filters/sort/search/pagination managed by **URL Query Parameters** via `useQueryFilters`.
- Filter/sort/search logic implemented as pure functions for testability.

### UI/UX Enhancements
- **Global Persistence**: Users don't lose context when refreshing or navigating.
- **Loaders**: Consistent `Loader2` spinner.
- **Toast Notifications**: `sonner` library used for action feedback (acknowledgment success/error).
- **Contextual 404s**: User gets specific feedback on *why* they are seeing an error (Bad ID vs Bad URL).
- **Centralized Styling Config**:
  - `SEVERITY_CONFIG` and `STATUS_CONFIG` in `src/utils/alerts.ts` acts as the single source of truth for all metadata styling (badges, strips, icons).
  - Ensures consistency between `FiltersBar`, `AlertsList`, and `DetailsPage`.
- **Reusable Badge Components**:
  - `SeverityBadge` and `StatusBadge` encapsulate rendering logic, reducing duplication.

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
| **Not Found** | Alert ID does not exist (404) | 404-style message: "Alert not found" + link back to inbox. **Top back button hidden.** | Click back to inbox |
| **Error** | Network/API failure | Error message + **Retry** button | Click retry or navigate back |

---

## 10. Component Architecture

### Page Components
- **`InboxPage`** (`/alerts`): Uses `useQueryFilters` for URL-synced state. Fetches data via `useAlerts`.
- **`DetailsPage`** (`/alerts/:id`): Fetches alert by ID via `useAlertDetails`. Handles acknowledge action (call API -> Toast -> Redirect). Manages Conditional UI for 404s.

### Shared Components
- **`AlertsList`**: Renders list of Alert Cards.
- **`FiltersBar`**: Controlled component receiving state from `InboxPage`.
- **`AcknowledgeButton`**: Receives `onAcknowledge` callback. Shows loading state when `isLoading` prop is true.
- **`NotFoundState`**: Reusable component for both generic and specific 404s.
- **`Badges`**: `SeverityBadge` and `StatusBadge` for consistent metadata display.

### Data Layer
```typescript
// API functions (mocked)
async getAlerts(filters?: { severity?: string[]; status?: string; q?: string }): Promise<Alert[]>
async getAlertDetails(id: string): Promise<AlertDetails | 404>
async ackAlert(id: string): Promise<Alert | error>
```
