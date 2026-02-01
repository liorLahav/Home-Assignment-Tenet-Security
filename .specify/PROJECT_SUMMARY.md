# Project Summary – Alerts Inbox UI

**Project**: Tenet Security Alerts Inbox  
**Status**: ✅ Specification Complete | ✅ Setup Complete | Ready for Implementation  
**Created**: 2026-02-01  

---

## 📦 Deliverables Summary

This project includes **everything needed** to go from requirements to a working, tested application.

### Documentation Created

| Document | Purpose | Location | Status |
|----------|---------|----------|--------|
| **spec.md** | Full specification (15 sections, 366 lines) | `/spec.md` | ✅ Complete |
| **constitution.md** | Development principles & governance | `/.specify/memory/constitution.md` | ✅ Complete |
| **spec-quality.md** | Quality validation checklist | `/.specify/checklists/spec-quality.md` | ✅ Pass (All items) |
| **SETUP.md** | Project setup with 11 phases | `/.specify/setup/SETUP.md` | ✅ Complete |
| **QUICKSTART.md** | Developer quick-start guide | `/.specify/QUICKSTART.md` | ✅ Complete |
| **ROADMAP.md** | Implementation roadmap with 6 phases | `/.specify/ROADMAP.md` | ✅ Complete |
| **PROJECT_SUMMARY.md** | This file | `/.specify/PROJECT_SUMMARY.md` | ✅ Complete |

---

## 🎯 What You're Building

### Alerts Inbox UI
A security product UI for security analysts to review, filter, triage, and acknowledge security alerts.

**Two Core Routes**:
1. **`/alerts`** – Alerts inbox with filtering, search, sorting, and management
2. **`/alerts/:id`** – Alert details with full information, evidence list, and acknowledge action

### Feature Set (Core Only)
- ✅ Display 6-column table: Severity, Title, Status, Agent, Environment, Created
- ✅ Filter by severity (multi-select), status (open/acknowledged/all), search (title + agent)
- ✅ Sort by created date (default newest) or severity; active sort visually indicated
- ✅ Required states: Loading, Error (with retry), Empty ("No alerts match"), Success
- ✅ Details page: Full alert info + evidence list + acknowledge button
- ✅ Acknowledge action: Works when open; disabled when acknowledged
- ✅ Navigation: Back to inbox preserves filters via query params
- ✅ Edge cases: Unknown IDs show 404; all states are explicit

---

## 📋 Specification Details

### Data Contract (Strict Typing)
```typescript
Severity: "low" | "medium" | "high" | "critical"
AlertStatus: "open" | "acknowledged"

Alert:
  id, title, severity, status, createdAt (ISO), 
  actor: { agentName, environment }, summary, evidenceCount

Evidence:
  id, kind ("tool_call" | "http" | "file"), snippet, timestamp (ISO)

AlertDetails: Alert & { evidence: Evidence[] }

API Endpoints (Mocked):
  GET /alerts → Alert[]
  GET /alerts/:id → AlertDetails | 404
  POST /alerts/:id/ack → Alert
```

### Testing Requirements
- **Scope**: Unit tests only, Jest + React Testing Library
- **Approach**: Behavioral (user-focused), no snapshots
- **Count**: Exactly 3 tests covering:
  1. Filtering & search with AND logic + empty state
  2. Sorting by createdAt/severity + active sort indicator
  3. Acknowledge flow (loading, state update, disabled button) + error handling

### Acceptance Criteria (15 Total)
1. ✅ Table displays: Severity, Title, Status, Agent, Environment, Created
2. ✅ Filters combine with AND logic; search is case-insensitive
3. ✅ Sorting works; active sort indicated; severity order respected
4. ✅ Loading, error (with retry), empty states all work
5. ✅ Details loads by ID; handles unknown IDs (404 + back link)
6. ✅ Acknowledge works when open; disabled when acknowledged
7. ✅ Back link preserves inbox filters/sort via query params
8. ✅ No dead or misleading clickable elements
9. ✅ Code is typed (no `any`), readable, minimal duplication
10. ✅ 3 meaningful Jest + RTL tests pass
11. ✅ Query params schema fully defined
12. ✅ Component architecture clear (pages, shared components, data layer)
13. ✅ Filter logic defined (pseudo-code with AND semantics)
14. ✅ Assume/trade-offs documented (non-optimistic ack, no pagination)
15. ✅ UI states matrix provided (all 5 states per route)

