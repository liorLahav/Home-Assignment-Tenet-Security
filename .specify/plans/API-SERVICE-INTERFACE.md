# Mock API Service Interface

**Purpose**: Define the service interface and implementation for all data fetching  
**Status**: Complete | Ready for use  
**Reference**: [mock-api.md](mock-api.md)

---

## Service Architecture

### Layer 1: Service Interface (Abstract)
```typescript
// src/api/types.ts

export interface IAlertService {
  // Fetch all alerts
  getAlerts(): Promise<Alert[]>;
  
  // Fetch single alert by ID with evidence
  getAlertDetails(id: string): Promise<AlertDetails>;
  
  // Acknowledge an alert
  acknowledgeAlert(id: string): Promise<Alert>;
  
  // For testing: simulate errors
  setErrorSimulation(enabled: boolean, code?: string): void;
}
```

### Layer 2: Mock Implementation
```typescript
// src/api/mockAlertService.ts

import { IAlertService } from './types';
import { Alert, AlertDetails, APIError } from '../types/alerts';
import { mockAlerts, mockAlertDetails } from './mockData';

export class MockAlertService implements IAlertService {
  private networkDelay = 300; // ms
  private simulateError = false;
  private errorCode: string | null = null;

  async getAlerts(): Promise<Alert[]> {
    return this._simulateNetworkDelay(() => {
      if (this.simulateError) {
        throw this._createError(this.errorCode || 'INTERNAL_ERROR');
      }
      return [...mockAlerts];
    });
  }

  async getAlertDetails(id: string): Promise<AlertDetails> {
    return this._simulateNetworkDelay(() => {
      if (this.simulateError) {
        throw this._createError(this.errorCode || 'INTERNAL_ERROR');
      }
      
      const details = mockAlertDetails[id];
      if (!details) {
        throw this._createError('NOT_FOUND', `Alert ${id} not found`);
      }
      
      return JSON.parse(JSON.stringify(details));
    });
  }

  async acknowledgeAlert(id: string): Promise<Alert> {
    return this._simulateNetworkDelay(() => {
      if (this.simulateError) {
        throw this._createError(this.errorCode || 'INTERNAL_ERROR');
      }

      const alert = mockAlerts.find((a) => a.id === id);
      if (!alert) {
        throw this._createError('NOT_FOUND', `Alert ${id} not found`);
      }

      if (alert.status !== 'open') {
        throw this._createError('BAD_REQUEST', 'Alert is already acknowledged');
      }

      alert.status = 'acknowledged';
      return JSON.parse(JSON.stringify(alert));
    });
  }

  setErrorSimulation(enabled: boolean, code?: string): void {
    this.simulateError = enabled;
    this.errorCode = code || null;
  }

  // Private helpers

  private async _simulateNetworkDelay<T>(fn: () => T): Promise<T> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          resolve(fn());
        } catch (err) {
          reject(err);
        }
      }, this.networkDelay);
    });
  }

  private _createError(code: string, message?: string): APIError {
    const messages: Record<string, string> = {
      NOT_FOUND: 'Alert not found',
      BAD_REQUEST: 'Invalid request',
      INTERNAL_ERROR: 'Internal server error',
    };

    return {
      code,
      message: message || messages[code] || 'Unknown error',
    };
  }
}

// Export singleton instance
export const alertService = new MockAlertService();
```

### Layer 3: Usage (Dependency Injection)
```typescript
// src/api/useAlerts.ts (hook example)

import { useState, useEffect } from 'react';
import { Alert, APIError } from '../types/alerts';
import { alertService } from './mockAlertService';

export function useAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<APIError | null>(null);

  const fetchAlerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await alertService.getAlerts();
      setAlerts(data);
    } catch (err: any) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  return { alerts, loading, error, refetch: fetchAlerts };
}
```

---

## Complete Implementation Files

### File 1: Service Types Interface

**Location**: `src/api/types.ts`

