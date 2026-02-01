# Implementation Roadmap – Alerts Inbox UI

**Status**: Specification ✅ Complete → Setup ✅ Complete → Ready for Development  
**Date**: 2026-02-01  
**Estimated Time**: 3–4 hours (core features only)  

---

## Overview

This document maps the development path from specification to completion, with clear deliverables and validation checkpoints.

---

## Development Phases

### Phase A: Foundation (30 min)
**Goal**: Set up types, mock data, and API layer

#### A1: Types Definition
**File**: `src/types/alerts.ts`
- [ ] Define `Severity` type: "low" | "medium" | "high" | "critical"
- [ ] Define `AlertStatus` type: "open" | "acknowledged"
- [ ] Define `Alert` interface (8 fields)
- [ ] Define `Evidence` interface (4 fields)
- [ ] Define `AlertDetails` interface (Alert + evidence array)
- [ ] Define `FilterState` interface
- [ ] Export all types

**Validation**: `npm run lint` (no TS errors)

#### A2: Mock Data & API
**File**: `src/api/mockData.ts` + `src/api/mockAPI.ts`
- [ ] Create 5–7 sample alerts (mix of severities, statuses, environments, timestamps)
- [ ] Include alert details for alrt_001, alrt_002, alrt_003
- [ ] Implement `getAlerts()` (simulates 300ms delay)
- [ ] Implement `getAlertDetails(id)` (returns data or 404 error)
- [ ] Implement `ackAlert(id)` (updates status, checks if open)

**Validation**: `npm run lint`; manual: call each function, verify return types

#### A3: Pure Utilities (Testable)
**Files**: `src/utils/filterAndSearch.ts`, `sortAlerts.ts`, `dateFormat.ts`
- [ ] Implement `filterAndSearchAlerts(alerts, filters)` – applies all filters with AND logic
- [ ] Implement `sortAlerts(alerts, sort, order)` – sorts by createdAt or severity
- [ ] Implement `getSeverityOrder(severity)` – returns 0–3 for sorting
- [ ] Implement `formatDate(iso)` – converts ISO to readable format

**Validation**: Write unit tests first (Phase B)

---

### Phase B: Testing Utilities (45 min)
**Goal**: Write and pass 3 behavioral tests

#### B1: Test 1 – Filtering & Search (AND Logic)
**File**: `src/__tests__/filterAndSearch.test.ts`

**Setup**: 
```typescript
const testAlerts = [
  // Alert 1: critical, open, agent="deploy", title="secrets"
  // Alert 2: high, open, agent="support", title="request"
  // Alert 3: medium, acknowledged, agent="sales", title="loop"
  // Alert 4: low, open, agent="deploy", title="cache"
  // Alert 5: critical, open, agent="sales", title="access"
];
```

**Test Cases**:
1. Filter by severity (critical + high) + status (open) + search ("deploy")
   - Expected: Only Alert 1
2. Filter by severity (all) + status (acknowledged) + search ("")
   - Expected: Alert 3
3. No filters applied
   - Expected: All 5 alerts
4. Search term matches agentName (case-insensitive)
   - Expected: Correct alerts filtered

**Assertion**: `expect(result).toHaveLength(X)` + check properties

#### B2: Test 2 – Sorting & Active Sort Indicator
**File**: `src/__tests__/sorting.test.ts`

**Test Cases**:
1. Sort by createdAt, descending (newest first)
   - Expected: First alert is most recent, last is oldest
2. Sort by severity, ascending (low → critical)
   - Expected: Alerts ordered by severity value (0, 1, 2, 3)
3. Severity order validation
   - Expected: low < medium < high < critical

**Assertion**: `expect(result[0].createdAt).toBe(...)` + check ordering

#### B3: Test 3 – Acknowledge Flow (Integration)
**File**: `src/__tests__/acknowledgeFlow.test.ts`

**Test Cases**:
1. Call `ackAlert(id)` on alert with status "open"
   - Expected: Returns updated alert with status "acknowledged"
2. Call `ackAlert(id)` on alert with status "acknowledged"
   - Expected: Error or rejection
3. Call `ackAlert()` with unknown ID
   - Expected: Error with NOT_FOUND code

**Assertion**: Check returned status, error handling

**Run Tests**:
```bash
npm test -- --watch
```

**Validation**: All 3 tests pass ✅

---

### Phase C: Router & Pages (30 min)
**Goal**: Set up navigation structure

#### C1: Router Configuration
**File**: `src/App.tsx`
- [ ] Import `BrowserRouter`, `Routes`, `Route`
- [ ] Define `/alerts` → `InboxPage`
- [ ] Define `/alerts/:id` → `DetailsPage`
- [ ] Define `*` → redirect to `/alerts`

**Validation**: Browser navigation works (pages render, no 404 errors)

#### C2: InboxPage Structure
**File**: `src/pages/InboxPage.tsx`
- [ ] Read query params (severity, status, q, sort, order)
- [ ] Parse into `FilterState`
- [ ] Fetch alerts from mock API
- [ ] Apply filters + sorting
- [ ] Render: FiltersBar + AlertsTable + StateMessages
- [ ] Handle: loading, error (with retry), empty, success states

