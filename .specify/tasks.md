# Alerts Screen Implementation Tasks

**Feature**: Tenet Security Alerts UI  
**Date**: February 1, 2026  
**Status**: Ready for Implementation  
**Estimated Duration**: ~4 hours (6 phases)

---

## Overview

Implementation of the complete alerts management interface including:
- Inbox listing with filtering, search, and sorting
- Alert details view with evidence and acknowledge action
- Full TypeScript type safety
- 3 behavioral tests

**Reference Documents**:
- [spec.md](../spec.md) - Complete specification
- [.specify/plans/ALERTS-SCREEN-PLAN.md](.specify/plans/ALERTS-SCREEN-PLAN.md) - Implementation plan
- [.specify/plans/API-SERVICE-INTERFACE.md](.specify/plans/API-SERVICE-INTERFACE.md) - Service layer reference

---

## Phase 1: Setup & Infrastructure (15 min)

### UI Framework & Router Setup

- [ ] T001 Install shadcn/ui components and configure Tailwind in `vite.config.ts`
- [ ] T002 [P] Update `src/router.tsx` to register `/alerts` and `/alerts/:id` routes
- [ ] T003 [P] Create `src/utils/alerts.ts` with pure filter, sort, and format functions
- [ ] T004 Create `src/components/index.ts` to export all alert components

---

## Phase 2: Foundational Components (30 min)

### Reusable State & Message Components

- [ ] T005 [P] Create `src/components/StateMessages.tsx` with LoadingState, ErrorState, EmptyState, NotFoundState
- [ ] T006 Create `src/utils/index.ts` to export all utility functions
- [ ] T007 [P] Add timestamp formatter in `src/utils/alerts.ts`: `formatTimestamp(iso: string): string`
- [ ] T008 [P] Add actor formatter in `src/utils/alerts.ts`: `formatActor(actor): string`

---

## Phase 3: Shared UI Components (45 min)

### Table, Filters, Evidence, Button Components

- [ ] T009 [P] Create `src/components/AlertsTable.tsx` with sortable table (6 columns: Severity, Title, Status, Agent, Environment, CreatedAt)
- [ ] T010 [P] Create `src/components/FiltersBar.tsx` with severity dropdown, status radio, search input
- [ ] T011 [P] Create `src/components/EvidenceList.tsx` to render evidence items and empty state
- [ ] T012 [P] Create `src/components/AcknowledgeButton.tsx` with loading, error, success states

**Acceptance**: All 4 components render without errors; props are fully typed

---

## Phase 4: Page Components (60 min)

### Inbox and Details Views

- [ ] T013 Create `src/pages/InboxPage.tsx` (Core Flow):
  - Parse query params (severity, status, q, sort, order)
  - Call `useAlerts()` hook
  - Apply `filterAlerts()` and `sortAlerts()` functions
  - Pass filtered data to `AlertsTable`
  - Handle loading/error/empty states
  - Preserve query params on row click (navigate to `/alerts/:id?params`)

- [ ] T014 Create `src/pages/DetailsPage.tsx` (Core Flow):
  - Extract `:id` from URL params and back params from query string
  - Call `useAlertDetails(id)` hook
  - Render alert info, `EvidenceList`, `AcknowledgeButton`
  - Handle loading/error/notfound states
  - Back button navigates to `/alerts?${backParams}`

- [ ] T015 [P] Create `src/pages/index.ts` to export page components

**Acceptance**: 
- InboxPage renders alerts table with live filtering/sorting
- DetailsPage shows alert details + evidence + acknowledge button
- Query params persist on navigation
- 404 message shows for unknown IDs

---

## Phase 5: Testing (45 min)

### Jest + React Testing Library Tests

- [ ] T016 Create `src/pages/InboxPage.test.tsx` – **Test 1: Filters & Search with AND Logic**
  - Setup: 5+ mock alerts with mixed severities, statuses, agents
  - Scenario: Apply severity filter (high, critical) + status filter (open) + search (deploy)
  - Assert: Only alerts matching ALL criteria render
  - Validates: AND logic, case-insensitive search, multi-select