```typescript
import { Alert, AlertDetails } from '../types/alerts';

export interface APIError {
  code: string;
  message: string;
}

export interface IAlertService {
  /**
   * Fetch all alerts
   * @throws APIError with code 'INTERNAL_ERROR'
   */
  getAlerts(): Promise<Alert[]>;

  /**
   * Fetch alert details by ID including evidence
   * @throws APIError with code 'NOT_FOUND' if alert doesn't exist
   * @throws APIError with code 'INTERNAL_ERROR'
   */
  getAlertDetails(id: string): Promise<AlertDetails>;

  /**
   * Acknowledge an alert (change status to "acknowledged")
   * @throws APIError with code 'NOT_FOUND' if alert doesn't exist
   * @throws APIError with code 'BAD_REQUEST' if already acknowledged
   * @throws APIError with code 'INTERNAL_ERROR'
   */
  acknowledgeAlert(id: string): Promise<Alert>;

  /**
   * Enable/disable error simulation for testing
   * @param enabled - Whether to simulate errors
   * @param code - Error code to simulate (NOT_FOUND, BAD_REQUEST, INTERNAL_ERROR)
   */
  setErrorSimulation(enabled: boolean, code?: string): void;
}
```

### File 2: Mock Service Implementation

**Location**: `src/api/mockAlertService.ts`

```typescript
import { IAlertService, APIError } from './types';
import { Alert, AlertDetails } from '../types/alerts';
import { mockAlerts, mockAlertDetails } from './mockData';

const NETWORK_DELAY = 300; // milliseconds

/**
 * Mock implementation of IAlertService
 * Serves static data with simulated network delay
 */
export class MockAlertService implements IAlertService {
  private simulateError = false;
  private errorCode: string | null = null;

  async getAlerts(): Promise<Alert[]> {
    return this._withNetworkDelay(async () => {
      if (this.simulateError) {
        throw this._createError(this.errorCode || 'INTERNAL_ERROR');
      }
      return this._deepCopy(mockAlerts);
    });
  }

  async getAlertDetails(id: string): Promise<AlertDetails> {
    return this._withNetworkDelay(async () => {
      if (this.simulateError) {
        throw this._createError(this.errorCode || 'INTERNAL_ERROR');
      }

      const details = mockAlertDetails[id];
      if (!details) {
        throw this._createError('NOT_FOUND', `Alert ${id} not found`);
      }

      return this._deepCopy(details);
    });
  }

  async acknowledgeAlert(id: string): Promise<Alert> {
    return this._withNetworkDelay(async () => {
      if (this.simulateError) {
        throw this._createError(this.errorCode || 'INTERNAL_ERROR');
      }

      const alert = mockAlerts.find((a) => a.id === id);
      if (!alert) {
        throw this._createError('NOT_FOUND', `Alert ${id} not found`);
      }

      if (alert.status !== 'open') {
        throw this._createError(
          'BAD_REQUEST',
          'Alert is already acknowledged'
        );
      }

      // Mutate in-memory state
      alert.status = 'acknowledged';
      return this._deepCopy(alert);
    });
  }

  setErrorSimulation(enabled: boolean, code?: string): void {
    this.simulateError = enabled;
    this.errorCode = code || null;
  }

  // Private methods

  private async _withNetworkDelay<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      setTimeout(async () => {
        try {
          const result = await fn();
          resolve(result);
        } catch (err) {
          reject(err);
        }
      }, NETWORK_DELAY);
    });
  }

  private _deepCopy<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
  }

  private _createError(code: string, message?: string): APIError {
    const defaultMessages: Record<string, string> = {
      NOT_FOUND: 'Alert not found',
      BAD_REQUEST: 'Invalid request',
      INTERNAL_ERROR: 'Internal server error',
    };

    return {
      code,
      message: message || defaultMessages[code] || 'Unknown error',
    };
  }
}

// Singleton instance
export const alertService = new MockAlertService();
```

### File 3: Service Hooks

**Location**: `src/hooks/useAlerts.ts`

```typescript
import { useState, useEffect } from 'react';
import { Alert, APIError } from '../types/alerts';
import { alertService } from '../api/mockAlertService';

interface UseAlertsResult {
  alerts: Alert[];
  loading: boolean;
  error: APIError | null;
  refetch: () => Promise<void>;
}

/**
 * Hook for fetching all alerts
 * Manages loading and error states
 */
export function useAlerts(): UseAlertsResult {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<APIError | null>(null);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await alertService.getAlerts();
      setAlerts(data);
    } catch (err: any) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, []);

  return { alerts, loading, error, refetch };
}
```

