# Tenet Security Alerts UI – Constitution

## Purpose
This document defines the governing principles, scope, and technical requirements for the Alerts UI project. It is the authoritative reference for all implementation decisions, specification generation, and code review criteria.

## Scope

### Core Features (Required)
- **Routes**: `/alerts` (inbox), `/alerts/:id` (details)
- **Inbox**: Table/list view with columns (Severity, Title, Status, Agent, Environment, Created)
- **Filtering**: Multi-select severity, status (open/acknowledged/all), case-insensitive search over title + agentName; filters combine with AND logic
- **Sorting**: By createdAt (default newest first) or severity; active sort visually indicated
- **States**: Loading, error with retry, empty ("No alerts match your filters")
- **Details**: Fetch by ID, render evidence list, handle unknown IDs gracefully (404-style message)
- **Acknowledge**: Update status when open; disable/hide action when already acknowledged

### Out of Scope (What We Will Not Do)
- Authentication, authorization, or user management
- Real-time updates or server-side polling
- Pagination or infinite scroll
- Bonus features (draft suppression rules, advanced reporting, etc.)
- Custom build tooling or unusual patterns

---

## Engineering Principles (NON-NEGOTIABLE)

### I. Clean Code
All code must be readable, maintainable, and intentional. Files are organized logically; functions are single-purpose; naming is clear. Complex logic is documented. Technical debt is addressed promptly, not deferred.

### II. Responsive Design
The UI adapts gracefully across all device sizes (mobile, tablet, desktop). Layout is fluid; touch targets appropriately sized; text readable without zooming; navigation intuitive on small screens. No features hidden or broken on any viewport.

### III. Simple UX
User workflows are optimized for clarity and efficiency. Actions are obvious; feedback is immediate (loading states, success, error). Interface avoids jargon; labels are concise; workflows are linear where possible. Complex features are scaffolded progressively.

### IV. Minimal Dependencies
Every dependency must justify its existence. Prefer built-in language features and standard libraries. External packages added only when they solve a specific, measurable problem that cannot be solved simply. Transitive bloat avoided. Unused dependencies removed regularly.

---

## Type Safety & Data Boundaries

- **Strict TypeScript**: No `any` types; all values explicitly typed
- **Data Contract (Authoritative)**:
  - `Severity`: "low" | "medium" | "high" | "critical"
  - `AlertStatus`: "open" | "acknowledged"
  - `Alert`: id, title, severity, status, createdAt (ISO), actor (agentName, environment), summary, evidenceCount
  - `Evidence`: id, kind ("tool_call" | "http" | "file"), snippet, timestamp (ISO)
  - `AlertDetails`: Alert + evidence array
- **API Endpoints (Mocked)**:
  - `GET /alerts → Alert[]`
  - `GET /alerts/:id → AlertDetails` (or 404)
  - `POST /alerts/:id/ack → Alert`

---

## Routing & URL State

- **Inbox state**: Encoded in query params for refresh-safety and context preservation
  - `severity` (multi): "low", "medium", "high", "critical"
  - `status`: "all" | "open" | "acknowledged" (default: "all")
  - `q`: search query (default: empty)
  - `sort`: "createdAt" | "severity" (default: "createdAt")
  - `order`: "asc" | "desc" (default: "desc")
- **Details back navigation**: Returns to inbox with all query params preserved (e.g., `/alerts?severity=critical&status=open`)

---

## Error/Loading/Empty States (Required for All Routes)

| State | Trigger | User Action |
|-------|---------|-------------|
| **Loading** | Initial fetch or filters applied | None; await completion |
| **Success** | Data fetched and rendered | Interact with UI |
| **Empty** | Success but no alerts match filters | Clear filters or modify search |
| **Error** | Network/API failure | Click Retry button or navigate away |
| **Not Found** | ID does not exist (404) | Click back to inbox link |

---

## UX/UI Principles

- **No misleading UI**: If an element looks clickable, it must perform an action. Disabled states are visually distinct and non-interactive.
- **Feedback is explicit**: Loading spinners, error messages with recovery paths, empty states with guidance
- **Consistency**: Patterns (buttons, tables, forms) are identical across routes
- **Accessibility**: Touch targets ≥ 48px, sufficient color contrast, semantic HTML

---

## Technology Stack

- **React** 19.x + TypeScript (strict mode)
- **React Router** 7.x for routing
- **Tailwind CSS** 4.x + **shadcn/ui** components
- **lucide-react** for icons
- **State management**: Simple and explicit (no Redux/Zustand unless justified)
- **Data fetching**: Mocked API with static data; no external query library required
- **Testing**: Jest + React Testing Library

---

## Testing Principles

- **Scope**: Unit tests only; focus on user-facing behavior, not implementation details
- **Approach**: Behavioral assertions over snapshots; test DOM interactions and state transitions
- **Coverage**: Exactly 2–3 meaningful tests covering:
  1. **Inbox filtering/search**: AND logic across filters, case-insensitive search, empty state
  2. **Sorting**: Active sort indicator, correct ordering (severity: low < medium < high < critical)
  3. **Details acknowledge flow**: State update, loading state, disabled button when acknowledged (or unknown-ID 404 handling)
- **Quality**: Avoid snapshot-heavy tests; prefer explicit assertions

---

## Governance

This constitution is the source of truth. All deviations must be justified and documented. Code reviews must verify alignment with principles and data contract.

**Version**: 1.1.0 | **Ratified**: 2026-02-01 | **Last Amended**: 2026-02-01