- [ ] T017 Create `src/pages/InboxPage.test.tsx` – **Test 2: Sorting with Visual Indicator**
  - Setup: Alerts with different createdAt and severity values
  - Scenario: Default sort (newest first), then click severity header → sort by severity
  - Assert: Alerts reorder correctly, active sort column highlighted, severity order respected (low < medium < high < critical)
  - Validates: Sort logic, visual indicator, severity ordering

- [ ] T018 Create `src/pages/DetailsPage.test.tsx` – **Test 3: Acknowledge Action State Transition**
  - Setup: Alert with status "open"
  - Scenario: Click Acknowledge button → loading → success (status → "acknowledged") → button disabled
  - Assert: Loading spinner visible, status updated in UI, button disabled, error handling works
  - Validates: Non-optimistic flow, state management, error retry

**Acceptance**: All 3 tests pass; code coverage > 80% for components

---

## Phase 6: Integration & Polish (30 min)

### Route Integration, Types, Final QA

- [ ] T019 [P] Verify TypeScript compilation: `npx tsc --noEmit` passes (no `any` types)
- [ ] T020 [P] Test manual flows:
  - Inbox: Apply filters → verify URL updates → refresh page → filters persist
  - Details: Click row → navigate to details → click back → inbox filters preserved
  - Acknowledge: Click acknowledge → loading → disabled button

- [ ] T021 Create `src/pages/index.ts` final exports

- [ ] T022 [P] Update `src/App.tsx` to use new routes (if needed)

- [ ] T023 Verify all 15 acceptance criteria from spec.md are met

**Acceptance**: 
- No TypeScript errors
- All manual flows work correctly
- All acceptance criteria met
- Code is clean and minimal duplication

---

## Task Summary

| Phase | Tasks | Parallel | Duration |
|-------|-------|----------|----------|
| 1. Setup | T001–T004 | 3 | 15 min |
| 2. Foundational | T005–T008 | 4 | 30 min |
| 3. Shared UI | T009–T012 | 4 | 45 min |
| 4. Pages | T013–T015 | 2 | 60 min |
| 5. Tests | T016–T018 | 1 | 45 min |
| 6. Polish | T019–T023 | 4 | 30 min |
| **TOTAL** | **23 tasks** | **18 parallel** | **~4 hours** |

---

## Parallel Execution Groups

### Can run in parallel (no dependencies):

**Group 1** (Setup): T002, T003, T004 (15 min)
- Router registration
- Utility functions  
- Component exports

**Group 2** (Foundational): T005, T006, T007, T008 (30 min)
- State components
- Formatters
- Exports

**Group 3** (Shared UI): T009, T010, T011, T012 (45 min)
- All 4 components are independent

**Group 4** (Pages): T013, T014, T015 (60 min)
- Both pages depend on T009–T012 (tests in Group 3)

**Group 5** (Testing): T016, T017, T018 (45 min)
- Tests depend on T013–T014 being complete

**Group 6** (Polish): T019, T020, T022, T023 (30 min)
- Verification tasks (parallel)

---

## MVP Scope

**Minimum Viable Product** (2.5 hours):
- ✅ T001–T004: Setup (15 min)
- ✅ T005–T008: Foundational (30 min)
- ✅ T009–T012: Shared UI (45 min)
- ✅ T013–T014: Page Components (60 min)

**At this point**: Inbox and details views are fully functional with mock data, filters work, sorting works, navigate between pages.

**Full Implementation** (add remaining):
- ✅ T016–T018: Tests (45 min)
- ✅ T019–T023: Polish (30 min)

---

## Dependencies

```
Setup (T001–T004)
    ↓
Foundational (T005–T008)
    ↓
Shared UI (T009–T012)
    ↓
Pages (T013–T014)
    ↓
Tests (T016–T018)
    ↓
Polish (T019–T023)
```

---

## File Checklist

### To Create

**Components** (6 files):
- [ ] `src/components/StateMessages.tsx`
- [ ] `src/components/AlertsTable.tsx`
- [ ] `src/components/FiltersBar.tsx`
- [ ] `src/components/EvidenceList.tsx`
- [ ] `src/components/AcknowledgeButton.tsx`
- [ ] `src/components/index.ts`

