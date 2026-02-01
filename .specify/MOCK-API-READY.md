# Mock API Service - Implementation Complete

**Status**: ✅ **READY FOR USE**

## Created Files

### 1. Type Definitions
- **[src/types/alerts.ts](../src/types/alerts.ts)** - Domain types (Alert, Evidence, AlertDetails)
- **[src/api/types.ts](../src/api/types.ts)** - Service interface (IAlertService, APIError)

### 2. Mock API Implementation
- **[src/api/mockData.ts](../src/api/mockData.ts)** - 7 sample alerts with evidence (static seed data)
- **[src/api/mockAlertService.ts](../src/api/mockAlertService.ts)** - MockAlertService implementation (300ms delay, error simulation)
- **[src/api/index.ts](../src/api/index.ts)** - Singleton export point

### 3. React Hooks
- **[src/hooks/useAlerts.ts](../src/hooks/useAlerts.ts)** - Fetch all alerts
- **[src/hooks/useAlertDetails.ts](../src/hooks/useAlertDetails.ts)** - Fetch single alert by ID
- **[src/hooks/index.ts](../src/hooks/index.ts)** - Hooks export point

### 4. Documentation
- **[.specify/plans/API-SERVICE-INTERFACE.md](.specify/plans/API-SERVICE-INTERFACE.md)** - Complete reference guide

---

## Service Architecture

```
┌────────────────────────────────────────────┐
│         React Components                    │
│   (InboxPage, DetailsPage, etc.)           │
└──────────────────┬─────────────────────────┘
                   │ uses hooks
┌──────────────────▼─────────────────────────┐
│         React Hooks (useAlerts)             │
│   (loading, error, refetch states)         │
└──────────────────┬─────────────────────────┘
                   │ calls
┌──────────────────▼─────────────────────────┐
│    IAlertService Interface                  │
│   (abstract contract - language agnostic)  │
└──────────────────┬─────────────────────────┘
                   │ implements
┌──────────────────▼─────────────────────────┐
│  MockAlertService (Singleton Instance)      │
│   (300ms delay, error simulation)          │
└──────────────────┬─────────────────────────┘
                   │ returns
┌──────────────────▼─────────────────────────┐
│         Alert | AlertDetails                │
│    (typed domain models)                   │
└────────────────────────────────────────────┘
```

---

## Quick Usage Examples

### Example 1: Use in InboxPage

```typescript
import { useAlerts } from '../hooks';

export function InboxPage() {
  const { alerts, loading, error, refetch } = useAlerts();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  if (alerts.length === 0) return <div>No alerts</div>;

  return (
    <table>
      <tbody>
        {alerts.map(alert => (
          <tr key={alert.id}>
            <td>{alert.title}</td>
            <td>{alert.severity}</td>
            <td>{alert.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

### Example 2: Use in DetailsPage

```typescript
import { useAlertDetails } from '../hooks';
import { useParams } from 'react-router-dom';

export function DetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { details, loading, error } = useAlertDetails(id);

  if (loading) return <div>Loading alert details...</div>;
  if (error?.code === 'NOT_FOUND') return <div>Alert not found</div>;
  if (error) return <div>Error: {error.message}</div>;
  if (!details) return null;

  return (
    <div>
      <h1>{details.title}</h1>
      <p>Severity: {details.severity}</p>
      <p>Status: {details.status}</p>
      <h3>Evidence ({details.evidence.length})</h3>
      <ul>
        {details.evidence.map(ev => (
          <li key={ev.id}>{ev.kind}: {ev.snippet}</li>
        ))}
      </ul>
    </div>
  );
}
```

### Example 3: Use in AcknowledgeButton

```typescript
import { useState } from 'react';
import { alertService } from '../api';

