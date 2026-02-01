# Alerts Inbox UI – Quick Start

**Project**: Tenet Security Alerts Inbox  
**Status**: Specification Complete → Implementation Ready  
**Time to First Build**: ~5 minutes  

---

## 📋 What This Project Builds

A **security alerts management UI** with:
- **Inbox** (`/alerts`): Filterable, searchable, sortable alerts table
- **Details** (`/alerts/:id`): Full alert info, evidence list, acknowledge action
- **States**: Loading, error (with retry), empty, not-found
- **Typing**: Strict TypeScript, no `any`
- **Tests**: 3 behavioral Jest + RTL tests

---

## 🚀 Get Started in 3 Steps

### 1. Read the Specification (10 min)
```bash
# Review what you're building:
cat spec.md
```

### 2. Review Setup Guide (5 min)
```bash
# See directory structure and implementation phases:
cat .specify/setup/SETUP.md
```

### 3. Start Implementation
```bash
# Install dependencies (already configured in package.json)
npm install

# Start dev server
npm run dev

# Run tests (as you build)
npm test -- --watch
```

---

## 📁 Project Structure

```
src/
├── types/alerts.ts              # Type definitions (Severity, Alert, Evidence, etc.)
├── api/                         # Mock API layer
│   ├── mockData.ts
│   └── mockAPI.ts
├── pages/                       # Route components
│   ├── InboxPage.tsx
│   └── DetailsPage.tsx
├── components/                  # Shared UI components
│   ├── AlertsTable.tsx
│   ├── FiltersBar.tsx
│   ├── EvidenceList.tsx
│   ├── AcknowledgeButton.tsx
│   └── StateMessages.tsx
├── utils/                       # Pure functions (testable)
│   ├── filterAndSearch.ts
│   ├── sortAlerts.ts
│   └── dateFormat.ts
├── __tests__/                   # 3 behavioral tests
│   ├── filterAndSearch.test.ts
│   ├── sorting.test.ts
│   └── acknowledgeFlow.test.ts
└── App.tsx                      # Router config
```

---

## 🎯 Key Features (Core Only)

### Inbox (`/alerts`)
- ✅ Table with columns: Severity, Title, Status, Agent, Environment, Created
- ✅ Filters: Severity (multi-select), Status (open/acknowledged/all), Search (title + agent)
- ✅ Sorting: By createdAt (default newest) or severity; active sort indicated
- ✅ States: Loading, error (with retry), empty, success

### Details (`/alerts/:id`)
- ✅ Display: Title, severity, status, summary, actor, created time, evidence list
- ✅ Evidence: Each shows kind, timestamp, snippet
- ✅ Acknowledge: Works when open; disabled when acknowledged
- ✅ Navigation: Back to inbox preserves filters via query params
- ✅ Edge case: Unknown ID shows 404 message with back link

---

## 🧪 Testing Requirements

**Write exactly 3 behavioral tests**:

1. **Filtering & Search**: Multi-select severity + status + search = AND logic
   - `src/__tests__/filterAndSearch.test.ts`

2. **Sorting & Active Indicator**: Sort by createdAt/severity; visual indication
   - `src/__tests__/sorting.test.ts`

3. **Acknowledge Flow**: Button disabled when acknowledged; loading state + error handling
   - `src/__tests__/acknowledgeFlow.test.ts`

```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

---

## 📊 Tech Stack

- **React** 19.x (with Hooks)
- **TypeScript** (strict mode)
- **React Router** 7.x
- **Tailwind CSS** 4.x + shadcn/ui
- **lucide-react** (icons)
- **Jest** + **React Testing Library**
- **Vite** (dev server)

**No Redux, Zustand, or query libraries** – state is simple and explicit (React hooks + URL params).

---

## ✅ Acceptance Criteria

Your implementation is complete when:

1. ✅ Inbox displays alerts table with all required columns
2. ✅ Filters combine correctly (AND logic); search is case-insensitive
3. ✅ Sorting works; active sort visually indicated; severity order (low < medium < high < critical)
4. ✅ Loading, error (with retry), empty states all functional
5. ✅ Details page loads by ID; handles unknown IDs (404 message + back link)
6. ✅ Acknowledge button works when open; disabled when acknowledged
7. ✅ Back from details preserves inbox filters/sort via query params
8. ✅ No dead or misleading clickable elements
9. ✅ Code is typed (no `any`), readable, minimal duplication
10. ✅ 3 meaningful Jest + RTL tests pass

---

## 🔧 Development Commands

```bash
# Install deps
npm install

# Start dev server (http://localhost:5173)
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Lint code
npm run lint

# Preview production build
npm preview
```

---

## 📖 Reference Documents

| Document | Purpose |
|----------|---------|
| [spec.md](spec.md) | Full specification (15 sections, 366 lines) |
| [.specify/memory/constitution.md](.specify/memory/constitution.md) | Development principles (4 NON-NEGOTIABLE) |
| [.specify/setup/SETUP.md](.specify/setup/SETUP.md) | Setup guide with phases 1–11 |
| [.specify/checklists/spec-quality.md](.specify/checklists/spec-quality.md) | Quality validation checklist |

---

## 💡 Implementation Tips

### Start with Types & Mocks
1. Define `Alert`, `AlertDetails`, `Evidence` types in `src/types/alerts.ts`
2. Create mock data in `src/api/mockData.ts` (exactly as per assignment)
3. Create mock API in `src/api/mockAPI.ts` (with simulated delay)

### Then Implement Utilities (Testable)
1. `filterAndSearchAlerts()` in `src/utils/filterAndSearch.ts`
2. `sortAlerts()` in `src/utils/sortAlerts.ts`
3. Write tests for these first (fastest feedback loop)

### Then Build Components
1. Router + page structure (InboxPage, DetailsPage)
2. AlertsTable (sortable, clickable)
3. FiltersBar (severity, status, search)
4. State message components (loading, error, empty, not-found)
5. AcknowledgeButton (non-optimistic, loading, error)

### Query Params for Navigation
Use URL query params as source of truth for inbox state:
```
/alerts?severity=high&severity=critical&status=open&q=deploy&sort=createdAt&order=desc
```

---

## ⚠️ Non-Negotiable Principles

From [constitution.md](.specify/memory/constitution.md):

1. **Clean Code** – Readable, typed, single-purpose functions
2. **Responsive Design** – Works on mobile, tablet, desktop
3. **Simple UX** – Actions obvious, feedback immediate
4. **Minimal Dependencies** – Every dependency justified

---

## ❓ FAQ

**Q: Should I use Redux/Zustand?**  
A: No. Use React hooks for local state. URL query params are the source of truth for inbox filters.

**Q: Should I use React Query?**  
A: No. Constitution says "simple and explicit" – use `useState` + `useEffect` for fetching.

**Q: How many tests?**  
A: Exactly 3 behavioral tests. See testing section above.

**Q: Can I build bonus features?**  
A: Not for core submission. Focus on inbox + details + acknowledge first.

**Q: Where do I put the types?**  
A: `src/types/alerts.ts` (strict typing throughout).

---

## 🎬 Next Steps

1. ✅ Read [spec.md](spec.md) – understand requirements
2. ✅ Read [SETUP.md](.specify/setup/SETUP.md) – follow phases 1–5
3. 🚀 Create directory structure + types
4. 🚀 Implement mock API layer
5. 🚀 Write pure utility functions + tests
6. 🚀 Build components and pages
7. 🚀 Verify all 15 acceptance criteria
8. 🚀 Submit with spec.md, QA.md, README, tests, code

---

**Ready to build?** Start with step 1: `npm install && npm run dev`

Good luck! 🚀