**Pages** (3 files):
- [ ] `src/pages/InboxPage.tsx`
- [ ] `src/pages/DetailsPage.tsx`
- [ ] `src/pages/index.ts`

**Utilities** (2 files):
- [ ] `src/utils/alerts.ts`
- [ ] `src/utils/index.ts`

**Tests** (3 files):
- [ ] `src/pages/InboxPage.test.tsx`
- [ ] `src/pages/DetailsPage.test.tsx`
- [ ] (Utilities tests optional but recommended)

### To Update

**Existing Files**:
- [ ] `src/router.tsx` - Add `/alerts` and `/alerts/:id` routes
- [ ] `src/App.tsx` - Verify router integration (if needed)

---

## Code Examples & Patterns

### Import Pattern (Components)
```typescript
import type { Alert, AlertDetails, IAlertService } from '../types/alerts';
import { alertService } from '../api';
import { useAlerts, useAlertDetails } from '../hooks';
import { formatTimestamp, filterAlerts, sortAlerts } from '../utils/alerts';
```

### Query Param Pattern (InboxPage)
```typescript
import { useSearchParams } from 'react-router-dom';

export function InboxPage() {
  const [params, setParams] = useSearchParams();
  
  const severity = params.getAll('severity');
  const status = params.get('status') || 'all';
  const q = params.get('q') || '';
  const sort = params.get('sort') || 'createdAt';
  const order = params.get('order') || 'desc';
  
  // ... rest of component
}
```

### Navigation Pattern (with Query Preservation)
```typescript
import { useNavigate, useSearchParams } from 'react-router-dom';

// From InboxPage → Details
const navigate = useNavigate();
const [params] = useSearchParams();
const queryString = params.toString();

const handleRowClick = (alertId: string) => {
  navigate(`/alerts/${alertId}?${queryString}`);
};

// From DetailsPage → Back to Inbox
const backParams = new URLSearchParams(location.search);
const backLink = `/alerts?${backParams.toString()}`;
navigate(backLink);
```

### Test Pattern
```typescript
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import InboxPage from '../InboxPage';

test('combines filters with AND logic', () => {
  render(
    <BrowserRouter>
      <InboxPage />
    </BrowserRouter>
  );
  
  // Interact and assert
  expect(screen.getByText('Expected result')).toBeInTheDocument();
});
```

---

## Acceptance Criteria (Spec § 15)

All 15 must be met:

1. ✅ Inbox displays table: Severity, Title, Status, Agent, Environment, Created time
2. ✅ Filters combine with AND logic; search is case-insensitive
3. ✅ Sorting works; active sort visually indicated; severity order respected
4. ✅ Loading, error (with retry), empty states all functional
5. ✅ Details page loads by ID; handles unknown IDs gracefully (404 message + back link)
6. ✅ Acknowledge button works when open; disabled when acknowledged
7. ✅ Back from details preserves inbox filters/sort via query params
8. ✅ No dead or misleading clickable elements
9. ✅ Code is typed (no `any`), readable, minimal duplication
10. ✅ 2–3 meaningful Jest + React Testing Library tests pass
11. ✅ Evidence list renders with all evidence items
12. ✅ Actor + environment displayed correctly on both views
13. ✅ Timestamp formatting readable and consistent
14. ✅ Error messages actionable and clear
15. ✅ No console errors or warnings

---

## Next Steps

1. **Run Phase 1 (Setup)**: T001–T004 (15 min) - Creates scaffolding
2. **Run Phase 2 (Foundational)**: T005–T008 (30 min) - Base components
3. **Run Phase 3 (Shared UI)**: T009–T012 (45 min) - Reusable UI
4. **Run Phase 4 (Pages)**: T013–T014 (60 min) - Main flows
5. **Run Phase 5 (Tests)**: T016–T018 (45 min) - Test coverage
6. **Run Phase 6 (Polish)**: T019–T023 (30 min) - QA & finalization

---

**Status**: ✅ Ready for Implementation  
**Confidence**: High (comprehensive plan + full spec)  
**Risk**: Low (mock data + isolated components)