---

## 🛠️ Technology Stack

**Required** (in package.json):
- React 19.x
- TypeScript (strict mode)
- React Router 7.x
- Tailwind CSS 4.x + shadcn/ui
- lucide-react
- Jest + React Testing Library
- Vite

**NOT needed**:
- Redux, Zustand, or external state management (use React hooks + URL params)
- React Query, SWR, or query libraries (use `useState` + `useEffect`)
- Additional UI frameworks

---

## 📁 Project Structure

```
.specify/
├── memory/
│   └── constitution.md           # Development principles
├── checklists/
│   └── spec-quality.md           # Quality validation
├── setup/
│   └── SETUP.md                  # 11 setup phases
├── QUICKSTART.md                 # Developer quick-start
├── ROADMAP.md                    # Implementation roadmap
└── PROJECT_SUMMARY.md            # This file

src/
├── types/
│   └── alerts.ts                 # Type definitions
├── api/
│   ├── mockData.ts               # Static seed data
│   └── mockAPI.ts                # Mocked endpoints
├── pages/
│   ├── InboxPage.tsx             # /alerts route
│   └── DetailsPage.tsx           # /alerts/:id route
├── components/
│   ├── AlertsTable.tsx
│   ├── FiltersBar.tsx
│   ├── EvidenceList.tsx
│   ├── AcknowledgeButton.tsx
│   └── StateMessages.tsx
├── utils/
│   ├── filterAndSearch.ts        # Pure function (testable)
│   ├── sortAlerts.ts             # Pure function (testable)
│   └── dateFormat.ts
├── __tests__/
│   ├── filterAndSearch.test.ts   # Test 1
│   ├── sorting.test.ts           # Test 2
│   └── acknowledgeFlow.test.ts   # Test 3
├── App.tsx                       # Router config
├── main.tsx                      # Entry point
└── App.css

package.json                      # Dependencies (already configured)
spec.md                          # Full specification
QA.md                            # Test approach + known issues (to create)
README.md                        # How to run (to create)
```

---

## 🚀 Getting Started

### 1. Review Documentation (20 min)
Read in this order:
1. This file (PROJECT_SUMMARY.md) – overview
2. `/spec.md` – full specification
3. `/.specify/QUICKSTART.md` – developer quick-start
4. `/.specify/ROADMAP.md` – implementation plan

### 2. Prepare Environment (5 min)
```bash
npm install
npm run lint              # Verify setup
```

### 3. Start Implementation (Follow ROADMAP.md)
**Phase A**: Types, mock data, API (30 min)  
**Phase B**: Write 3 tests (45 min)  
**Phase C**: Router + pages (30 min)  
**Phase D**: Components (60 min)  
**Phase E**: Integration & refinement (45 min)  
**Phase F**: QA & documentation (30 min)  

**Total**: ~4 hours

### 4. Validate & Ship
- [ ] All 15 acceptance criteria pass
- [ ] 3 tests pass
- [ ] No TS errors, no console warnings
- [ ] QA.md completed
- [ ] README with run instructions

---

## ✅ Quality Standards (NON-NEGOTIABLE)

From [constitution.md](/.specify/memory/constitution.md):

1. **Clean Code** – Readable, maintainable, typed, single-purpose
2. **Responsive Design** – Works on mobile, tablet, desktop
3. **Simple UX** – Actions obvious, feedback immediate
4. **Minimal Dependencies** – Every dependency justified

---

## 📊 Key Metrics