export function AcknowledgeButton({ alert, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAck = async () => {
    setLoading(true);
    setError(null);
    try {
      await alertService.acknowledgeAlert(alert.id);
      onSuccess(); // Refresh parent
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button 
        onClick={handleAck}
        disabled={alert.status === 'acknowledged' || loading}
      >
        {loading ? 'Acknowledging...' : 'Acknowledge'}
      </button>
      {error && <div className="error">{error.message}</div>}
    </div>
  );
}
```

---

## API Methods

### getAlerts()
Fetches all alerts with mock data

```typescript
const alerts: Alert[] = await alertService.getAlerts();
```

**Returns**: `Promise<Alert[]>`  
**Throws**: `APIError` (code: 'INTERNAL_ERROR' if simulated)

### getAlertDetails(id)
Fetches single alert with evidence

```typescript
const details: AlertDetails = await alertService.getAlertDetails('ALT-001');
```

**Parameters**: `id: string`  
**Returns**: `Promise<AlertDetails>`  
**Throws**: `APIError` (code: 'NOT_FOUND' or 'INTERNAL_ERROR')

### acknowledgeAlert(id)
Acknowledges an alert (sets status to "acknowledged")

```typescript
const updated: Alert = await alertService.acknowledgeAlert('ALT-001');
```

**Parameters**: `id: string`  
**Returns**: `Promise<Alert>`  
**Throws**: `APIError` (code: 'NOT_FOUND', 'BAD_REQUEST', or 'INTERNAL_ERROR')

### setErrorSimulation(enabled, code)
Enable/disable error simulation for testing

```typescript
alertService.setErrorSimulation(true, 'NOT_FOUND');
// Now all API calls will throw NOT_FOUND error

alertService.setErrorSimulation(false);
// Disable error simulation
```

---

## Mock Data Overview

**7 Sample Alerts** with full variance:

| ID | Severity | Status | Evidence Count | Use Case |
|---|---|---|---|---|
| ALT-001 | critical | open | 3 | Security incident (SSH) |
| ALT-002 | high | open | 5 | Performance issue (memory) |
| ALT-003 | medium | acknowledged | 1 | Certificate expiration |
| ALT-004 | high | open | 2 | Disk space critical |
| ALT-005 | low | open | 4 | Slow query |
| ALT-006 | high | open | 2 | Backup failure |
| ALT-007 | low | acknowledged | 1 | Rate limiting |

Each alert includes:
- ✅ ID (ALT-001 format)
- ✅ Title (descriptive)
- ✅ Severity (critical, high, medium, low)
- ✅ Status (open, acknowledged)
- ✅ createdAt (ISO 8601, recent timestamps)
- ✅ actor (source system)
- ✅ summary (description)
- ✅ evidenceCount (number of evidence items)
- ✅ evidence[] (for AlertDetails - varies by alert)

---

## Testing with Error Simulation

### Test 1: Normal Flow (Happy Path)
```typescript
describe('useAlerts', () => {
  it('should fetch alerts successfully', async () => {
    const { result } = renderHook(() => useAlerts());
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    expect(result.current.alerts.length).toBeGreaterThan(0);
    expect(result.current.error).toBeNull();
  });
});
```

### Test 2: Error Handling
```typescript
it('should handle API errors', async () => {
  alertService.setErrorSimulation(true, 'INTERNAL_ERROR');
  
  const { result } = renderHook(() => useAlerts());
  
  await waitFor(() => {
    expect(result.current.loading).toBe(false);
  });
  
  expect(result.current.error?.code).toBe('INTERNAL_ERROR');
  expect(result.current.alerts.length).toBe(0);
  
  alertService.setErrorSimulation(false);
});
```

### Test 3: Not Found Error
```typescript
it('should handle 404 when alert not found', async () => {
  alertService.setErrorSimulation(true, 'NOT_FOUND');
  
  const { result } = renderHook(() => useAlertDetails('INVALID-ID'));
  
  await waitFor(() => {
    expect(result.current.loading).toBe(false);
  });
  
  expect(result.current.error?.code).toBe('NOT_FOUND');
  expect(result.current.details).toBeNull();
  
  alertService.setErrorSimulation(false);
});
```

---

## File Structure Summary

```
src/
├── types/
│   └── alerts.ts              ✅ Domain types
│
├── api/
│   ├── types.ts               ✅ Service interface
│   ├── mockData.ts            ✅ Static mock data (7 alerts)
│   ├── mockAlertService.ts    ✅ Service implementation
│   └── index.ts               ✅ Singleton export
│
└── hooks/
    ├── useAlerts.ts           ✅ Hook for all alerts
    ├── useAlertDetails.ts     ✅ Hook for single alert
    └── index.ts               ✅ Hooks export
```

---

## Why This Architecture?

✅ **Type Safe**: Full TypeScript support  
✅ **Mockable**: Interface-based design  
✅ **Testable**: Error simulation built-in  
✅ **Scalable**: Easy swap to real API  
✅ **Reusable**: Hooks work in any component  
✅ **Clean**: Separation of concerns  
✅ **Reactive**: React hooks handle state  

---

## Next Steps

1. **Import in components**: Use `useAlerts()` and `useAlertDetails()`
2. **Build UI**: Create AlertsTable, DetailsView, etc.
3. **Write tests**: Use error simulation for test cases
4. **Integrate routing**: Link between InboxPage ↔ DetailsPage
5. **Add filters/sort**: Apply to `alerts` array before rendering
6. **Deploy**: Service layer ready for real API swap

---

**All files created and ready for use.** 🚀

Reference: [API-SERVICE-INTERFACE.md](API-SERVICE-INTERFACE.md) for complete documentation