**Location**: `src/hooks/useAlertDetails.ts`

```typescript
import { useState, useEffect } from 'react';
import { AlertDetails, APIError } from '../types/alerts';
import { alertService } from '../api/mockAlertService';

interface UseAlertDetailsResult {
  details: AlertDetails | null;
  loading: boolean;
  error: APIError | null;
  refetch: () => Promise<void>;
}

/**
 * Hook for fetching alert details by ID
 * Handles loading, error, and not-found states
 */
export function useAlertDetails(id: string | undefined): UseAlertDetailsResult {
  const [details, setDetails] = useState<AlertDetails | null>(null);
  const [loading, setLoading] = useState(!!id);
  const [error, setError] = useState<APIError | null>(null);

  const refetch = async () => {
    if (!id) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await alertService.getAlertDetails(id);
      setDetails(data);
    } catch (err: any) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, [id]);

  return { details, loading, error, refetch };
}
```

---

## Usage Examples

### Example 1: Inbox Page

```typescript
// src/pages/InboxPage.tsx

import { useAlerts } from '../hooks/useAlerts';
import { AlertsTable } from '../components/AlertsTable';
import { FiltersBar } from '../components/FiltersBar';
import { LoadingState, ErrorState, EmptyState } from '../components/StateMessages';

export function InboxPage() {
  const { alerts, loading, error, refetch } = useAlerts();

  if (loading) {
    return <LoadingState message="Loading alerts..." />;
  }

  if (error) {
    return (
      <ErrorState 
        message={error.message} 
        onRetry={refetch}
      />
    );
  }

  if (alerts.length === 0) {
    return <EmptyState message="No alerts match your filters" />;
  }

  return (
    <>
      <FiltersBar />
      <AlertsTable alerts={alerts} />
    </>
  );
}
```

### Example 2: Details Page

```typescript
// src/pages/DetailsPage.tsx

import { useParams } from 'react-router-dom';
import { useAlertDetails } from '../hooks/useAlertDetails';
import { AlertInfo } from '../components/AlertInfo';
import { EvidenceList } from '../components/EvidenceList';
import { AcknowledgeButton } from '../components/AcknowledgeButton';
import { LoadingState, ErrorState, NotFoundState } from '../components/StateMessages';

export function DetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { details, loading, error, refetch } = useAlertDetails(id);

  if (loading) {
    return <LoadingState message="Loading alert details..." />;
  }

  if (error?.code === 'NOT_FOUND') {
    return <NotFoundState alertId={id} />;
  }

  if (error) {
    return (
      <ErrorState 
        message={error.message} 
        onRetry={refetch}
      />
    );
  }

  if (!details) {
    return null;
  }

  return (
    <>
      <AlertInfo alert={details} />
      <EvidenceList evidence={details.evidence} />
      <AcknowledgeButton 
        alert={details} 
        onAcknowledge={refetch}
      />
    </>
  );
}
```

### Example 3: Acknowledge Button

```typescript
// src/components/AcknowledgeButton.tsx

import { useState } from 'react';
import { Alert, APIError } from '../types/alerts';
import { alertService } from '../api/mockAlertService';

interface Props {
  alert: Alert;
  onAcknowledge: () => void;
}

export function AcknowledgeButton({ alert, onAcknowledge }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<APIError | null>(null);

  const handleAck = async () => {
    setLoading(true);
    setError(null);

    try {
      await alertService.acknowledgeAlert(alert.id);
      onAcknowledge();
    } catch (err: any) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const isDisabled = alert.status === 'acknowledged' || loading;

  return (
    <div>
      <button
        onClick={handleAck}
        disabled={isDisabled}
        className={isDisabled ? 'btn-disabled' : 'btn-primary'}
      >
        {loading && <Spinner />}
        {alert.status === 'acknowledged' ? 'Acknowledged' : 'Acknowledge'}
      </button>

      {error && (
        <div className="error-message">
          {error.message}
          <button onClick={handleAck}>Retry</button>
        </div>
      )}
    </div>
  );
}
```

