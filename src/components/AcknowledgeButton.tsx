import React from 'react';
import type { Alert } from '../types/alerts';
import { CheckCircle, ShieldCheck, Loader2 } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface AcknowledgeButtonProps {
  alert: Alert;
  onAcknowledge: () => void;
  isLoading?: boolean;
}

export const AcknowledgeButton: React.FC<AcknowledgeButtonProps> = ({
  alert,
  onAcknowledge,
  isLoading = false,
}) => {
  const isDisabled = alert.status === 'acknowledged' || isLoading;

  return (
    <div className="space-y-3 w-full">
      <button
        onClick={onAcknowledge}
        disabled={isDisabled}
        className={twMerge(
          "relative flex w-full items-center justify-center gap-3 rounded-xl px-8 py-4 text-base font-bold tracking-wide transition-all duration-200",
          isLoading
            ? "cursor-wait bg-blue-500 text-white shadow-lg shadow-blue-500/30 border border-blue-400/20"
            : alert.status === 'acknowledged'
            ? "cursor-not-allowed bg-muted text-muted-foreground"
            : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 hover:scale-[1.01] active:scale-[0.99] border border-blue-400/20"
        )}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-6 w-6 animate-spin" />
            Processing...
          </>
        ) : alert.status === 'acknowledged' ? (
          <>
            <ShieldCheck className="h-6 w-6" />
            Alert Acknowledged
          </>
        ) : (
          <>
            <CheckCircle className="h-6 w-6" />
            Acknowledge Alert
          </>
        )}
      </button>
    </div>
  );
};
