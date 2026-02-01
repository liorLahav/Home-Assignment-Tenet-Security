# Alerts Screen Implementation Plan

**Phase**: Design & Planning  
**Status**: Planning Complete  
**Reference**: [spec.md](../spec.md)

---

## 1. Technical Context

### Requirements (from spec.md)
- **Inbox Route** (`/alerts`): Table with filtering, search, sorting
- **Details Route** (`/alerts/:id`): Full alert view with evidence + acknowledge action
- **Filtering**: Severity (multi-select), Status (radio), Search (text)
- **Sorting**: createdAt (default), severity (with visual indicator)
- **States**: Loading, Success, Error, Empty, NotFound
- **Navigation**: Query params preserve filter state on back

### Technology Stack
- React 19 + TypeScript
- React Router 7 for navigation
- Tailwind CSS 4 + shadcn/ui for styling
- Lucide React for icons
- Jest + React Testing Library for tests

### API Abstraction ✅ (DONE)
- Mock service: `src/api/mockAlertService.ts`
- Hooks: `useAlerts()`, `useAlertDetails()`
- Mock data: 7 sample alerts

### Data Types ✅ (DONE)
All consolidated in `src/types/alerts.ts`:
- `Alert`, `AlertDetails`, `Evidence`
- `Severity`, `AlertStatus`
- `IAlertService`, `APIError`

---

## 2. Component Architecture

### Page Components (to build)

#### 2.1 InboxPage (`src/pages/InboxPage.tsx`)
**Responsibility**: Owns filter state, manages query params, coordinates data fetch and rendering

**State & Props**:
```typescript
interface InboxPageState {
  severity: string[];      // from query param (multi-value)
  status: 'all' | 'open' | 'acknowledged';  // from query param
  q: string;              // search query
  sort: 'createdAt' | 'severity';
  order: 'asc' | 'desc';
}
```

**Flow**:
1. Parse query params from URL (using `useSearchParams()`)
2. Fetch alerts via `useAlerts()` hook
3. Apply filters + search + sort (pure functions) to derive filtered results
4. Pass filtered data to `AlertsTable`
5. Handle UI state: Loading → Success/Empty/Error

**Events**:
- On filter change: Update URL query params (triggers re-render)
- On row click: Navigate to `/alerts/:id?${queryString}`
- On error retry: Call `refetch()` from useAlerts hook

---

#### 2.2 DetailsPage (`src/pages/DetailsPage.tsx`)
**Responsibility**: Fetch alert by ID, display details, handle acknowledge flow

**Flow**:
1. Extract `:id` from URL params
2. Extract **back params** from query string (e.g., `?severity=high&status=open`)
3. Fetch alert via `useAlertDetails(id)` hook
4. Handle states: Loading → Success/NotFound/Error

**Render**:
- Title, severity, status, summary
- Actor + environment
- createdAt (formatted)
- Evidence list (via `EvidenceList` component)
- Acknowledge button (via `AcknowledgeButton` component)

**Navigation**:
- Back button: Navigate to `/alerts?${backParams}`
- Acknowledge success: Refetch to show updated status

---

### Shared Components (to build)

#### 2.3 AlertsTable (`src/components/AlertsTable.tsx`)
**Props**:
```typescript
interface AlertsTableProps {
  alerts: Alert[];
  loading?: boolean;
  sort: 'createdAt' | 'severity';
  order: 'asc' | 'desc';
  onSortChange: (sort: 'createdAt' | 'severity', order: 'asc' | 'desc') => void;
  onRowClick: (alertId: string) => void;
}
```

**Renders**:
- Table with 6 columns: Severity, Title, Status, Agent, Environment, CreatedAt
- Sortable headers (click → toggle sort column + order)
- Active sort column highlighted with up/down arrow
- Row click → navigate to details
- Loading skeleton rows
- Empty message if `alerts.length === 0`

**Pure**: No state management; all props-driven

---

#### 2.4 FiltersBar (`src/components/FiltersBar.tsx`)
**Props**:
```typescript
interface FiltersBarProps {
  severity: string[];
  status: 'all' | 'open' | 'acknowledged';
  q: string;
  onSeverityChange: (selected: string[]) => void;
  onStatusChange: (status: 'all' | 'open' | 'acknowledged') => void;
  onSearchChange: (query: string) => void;
}
```