**Validation**: Page loads, state shows correctly

#### C3: DetailsPage Structure
**File**: `src/pages/DetailsPage.tsx`
- [ ] Get `:id` from URL params
- [ ] Fetch alert details from mock API
- [ ] Render: full alert info + evidence list + acknowledge button
- [ ] Handle: loading, error (with retry), not-found (404), success states
- [ ] Back button: preserves inbox query params

**Validation**: Can open alert, see details, navigate back with filters preserved

---

### Phase D: Components (60 min)
**Goal**: Build all UI components to spec

#### D1: StateMessages Component
**File**: `src/components/StateMessages.tsx`

Renders one of:
- **Loading**: Skeleton or placeholder text
- **Error**: Error message + Retry button
- **Empty**: "No alerts match your filters" message
- **NotFound**: "Alert not found" message + back link

**Validation**: Each state renders correctly

#### D2: FiltersBar Component
**File**: `src/components/FiltersBar.tsx`

Inputs:
- Severity multi-select dropdown (low, medium, high, critical)
- Status radio buttons (all, open, acknowledged)
- Search input (case-insensitive)

Output: Call `onFilterChange(newFilters)` when any input changes

**Validation**: Filters update URL query params

#### D3: AlertsTable Component
**File**: `src/components/AlertsTable.tsx`

Display:
- Columns: Severity, Title, Status, Agent, Environment, Created
- Rows: Each alert is clickable → navigate to details
- Sorting: Click column header to sort; show active sort indicator (↑/↓)

**Validation**: Table renders, sorting works, rows clickable

#### D4: EvidenceList Component
**File**: `src/components/EvidenceList.tsx`

Display:
- Each evidence item: kind, timestamp (formatted), snippet
- Empty state: "No evidence" message

**Validation**: Evidence displays correctly

#### D5: AcknowledgeButton Component
**File**: `src/components/AcknowledgeButton.tsx`

States:
- **Open**: Button clickable, says "Acknowledge"
- **Acknowledged**: Button disabled, says "Acknowledged"
- **Loading**: Show spinner, button disabled
- **Error**: Show error message + retry button

Behavior (non-optimistic):
1. User clicks → show loading
2. Call `ackAlert(id)` API
3. On success → update status to "acknowledged", disable button
4. On error → show error message, keep button clickable

**Validation**: Full flow works end-to-end

---

### Phase E: Integration & Refinement (45 min)
**Goal**: Verify all features work together

#### E1: Inbox Route
- [ ] Load inbox, verify alerts display
- [ ] Apply severity filter → table updates
- [ ] Apply status filter → table updates
- [ ] Search by title → table updates
- [ ] Search by agent name → table updates
- [ ] Click column header to sort → order changes, indicator shows
- [ ] Click alert row → navigate to details
- [ ] Error state works (simulated by mocking failed API)
- [ ] Empty state works (filter results in no alerts)

#### E2: Details Route
- [ ] Load details by ID → full info displays
- [ ] Evidence list displays with all fields
- [ ] Click Acknowledge (status = open) → button disables, status updates
- [ ] Try to acknowledge (status = acknowledged) → button already disabled
- [ ] Click back button → return to inbox with filters preserved
- [ ] Load invalid ID → 404 message + back link
- [ ] Error state works (simulated)

#### E3: Query Param Preservation
- [ ] Open inbox with filters: `/alerts?severity=critical&status=open&q=deploy`
- [ ] Click alert → open details
- [ ] Click back → return to `/alerts?severity=critical&status=open&q=deploy`
- [ ] Filters should still be applied

#### E4: Loading & Error States
- [ ] Simulate slow network: Verify loading spinner shows for 300ms+
- [ ] Simulate API error: Verify error message + retry button
- [ ] Click retry: Re-fetch, verify data loads

**Validation**: All flows work end-to-end ✅

---

### Phase F: QA & Documentation (30 min)
**Goal**: Final validation and deliverables

#### F1: Create QA.md
**File**: `QA.md` (in repo root)

Sections:
1. **Manual Test Checklist** (10–15 items you verified)
   - Inbox renders with correct columns
   - Each filter type works independently
   - Filters combine with AND logic
   - Sorting works both ways (asc/desc)
   - Active sort indicator visible
   - Loading states show correctly
   - Error retry works
   - Empty state message displays
   - Details page loads correctly
   - 404 page shows for invalid ID
   - Acknowledge works when open
   - Acknowledge is disabled when acknowledged
   - Back link preserves filters
   - Responsive on mobile/tablet/desktop
   - No console errors

2. **Edge Cases Tested**
   - Empty search results → empty state
   - All filters applied → correct AND logic
   - Very long alert title → doesn't break layout
   - Unknown alert ID → 404 page
   - No evidence → evidence section says "No evidence"
   - Zero evidence count → displays as "0"
   - Rapid filter changes → no race conditions
   - Browser refresh → state preserved via query params

3. **Known Issues** (if any)
   - Document anything that's not perfect
   - What would you fix with more time?

