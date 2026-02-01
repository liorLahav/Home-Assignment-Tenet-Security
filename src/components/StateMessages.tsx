import React from 'react';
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
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
      </div>
      <p className="text-gray-600">{message}</p>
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
      <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-600" />
      <p className="mb-4 text-gray-700">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-block rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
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
      <Inbox className="mx-auto mb-4 h-12 w-12 text-gray-400" />
      <p className="mb-4 text-gray-600">{message}</p>
      {onClearFilters && (
        <button
          onClick={onClearFilters}
          className="inline-block rounded-md bg-gray-200 px-4 py-2 text-gray-800 hover:bg-gray-300"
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
export const NotFoundState: React.FC<{ alertId?: string }> = ({ alertId }) => (
  <div className="flex items-center justify-center py-12">
    <div className="text-center">
      <AlertCircle className="mx-auto mb-4 h-12 w-12 text-orange-600" />
      <h2 className="mb-2 text-xl font-semibold text-gray-900">Alert Not Found</h2>
      <p className="mb-6 text-gray-600">
        {alertId ? `Alert "${alertId}" does not exist.` : 'The alert you are looking for does not exist.'}
      </p>
      <a
        href="/alerts"
        className="inline-block rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
      >
        Back to Alerts
      </a>
    </div>
  </div>
);

/**
 * Success state component (for acknowledge action)
 */
export const SuccessState: React.FC<{ message?: string }> = ({
  message = 'Alert acknowledged successfully',
}) => (
  <div className="rounded-lg bg-green-50 p-4">
    <div className="flex items-center gap-3">
      <CheckCircle className="h-5 w-5 text-green-600" />
      <p className="text-green-800">{message}</p>
    </div>
  </div>
);
