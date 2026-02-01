import { useState, useEffect, useCallback } from 'react';
import type { AlertDetails } from '../types/alerts';
import type { APIError } from '../api/interface';
import { alertService } from '../api';

interface UseAlertDetailsResult {
  details: AlertDetails | null;
  loading: boolean;
  error: APIError | null;
  refetch: () => Promise<void>;
}

/**
 * Hook for fetching alert details by ID
 * Handles loading, error, and not-found states
 * Only refetches when ID changes
 */
export function useAlertDetails(id: string | undefined): UseAlertDetailsResult {
  const [details, setDetails] = useState<AlertDetails | null>(null);
  const [loading, setLoading] = useState(!!id);
  const [error, setError] = useState<APIError | null>(null);

  const refetch = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    setError(null);
    try {
      const data = await alertService.getAlertDetails(id);
      setDetails(data);
    } catch (err: unknown) {
      setError(err as APIError);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { details, loading, error, refetch };
}
