# Frontend Take-Home: Alerts Inbox

**Stack:** React + TypeScript  
**Expected time:** ~3–4 hours

Thanks for taking the time — this is meant to feel like a small, real slice of a security product. Doesn't have to be flashy, we care more about clear thinking, tidy code, and a UI that behaves like a real product (no misleading clicks, consistent interactions, solid edge cases).

---

## What We Care About

- **Spec-first thinking**: Can you articulate *what* you're building before you build it?
- **Production quality**: No dead UI, consistent patterns, proper state handling
- **Clean code**: Typed, testable, minimal duplication, clear component boundaries

---

## Deliverables

Please submit a repo (or zip) that includes:

| File | Purpose |
|------|---------|
| `SPEC.md` | Your plan (required — see format below) |
| `QA.md` | Your test approach + known issues (required) |
| `README.md` | How to run it (required) |
| Source code | The app |
| Automated tests | 2–3 meaningful tests |

---

## What to Build

A mini-app with three parts:

| Feature | Route / Location | Priority |
|---------|------------------|----------|
| **Alerts Inbox** | `/alerts` | Core |
| **Alert Details** | `/alerts/:id` | Core |
| **Draft Suppression Rule** | Form inside details page | Bonus Challenge |

Complete the **core features** first. The **bonus challenge** tests additional depth — a little more challenging but could be very interesting for both of us.

---

## Tooling

Use whatever you'd normally reach for:

- **UI / CSS**: Tailwind, styled-components, MUI, plain CSS — your choice
- **Routing**: React Router or similar
- **State**: Local state, context, Zustand, whatever fits
- **Testing**: Vitest, Jest, React Testing Library, Playwright — your call
- **API mocking**: Static JSON, MSW, in-memory — keep strict typing

Just be prepared to explain your choices.

---

## Data Contract

Use this exactly. Keep strict typing throughout.

```ts
type Severity = "low" | "medium" | "high" | "critical";
type AlertStatus = "open" | "acknowledged";

type Alert = {
  id: string;
  title: string;
  severity: Severity;
  status: AlertStatus;
  createdAt: string; // ISO string
  actor: {
    agentName: string;
    environment: "dev" | "staging" | "prod";
  };
  summary: string; // 1–3 sentences
  evidenceCount: number; // integer >= 0
};

type EvidenceKind = "tool_call" | "http" | "file";

type AlertDetails = Alert & {
  evidence: {
    id: string;
    kind: EvidenceKind;
    snippet: string;
    timestamp: string; // ISO string
  }[];
};
```

### Endpoints (mock these)

| Endpoint | Response |
|----------|----------|
| `GET /alerts` | `Alert[]` |
| `GET /alerts/:id` | `AlertDetails` |
| `POST /alerts/:id/ack` | Updated alert (simulated is fine) |

No auth required.

---

## Spec-Driven Development

We use a spec-driven approach: **define what you're building before you build it.**

With AI-assisted coding, generating code is easy. The hard part is *knowing what to build* — understanding requirements deeply, anticipating edge cases, and making intentional trade-offs. Your spec shows us how you think.

### Learn the Approach

