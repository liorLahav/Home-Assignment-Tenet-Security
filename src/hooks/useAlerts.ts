import { useState, useEffect } from 'react';
import type { Alert } from '../types/alerts';
import type { APIError } from '../api/interface';
import { alertService } from '../api';

interface UseAlertsResult {
  alerts: Alert[];
  loading: boolean;
  error: APIError | null;
  refetch: () => Promise<void>;
}

/**
 * Hook for fetching all alerts
 * Manages loading and error states
 * Automatically refetches on mount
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
    } catch (err) {
      setError(err as APIError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, []);

  return { alerts, loading, error, refetch };
}
