import React, { useState } from 'react';
import type { Alert } from '../types/alerts';
import { alertService } from '../api';
import { ErrorState, LoadingState } from './StateMessages';

interface AcknowledgeButtonProps {
  alert: Alert;
  onSuccess: () => void;
}

export const AcknowledgeButton: React.FC<AcknowledgeButtonProps> = ({
  alert,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAcknowledge = async () => {
    setLoading(true);
    setError(null);

    try {
      await alertService.acknowledgeAlert(alert.id);
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to acknowledge alert');
      setLoading(false);
    }
  };

  const isDisabled = alert.status === 'acknowledged' || loading;

  return (
    <div className="space-y-3">
      {error && (
        <ErrorState
          message={error}
          onRetry={handleAcknowledge}
        />
      )}
      <button
        onClick={handleAcknowledge}
        disabled={isDisabled}
        className={`inline-flex items-center gap-2 rounded-md px-4 py-2 font-medium transition-colors ${isDisabled
            ? 'cursor-not-allowed bg-muted text-muted-foreground'
            : 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20'
          }`}
      >
        {loading && <LoadingState message="" />}
        {alert.status === 'acknowledged'
          ? '✓ Acknowledged'
          : loading
            ? 'Acknowledging...'
            : 'Acknowledge'}
      </button>
    </div>
  );
};