Read this first: **[Spec-Driven Development with AI](https://github.blog/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/)**

The key insight: vague prompts force AI to guess at requirements — and some guesses will be wrong. A clear specification up front gives you (and any tools you use) clarity on what to build, how to build it, and in what order.

### Your `SPEC.md`

Create a `SPEC.md` that captures your plan before (or alongside) coding. You don't need to follow the article's format exactly — adapt it to what makes sense for this project. But it should demonstrate:

- **Clear problem understanding** — What are you building and why?
- **Defined scope** — What's in, what's out?
- **Edge cases identified** — What happens when things go wrong or are empty?
- **Technical approach** — How will you structure components, manage state, handle data flow?
- **Assumptions stated** — What wasn't specified that you had to decide?

If your approach changes during implementation, update the spec. We want to see your thinking evolve, not a polished-after-the-fact document.

---

## Feature Requirements

### 1. Alerts Inbox (`/alerts`) — Core

**Display:**
- List/table with columns: **Severity**, **Title**, **Status**, **Agent**, **Environment**, **Created time**

**Filtering:**
- Severity: multi-select (can select multiple)
- Status: open / acknowledged / all
- Search: case-insensitive substring match over **title + agentName**
- Filters combine with **AND** logic

**Sorting:**
- Default: newest first
- Allow sort by: `createdAt`, `severity`
- Active sort should be visually indicated

**States (all required):**
- Loading
- Error with retry action
- Empty: "No alerts match your filters"

**Product sense:**
- If something looks clickable, it must work
- Avoid "demo UI" — no buttons that do nothing

---

### 2. Alert Details (`/alerts/:id`) — Core

**Display:**
- Fetch by ID and render: title, severity, status, summary, actor info, createdAt
- Evidence list: kind + timestamp + snippet (for each evidence item)

**Acknowledge action:**
- Works when status is `open`
- Button should be visually distinct when already acknowledged (disabled, hidden, or different styling)
- Choose optimistic update or loading state — document your choice in `SPEC.md`

**Navigation:**
- Back to inbox should preserve filters/sort
- Preferred approach: URL query params (e.g., `/alerts?severity=high&status=open`)
- Explain your approach in `SPEC.md`

**Edge cases:**
- Handle missing/unknown ID gracefully (404-style message)

---

### 3. Draft Suppression Rule — Bonus Challenge ⭐

This is a bonus that tests form handling, validation, and attention to detail. We want to see this if you can get to it — strong submissions will include it.

A form inside the details page to draft a suppression rule for alerts like the current one.

**Form fields:**

| Field | Validation |
|-------|------------|
| `ruleName` | Required, 3–40 characters |
| `match.environment` | Required: dev / staging / prod |
| `match.agentName` | Optional string |
| `match.severityAtMost` | Required: select a severity level |
| `match.titleContains` | Optional string |
| `expiresInDays` | Required integer, 1–90 |

**Behavior:**
- Pre-fill where sensible (e.g., environment from current alert)
- Inline validation (show errors as user interacts)
- On submit: render a human-readable summary + JSON preview
- No persistence needed — just show what *would* be submitted

**Why this matters:** Real security products need ways to tune out noise. This tests whether you can build forms that feel intentional, validate correctly, and give users confidence in what they're about to do.

---

## QA Requirements

Create `QA.md` with:

1. **Manual checklist** (10–15 items you verified by hand)
2. **Edge cases tested** (what weird inputs/states did you try?)
3. **Known issues** (what's not perfect? what would you fix with more time?)

**Automated tests (2–3 minimum):**

Good candidates for testing:
- Filter/search logic
- Sorting behavior
- Form validation
- Summary/JSON output generation

---

## What We Look For

### ✅ Good signs

- `SPEC.md` shows genuine thinking — edge cases identified, trade-offs explained, assumptions stated
- Spec and code align — what you said you'd build is what you built
- Components have clear, single responsibilities
- Types are precise (no `any`, no over-broad unions)
- State is lifted only as high as needed
- Filter/sort logic is separated from UI (testable)
- Consistent patterns throughout (if you use custom hooks, use them everywhere)

### ❌ Red flags

- `SPEC.md` is generic boilerplate or clearly written after the code
- Spec says one thing, code does another
- Copy-pasted code with minor variations
- Buttons/links that don't do anything
- Inconsistent error handling (some places handle errors, others don't)
- `// TODO: implement` left in submitted code
- Types that mismatch the actual data
- `any` used to avoid thinking about types

---

## Acceptance Criteria

Your submission is "done" when:

1. Inbox renders alerts with correct fields and stable layout
2. Filters combine correctly (AND logic) and update results
3. Sorting works and active sort is visually indicated
4. Loading, error (with retry), and empty states all work correctly
5. Details route loads by ID and handles "not found" gracefully
6. Acknowledge updates status in UI appropriately
7. *(Bonus)* Rule form validates inline and generates correct summary + JSON
8. No dead or misleading clickable UI elements
9. Code is typed, readable, and avoids obvious duplication
10. `SPEC.md`, `QA.md`, README, and tests exist; app runs from README instructions

---

## Seed Data

Include these (or similar) in your mock API responses.

### Example `GET /alerts` response

```ts
export const alerts: Alert[] = [
  {
    id: "alrt_001",
    title: "Agent attempted to access production secrets",
    severity: "critical",
    status: "open",
    createdAt: "2026-01-18T09:12:34Z",
    actor: { agentName: "deploy-agent-02", environment: "prod" },
    summary:
      "The agent attempted to read environment variables matching secret patterns during a deployment workflow.",
    evidenceCount: 3,
  },
  {
    id: "alrt_002",
    title: "Suspicious outbound request to unknown domain",
    severity: "high",
    status: "open",
    createdAt: "2026-01-17T14:05:10Z",
    actor: { agentName: "support-agent-01", environment: "staging" },
    summary:
      "The agent issued an HTTP request to a domain not seen before in this environment.",
    evidenceCount: 2,
  },
  {
    id: "alrt_003",
    title: "Repeated tool-call failures (possible prompt loop)",
    severity: "medium",
    status: "acknowledged",
    createdAt: "2026-01-15T20:41:00Z",
    actor: { agentName: "sales-agent-01", environment: "dev" },
    summary:
      "The agent retried the same tool call multiple times with near-identical parameters.",
    evidenceCount: 4,
  },
];
```

### Example `GET /alerts/alrt_001` response

```ts
export const alertDetails_alrt_001: AlertDetails = {
  id: "alrt_001",
  title: "Agent attempted to access production secrets",
  severity: "critical",
  status: "open",
  createdAt: "2026-01-18T09:12:34Z",
  actor: { agentName: "deploy-agent-02", environment: "prod" },
  summary:
    "The agent attempted to read environment variables matching secret patterns during a deployment workflow.",
  evidenceCount: 3,
  evidence: [
    {
      id: "ev_001",
      kind: "tool_call",
      snippet: "tool=read_env keys=['AWS_SECRET_ACCESS_KEY','DB_PASSWORD']",
      timestamp: "2026-01-18T09:12:10Z",
    },
    {
      id: "ev_002",
      kind: "file",
      snippet: "Attempted read: /etc/secrets/prod.env (permission denied)",
      timestamp: "2026-01-18T09:12:22Z",
    },
    {
      id: "ev_003",
      kind: "tool_call",
      snippet: "tool=grep pattern='SECRET|TOKEN|PASSWORD' scope='process_env'",
      timestamp: "2026-01-18T09:12:34Z",
    },
  ],
};
```

---

Keep it simple, solid, and intentional. Good luck!