### Example 4: Testing with Error Simulation

```typescript
// src/hooks/useAlerts.test.ts

import { renderHook, waitFor } from '@testing-library/react';
import { useAlerts } from './useAlerts';
import { alertService } from '../api/mockAlertService';

describe('useAlerts', () => {
  afterEach(() => {
    alertService.setErrorSimulation(false);
  });

  it('fetches alerts successfully', async () => {
    const { result } = renderHook(() => useAlerts());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.alerts.length).toBeGreaterThan(0);
    expect(result.current.error).toBeNull();
  });

  it('handles API errors', async () => {
    alertService.setErrorSimulation(true, 'INTERNAL_ERROR');

    const { result } = renderHook(() => useAlerts());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).not.toBeNull();
    expect(result.current.error?.code).toBe('INTERNAL_ERROR');
    expect(result.current.alerts.length).toBe(0);
  });
});
```

---

## Integration Flow

```
┌─────────────────────────────────────────────┐
│           Component Layer                    │
│  (InboxPage, DetailsPage, AcknowledgeBtn)   │
└──────────────────┬──────────────────────────┘
                   │ uses
┌──────────────────▼──────────────────────────┐
│            Hooks Layer                       │
│  (useAlerts, useAlertDetails)               │
└──────────────────┬──────────────────────────┘
                   │ calls
┌──────────────────▼──────────────────────────┐
│         Service Interface                    │
│  (IAlertService - abstract contract)        │
└──────────────────┬──────────────────────────┘
                   │ implements
┌──────────────────▼──────────────────────────┐
│      Mock Service Implementation             │
│  (MockAlertService - static data)           │
└──────────────────┬──────────────────────────┘
                   │ uses
┌──────────────────▼──────────────────────────┐
│           Data Layer                         │
│  (mockData: alerts, evidence)               │
└─────────────────────────────────────────────┘
```

---

## File Structure Summary

```
src/
├── types/
│   └── alerts.ts              # Domain types (Alert, Evidence, etc.)
│
├── api/
│   ├── types.ts               # Service interface (IAlertService)
│   ├── mockAlertService.ts    # Mock implementation
│   ├── mockData.ts            # Static seed data
│   └── index.ts               # Export singleton
│
├── hooks/
│   ├── useAlerts.ts           # Hook for fetching all alerts
│   └── useAlertDetails.ts     # Hook for fetching single alert
│
├── components/
│   ├── AlertsTable.tsx
│   ├── FiltersBar.tsx
│   ├── EvidenceList.tsx
│   ├── AcknowledgeButton.tsx
│   └── StateMessages.tsx
│
└── pages/
    ├── InboxPage.tsx
    └── DetailsPage.tsx
```

---

## Benefits of This Architecture

✅ **Clean Separation**: Interface separate from implementation  
✅ **Testable**: Easy to mock for unit tests  
✅ **Swappable**: Replace MockAlertService with real API service  
✅ **Type-Safe**: Full TypeScript support with strict types  
✅ **Error Handling**: Consistent error structure  
✅ **Loading States**: Built into hooks  
✅ **Reusable**: Hooks can be used in any component  
✅ **Error Simulation**: Test error paths easily  

---

## Migration to Real API

To switch to a real API, simply create a new implementation:

```typescript
// src/api/realAlertService.ts

export class RealAlertService implements IAlertService {
  private baseUrl = 'https://api.example.com';

  async getAlerts(): Promise<Alert[]> {
    const response = await fetch(`${this.baseUrl}/alerts`);
    if (!response.ok) throw new Error('Failed to fetch alerts');
    return response.json();
  }

  // ... other methods
}

// Update export in src/api/index.ts
export const alertService = new RealAlertService();
```

---

**Status**: ✅ Complete | Ready for Implementation

**Next**: Implement `src/types/alerts.ts`, then `src/api/mockData.ts`, then remaining files

Reference: [ROADMAP.md Phase A](../ROADMAP.md#phase-a-foundation-30-min)