| Metric | Target |
|--------|--------|
| **Acceptance Criteria** | 15/15 ✅ |
| **Tests** | 3/3 ✅ |
| **TypeScript Errors** | 0 |
| **Console Errors** | 0 |
| **Code Coverage** | 70%+ (core features) |
| **Development Time** | 3–4 hours |
| **Build Size** | ~100KB gzipped (no bloat) |

---

## 🔍 Specification Highlights

### Filtering Logic (AND Semantics)
```
(severity matches OR no severities selected) 
AND (status matches OR status = "all")
AND (search query in title OR search query in agent name OR search empty)
```

Example: `severity=high AND status=open AND q=deploy` → only high/open alerts with "deploy" in title or agent name

### Sorting
- Default: createdAt, desc (newest first)
- Options: createdAt, severity
- Severity order: low (0) < medium (1) < high (2) < critical (3)
- Active sort: visually indicated (arrow, highlight, etc.)

### Query Params Schema
```
/alerts?severity=high&severity=critical&status=open&q=deploy&sort=createdAt&order=desc
```

All params optional; filters combine with AND logic; used for back-link preservation.

### Acknowledge Flow (Non-Optimistic)
1. User clicks button
2. Show loading spinner
3. Call POST /alerts/:id/ack
4. On success: Update status to "acknowledged", disable button
5. On error: Show error message, keep button clickable for retry

---

## 📚 Reference Documents

| Document | For | Key Sections |
|----------|-----|-------------|
| spec.md | Implementation | Data Contract, Routes, UI States, Testing, Acceptance Criteria |
| constitution.md | Principles | 4 NON-NEGOTIABLE principles, Technology Stack, Scope |
| SETUP.md | Project Structure | 11 phases (types → components → tests) |
| ROADMAP.md | Implementation Plan | 6 phases with checkpoints and timelines |
| QUICKSTART.md | Quick Reference | Tech stack, commands, tips, FAQ |
| spec-quality.md | Validation | All checklist items passing |

---

## ⚠️ Common Pitfalls to Avoid

❌ **Don't**:
- Use `any` types
- Add Redux/Zustand without justifying why
- Create dead UI elements (clickable but non-functional)
- Skip error states or empty states
- Hard-code query params (use URL parser)
- Write snapshot-heavy tests
- Defer technical debt
- Ignore responsive design

✅ **Do**:
- Keep types strict throughout
- Use React hooks for state
- Use query params as source of truth for inbox state
- Implement all 5 UI states (loading, success, empty, error, not-found)
- Write behavioral tests (not snapshots)
- Test utilities first (pure functions)
- Build components to spec exactly
- Validate against acceptance criteria during development

---

## 🎬 Next Steps

1. ✅ Read this summary
2. ✅ Read `/spec.md` completely
3. ✅ Read `/.specify/ROADMAP.md`
4. 🚀 Start Phase A (types + mock data)
5. 🚀 Write tests in Phase B (before components)
6. 🚀 Build components in Phase D
7. 🚀 Integrate in Phase E
8. 🚀 QA + document in Phase F
9. 🚀 Verify all 15 criteria pass
10. 🚀 Ship

---

## 📞 Support

**Questions about spec?** See `/spec.md` sections 1–15  
**Unclear on setup?** See `/.specify/SETUP.md` phases 1–11  
**Need implementation order?** See `/.specify/ROADMAP.md` phases A–F  
**Quick commands?** See `/.specify/QUICKSTART.md` dev commands  
**Principles & constraints?** See `/.specify/memory/constitution.md`

---

## 🏁 Success

You'll know you're done when:

✅ All 15 acceptance criteria pass  
✅ 3 behavioral tests pass  
✅ No TypeScript errors  
✅ Code is readable and typed  
✅ Responsive on mobile/tablet/desktop  
✅ All UI states work (loading, error, empty, not-found, success)  
✅ Back-link preserves filters  
✅ QA.md completed  
✅ README with run instructions  
✅ Ready to ship  

---

**Status**: ✅ READY FOR IMPLEMENTATION

Start with `/spec.md` and `/.specify/ROADMAP.md`.

Good luck! 🚀
