# QA Plan

## 1. Manual Checklist
I have manually verified the following core workflows to ensure the application meets the specified requirements.

### Inbox (`/alerts`)
- [x] **Rendering**: The inbox loads and displays a list of alerts with correct metadata (Severity, Title, Status, Agent, Environment, Time).
- [x] **Severity Filters**:
  - [x] Selecting "High" shows only High severity alerts.
  - [x] Selecting multiple (e.g., "High" + "Critical") shows alerts matching *either* severity.
  - [x] Deselecting all reverts to showing all alerts (or explicitly shows none if that was the intended design, currently shows all).
- [x] **Status Filters**:
  - [x] "Open" tab shows only open alerts.
  - [x] "Acknowledged" tab shows only acknowledged alerts.
  - [x] "All" tab shows both.
- [x] **Search**:
  - [x] Typing in the search bar filters alerts by Title.
  - [x] Typing matches Agent Name.
  - [x] Search is case-insensitive.
- [x] **Sorting**:
  - [x] Default sort is `createdAt` (Newest First).
  - [x] Can toggle to `Severity` (Critical -> Low).
  - [x] Can toggle order (Ascending <-> Descending) for both keys.
- [x] **Filter Persistence**:
  - [x] Changing filters, refreshing the page, and verifying filters are preserved.
  - [x] Navigating to Details and back preserves filter state.

### Alert Details (`/alerts/:id`)
- [x] **Rendering**: Loads correct alert details, including formatted severity/status badges and summary.
- [x] **Evidence**:
  - [x] Renders list of evidence items.
  - [x] Correct icons and colors for `tool_call` vs `http` vs `file`.
  - [x] Code snippets are legible.
- [x] **Acknowledge Action**:
  - [x] Button is visible and clickable when status is `open`.
  - [x] Clicking shows a loading state.
  - [x] Success triggers a Toast notification.
  - [x] Redirects to `/alerts` after success.
  - [x] Button is disabled/hidden if status is already `acknowledged`.
- [x] **Navigation**:
  - [x] "Back to Alerts" button returns to the Inbox.

### Bonus: Draft Suppression Rule
- [x] **Rendering**: Form appears below evidence list.
- [x] **Pre-filling**: Fields (Environment, Agent Name, Severity) default to current alert's values.
- [x] **Validation**:
  - [x] Rule name required/length checks.
  - [x] Expiration days range checks.
  - [x] Submit button state reflects validity.
- [x] **Preview**: JSON preview updates in real-time.
- [x] **Submission**: "Simulate" action logs valid JSON to console and shows success toast.

## 2. Edge Cases Tested

### Data & API
- [x] **Network Error**: Simulating a network failure triggers the `ErrorState` component with a "Retry" button. Retrying successfully re-fetches.
- [x] **Empty Results**: Applying a filter that matches nothing (e.g., Search "xyz" + Severity "Low") displays the "No alerts match your filters" empty state.
- [x] **Invalid ID**: Navigating to `/alerts/invalid-id` displays a specific "Alert Not Found" message, distinct from a generic page 404.

### Routing
- [x] **Generic 404**: Navigating to a non-existent route (e.g., `/xyz`) displays the generic `NotFoundPage`.
- [x] **Deep Linking**:
  - [x] URL params (`?severity=high`) correctly filter the inbox on load.
  - [x] History navigation (Back/Forward) restores filter state correctly.
  - [x] "Back to Alerts" from details page restores previous filters via navigation state.

### UI/UX
- [x] **Long Text**: Verified that long titles and summaries truncate gracefully with ellipsis (`line-clamp`) and do not break the layout.
- [x] **Mobile Responsiveness**:
  - [x] Filters bar stacks correctly on small screens.
  - [x] "Clear" button moves to bottom row on mobile.
  - [x] Card layout adapts to vertical space.

## 3. Known Issues & Limitations
- **Mock Data Persistence**: Since there is no real backend, "Acknowledging" an alert persists only in the mock service's memory for the session.
- **Date Localization**: Timestamps are formatted using the browser's local time.
- **Evidence Formatting**: Simple `<pre>` blocks are used for evidence snippets.

## 4. Automated Tests
- **Unit Tests (Jest)**:
  - `src/utils/alerts.test.ts`: Core logic for filtering/sorting.
  - `src/components/SuppressionRuleForm.test.tsx`: Component testing for validation and rendering (using `jsdom`).
- Run tests with: `npm test`

