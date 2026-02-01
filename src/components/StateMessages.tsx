import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle, Inbox } from 'lucide-react';

/**
 * Loading state component
 * Displays skeleton placeholder rows
 */
export const LoadingState: React.FC<{ message?: string }> = ({
  message = 'Loading alerts...',
}) => (
  <div className="flex items-center justify-center py-12">
    <div className="text-center">
      <div className="mb-4 inline-block">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary shadow-[0_0_15px_rgba(34,197,94,0.3)]" />
      </div>
      <p className="text-muted-foreground">{message}</p>
    </div>
  </div>
);

/**
 * Error state component
 * Displays error message with retry action
 */
export const ErrorState: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => (
  <div className="flex items-center justify-center py-12">
    <div className="text-center">
      <AlertCircle className="mx-auto mb-4 h-12 w-12 text-destructive" />
      <p className="mb-4 text-muted-foreground">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
        >
          Try Again
        </button>
      )}
    </div>
  </div>
);

/**
 * Empty state component
 * Displays when no alerts match filters
 */
export const EmptyState: React.FC<{
  message?: string;
  onClearFilters?: () => void;
}> = ({ message = 'No alerts match your filters', onClearFilters }) => (
  <div className="flex items-center justify-center py-12">
    <div className="text-center">
      <Inbox className="mx-auto mb-4 h-12 w-12 text-muted-foreground/50" />
      <p className="mb-4 text-muted-foreground">{message}</p>
      {onClearFilters && (
        <button
          onClick={onClearFilters}
          className="inline-block rounded-md bg-muted px-4 py-2 text-foreground hover:bg-muted/80 border border-border"
        >
          Clear Filters
        </button>
      )}
    </div>
  </div>
);

/**
 * Not found state component
 * Displays 404 message with link back to inbox
 */
export const NotFoundState: React.FC<{
  alertId?: string;
  title?: string;
  message?: string;
  showBackButton?: boolean;
}> = ({
  alertId,
  title = 'Alert Not Found',
  message,
  showBackButton = true
}) => {
    const defaultMessage = alertId
      ? `Alert "${alertId}" does not exist.`
      : 'The alert you are looking for does not exist.';

    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-orange-500" />
          <h2 className="mb-2 text-xl font-semibold text-foreground">{title}</h2>
          <p className="mb-6 text-muted-foreground">
            {message || defaultMessage}
          </p>
          {showBackButton && (
            <Link
              to="/alerts"
              className="inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
            >
              Back to Alerts
            </Link>
          )}
        </div>
      </div>
    );
  };

/**
 * Success state component (for acknowledge action)
 */
export const SuccessState: React.FC<{ message?: string }> = ({
  message = 'Alert acknowledged successfully',
}) => (
  <div className="rounded-lg bg-green-500/10 p-4 border border-green-500/20">
    <div className="flex items-center gap-3">
      <CheckCircle className="h-5 w-5 text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]" />
      <p className="text-green-400">{message}</p>
    </div>
  </div>
);