**Renders**:
- Severity dropdown (multi-select checkboxes): low, medium, high, critical
- Status radio group: All, Open, Acknowledged
- Search input (text)
- Clear filters button (visible when any filter applied)

**Behavior**:
- On change: Call parent callback → parent updates query params
- Debounce search input (300ms) to avoid excessive URL updates

---

#### 2.5 EvidenceList (`src/components/EvidenceList.tsx`)
**Props**:
```typescript
interface EvidenceListProps {
  evidence: Evidence[];
}
```

**Renders**:
- List of evidence items
- Each item: kind (badge), timestamp, snippet (code block or text)
- Empty state if `evidence.length === 0`

---

#### 2.6 AcknowledgeButton (`src/components/AcknowledgeButton.tsx`)
**Props**:
```typescript
interface AcknowledgeButtonProps {
  alert: Alert;
  onSuccess: () => void;  // triggers refetch
}
```

**Behavior**:
- Disabled if `alert.status !== 'open'`
- On click: Show loading spinner, call `alertService.acknowledgeAlert(id)`, on success call `onSuccess()`
- Handle errors: Show error message, keep button enabled for retry

---

### Utility/Helper Components

#### 2.7 StateMessages (`src/components/StateMessages.tsx`)
**Exports**:
```typescript
export const LoadingState: ({ message?: string }) => JSX.Element
export const ErrorState: ({ message, onRetry }) => JSX.Element
export const EmptyState: ({ message }) => JSX.Element
export const NotFoundState: ({ alertId }) => JSX.Element
```

---

## 3. Pure Functions (Data Logic)

All testable without React; live in `src/utils/alerts.ts`

### 3.1 Filter Function
```typescript
interface FilterState {
  severity: string[];
  status: 'all' | 'open' | 'acknowledged';
  q: string;
}

export function filterAlerts(alerts: Alert[], filters: FilterState): Alert[] {
  return alerts.filter(alert =>
    (filters.severity.length === 0 || filters.severity.includes(alert.severity)) &&
    (filters.status === 'all' || filters.status === alert.status) &&
    (filters.q === '' ||
      alert.title.toLowerCase().includes(filters.q.toLowerCase()) ||
      alert.actor.agentName.toLowerCase().includes(filters.q.toLowerCase()))
  );
}
```

### 3.2 Sort Function
```typescript
type SortKey = 'createdAt' | 'severity';
type SortOrder = 'asc' | 'desc';

export function sortAlerts(
  alerts: Alert[],
  sortKey: SortKey,
  order: SortOrder
): Alert[] {
  const sorted = [...alerts].sort((a, b) => {
    if (sortKey === 'createdAt') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    // sortKey === 'severity'
    return getSeverityRank(a.severity) - getSeverityRank(b.severity);
  });
  return order === 'desc' ? sorted.reverse() : sorted;
}

function getSeverityRank(sev: Severity): number {
  const rank = { low: 0, medium: 1, high: 2, critical: 3 };
  return rank[sev];
}
```

### 3.3 Format Utilities
```typescript
export function formatTimestamp(iso: string): string {
  // e.g., "2 hours ago" or "Feb 1, 2026"
}

export function formatActor(actor: Alert['actor']): string {
  // e.g., "system@prod1" from agentName + environment
}
```

---

## 4. Router Integration

### Current Router Status
- Assumed to exist at `src/router.tsx`
- Need to add routes:

```typescript
{
  path: '/alerts',
  element: <InboxPage />,
},
{
  path: '/alerts/:id',
  element: <DetailsPage />,
},
```

---

## 5. Implementation Checklist

### Phase 1: Page Components
- [ ] **InboxPage**: Parse query params, fetch alerts, render table + filters
- [ ] **DetailsPage**: Fetch by ID, display details, handle 404

### Phase 2: Shared UI Components
- [ ] **AlertsTable**: Render table, sortable headers, onClick handlers
- [ ] **FiltersBar**: Severity dropdown, status radio, search input
- [ ] **EvidenceList**: Render evidence items + empty state
- [ ] **AcknowledgeButton**: Loading state, error handling, disabled state
- [ ] **StateMessages**: Loading, Error, Empty, NotFound components

