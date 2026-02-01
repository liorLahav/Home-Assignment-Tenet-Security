# Tenet Security Home Assignment: Alerts Inbox

A React-based alert triage interface for security analysts, featuring a filterable inbox, detailed alert views, and simulation of suppression rules.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or later recommended)
- npm or yarn

### Installation
```bash
# Install dependencies
npm install
```

### Running the App
```bash
# Start development server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) to view the app.

### Running Tests
```bash
# Run unit and component tests
npm test
```

---

## 🛠️ Features

### Core Features
- **Alerts Inbox** (`/alerts`): 
  - Comprehensive list view with metadata.
  - **Deep Linking**: Filters (Severity, Status) and Search are synced to URL for shareability.
  - **Sorting**: Sort by Creation Time or Severity.
- **Alert Details** (`/alerts/:id`): 
  - Full context including formatted evidence lists.
  - **Acknowledge Workflow**: Optimistic UI updates with toast notifications.
  - **Stable Navigation**: "Back" button restores your exact inbox state (filters/page).

### Bonus Challenge ⭐
- **Draft Suppression Rule**: 
  - A form on the details page allows drafting rules based on alert data.
  - Includes **inline validation** and **real-time JSON preview**.

---

## 🏗️ Technical Decisions

- **State Management**: 
  - switched from `Zustand` to **URL Query Parameters** (`react-router-dom`) as the single source of truth for the Inbox. This ensures deep linking and browser history work natively.
- **Styling**: 
  - **Tailwind CSS** for utility-first styling.
  - Consistent "Cyber Security" theme with dark mode defaults (`slate-900` bg).
- **Testing**: 
  - **Jest** + **React Testing Library** (`jsdom` environment) for robust component and logic testing.
- **Mocking**: 
  - `MockAlertService` simulates network latency and potential errors to test loading/error states.

## 📂 Project Structure

- `src/api` - Mock service and data types.
- `src/components` - Reusable UI components (AlertsList, Badges, SuppressionRuleForm).
- `src/hooks` - Custom hooks (`useQueryFilters`, `useAlerts`).
- `src/pages` - Route-level components.
- `src/utils` - Pure logic helpers (formatting, filtering).

---

## 📝 Deliverables
- `SPEC.md`: Detailed architectural plan.
- `QA.md`: Testing log and edge case verification.