#### F2: Verify Acceptance Criteria
- [ ] Inbox displays table with all required columns
- [ ] Filters combine with AND logic
- [ ] Search is case-insensitive
- [ ] Sorting works; active sort indicated
- [ ] Severity order correct (low < medium < high < critical)
- [ ] Loading, error, empty states all work
- [ ] Details page loads by ID
- [ ] Unknown ID shows 404 + back link
- [ ] Acknowledge works; button disabled when acknowledged
- [ ] Back link preserves filters
- [ ] No dead UI elements (everything clickable works)
- [ ] Code is typed (no `any`)
- [ ] All 3 tests pass
- [ ] README has run instructions

#### F3: Code Quality Checks
```bash
npm run lint          # No errors or warnings
npm run build         # Production build succeeds
npm test              # All 3 tests pass
npm test -- --coverage  # Coverage > 70% for core features
```

---

## Checkpoint Validation

### Checkpoint 1: Foundation Complete (After Phase A–B)
- [ ] Types compile without errors
- [ ] Mock API functions work
- [ ] 3 unit tests pass
- [ ] No `any` types in codebase

### Checkpoint 2: Pages Render (After Phase C)
- [ ] Both routes load without errors
- [ ] Page components render
- [ ] Query params read/written correctly

### Checkpoint 3: Full Implementation (After Phase D)
- [ ] All components render
- [ ] Inbox displays alerts correctly
- [ ] Details page shows alert info

### Checkpoint 4: Everything Works Together (After Phase E)
- [ ] Inbox filtering works
- [ ] Sorting works
- [ ] Navigate to details
- [ ] Back link preserves filters
- [ ] Acknowledge flow works
- [ ] All loading/error/empty states work

### Final Checkpoint: Ready to Ship (After Phase F)
- [ ] All 15 acceptance criteria pass ✅
- [ ] 3 tests pass ✅
- [ ] QA.md completed ✅
- [ ] No TypeScript errors ✅
- [ ] No console errors ✅
- [ ] Build succeeds ✅

---

## Timeline

| Phase | Task | Time | Cumulative |
|-------|------|------|-----------|
| A | Types, mock data, API | 30 min | 30 min |
| B | Write 3 tests | 45 min | 75 min |
| C | Router + page structure | 30 min | 105 min |
| D | All components | 60 min | 165 min |
| E | Integration & refinement | 45 min | 210 min |
| F | QA & documentation | 30 min | 240 min |

**Total**: ~4 hours (3–4 hour estimate from assignment)

---

## Success Metrics

You're done when:

✅ 15/15 acceptance criteria pass  
✅ 3/3 tests pass  
✅ No TypeScript errors  
✅ No console warnings  
✅ All routes work end-to-end  
✅ Code is readable and typed  
✅ QA.md and README complete  

---

## Quick Reference: File Checklist

Create these files in order:

```
src/
├── types/alerts.ts                 # ✅ Phase A1
├── api/
│   ├── mockData.ts                 # ✅ Phase A2
│   └── mockAPI.ts                  # ✅ Phase A2
├── utils/
│   ├── filterAndSearch.ts          # ✅ Phase A3
│   ├── sortAlerts.ts               # ✅ Phase A3
│   └── dateFormat.ts               # ✅ Phase A3
├── __tests__/
│   ├── filterAndSearch.test.ts     # ✅ Phase B1
│   ├── sorting.test.ts             # ✅ Phase B2
│   └── acknowledgeFlow.test.ts     # ✅ Phase B3
├── pages/
│   ├── InboxPage.tsx               # ✅ Phase C2
│   └── DetailsPage.tsx             # ✅ Phase C3
├── components/
│   ├── StateMessages.tsx           # ✅ Phase D1
│   ├── FiltersBar.tsx              # ✅ Phase D2
│   ├── AlertsTable.tsx             # ✅ Phase D3
│   ├── EvidenceList.tsx            # ✅ Phase D4
│   └── AcknowledgeButton.tsx       # ✅ Phase D5
├── App.tsx                         # ✅ Phase C1
└── main.tsx                        # (already exists)

QA.md                               # ✅ Phase F1
README.md                           # (update with instructions)
```

---

## Go/No-Go Decision Points

### After Phase A (Foundation)
- **GO**: Types compile, mock API works
- **NO-GO**: Fix TS errors, verify mock data

### After Phase B (Testing)
- **GO**: All 3 tests pass
- **NO-GO**: Debug test failures, verify logic

### After Phase C (Routing)
- **GO**: Both routes load, pages render
- **NO-GO**: Check route config, component imports

### After Phase D (Components)
- **GO**: All UI renders, no console errors
- **NO-GO**: Debug component issues, check prop types

### After Phase E (Integration)
- **GO**: All workflows end-to-end, acceptance criteria pass
- **NO-GO**: Identify failing criteria, fix systematically

### After Phase F (QA)
- **GO**: Ready to ship ✅
- **NO-GO**: Complete QA checklist, fix remaining issues

---

**Ready to start?** Begin with Phase A. Good luck! 🚀