### Phase 3: Utilities & Helpers
- [ ] **filterAlerts**: Pure filter function with AND logic
- [ ] **sortAlerts**: Pure sort function with severity ordering
- [ ] **formatTimestamp**: Format dates for display
- [ ] **formatActor**: Format actor for display

### Phase 4: Routing
- [ ] Register `/alerts` and `/alerts/:id` routes in router
- [ ] Test back navigation with query params

### Phase 5: Testing
- [ ] **Test 1**: Filter & search with AND logic (3+ filters applied)
- [ ] **Test 2**: Sort with visual indicator (severity order respected)
- [ ] **Test 3**: Acknowledge flow (loading → success, button state changes)

---

## 6. File Structure (Final)

```
src/
├── types/
│   └── alerts.ts                    ✅ (types + service interface)
│
├── api/
│   ├── mockAlertService.ts          ✅ (service implementation)
│   ├── mockData.ts                  ✅ (mock data)
│   └── index.ts                     ✅ (exports)
│
├── hooks/
│   ├── useAlerts.ts                 ✅ (fetch all alerts)
│   ├── useAlertDetails.ts           ✅ (fetch single alert)
│   └── index.ts                     ✅ (exports)
│
├── utils/
│   ├── alerts.ts                    📝 (filter, sort, format functions)
│   └── index.ts                     📝 (exports)
│
├── components/
│   ├── AlertsTable.tsx              📝 (table rendering + sorting)
│   ├── FiltersBar.tsx               📝 (filters + search)
│   ├── EvidenceList.tsx             📝 (evidence display)
│   ├── AcknowledgeButton.tsx        📝 (acknowledge flow)
│   ├── StateMessages.tsx            📝 (loading, error, empty, 404)
│   └── index.ts                     📝 (exports)
│
├── pages/
│   ├── InboxPage.tsx                📝 (main inbox view)
│   ├── DetailsPage.tsx              📝 (details view)
│   └── index.ts                     📝 (exports)
│
├── router.tsx                       📝 (update with routes)
├── App.tsx                          ✅ (existing)
├── main.tsx                         ✅ (existing)
└── types.ts                         ✅ (existing)

.specify/
├── plans/
│   └── ALERTS-SCREEN-PLAN.md        📝 (this file)
```

---

## 7. Data Flow Diagram

```
┌─────────────────────────────────────┐
│   User Interaction (Browser)        │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   React Router / URL Query Params   │
│   (severity, status, q, sort, order)│
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Page Component (InboxPage)         │
│  - Parse params                     │
│  - Fetch alerts (useAlerts hook)    │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Pure Functions (filterAlerts,      │
│  sortAlerts) - Testable!            │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Filtered & Sorted Alerts Array     │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Render Shared Components           │
│  (AlertsTable, FiltersBar)          │
└─────────────────────────────────────┘
```

---

## 8. Expected Outcomes

### Inbox View (`/alerts`)
- ✅ Table displays 7 mock alerts
- ✅ Filters work (severity, status, search)
- ✅ Sorting works with visual indicator
- ✅ Click row → navigate to `/alerts/:id`
- ✅ Loading/Error/Empty states functional

### Details View (`/alerts/:id`)
- ✅ Display full alert + evidence
- ✅ Acknowledge button works (if open)
- ✅ Back button navigates to inbox with filters preserved
- ✅ Unknown IDs show 404 message

### Tests
- ✅ 3 Jest tests covering: filters+search, sorting, acknowledge
- ✅ All tests pass with mock data

---

## 9. Next Steps

1. **Implement Page Components**: Start with InboxPage
2. **Build Shared Components**: AlertsTable, FiltersBar, etc.
3. **Add Pure Functions**: Filter, sort, format utilities
4. **Register Routes**: Add routes to router.tsx
5. **Write Tests**: 3 required tests using React Testing Library
6. **QA & Polish**: Verify all 15 acceptance criteria met

---

**Status**: ✅ Plan Complete  
**Ready for Implementation**: Yes  
**Estimated Time**: ~4 hours (matches ROADMAP.md)
