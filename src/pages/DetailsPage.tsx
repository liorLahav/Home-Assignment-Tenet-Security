import React from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAlertDetails } from '../hooks/useAlertDetails';
import {
  EvidenceList,
  AcknowledgeButton,
  LoadingState,
  ErrorState,
  NotFoundState,
} from '../components';
import { formatActor, getSeverityColor, getStatusColor } from '../utils/alerts';
import { ArrowLeft } from 'lucide-react';

export const DetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { details, loading, error, refetch } = useAlertDetails(id);

  if (!id) {
    return <NotFoundState />;
  }

  const backLink = `/alerts${params.toString() ? `?${params.toString()}` : ''}`;

  const handleBack = () => {
    navigate(backLink);
  };

  const handleAcknowledgeSuccess = () => {
    refetch();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {/* Back Button */}
      <button
        onClick={handleBack}
        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Alerts
      </button>

      {/* Content */}
      {loading ? (
        <LoadingState message="Loading alert details..." />
      ) : error?.code === 'NOT_FOUND' ? (
        <NotFoundState alertId={id} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : !details ? (
        <NotFoundState alertId={id} />
      ) : (
        <div className="space-y-6">
          {/* Header */}
          <div className="rounded-lg bg-white p-6 shadow">
            <div className="mb-4 flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900">{details.title}</h1>
                <p className="mt-2 text-gray-600">{details.summary}</p>
              </div>
              <div className="ml-4 flex gap-2">
                <span
                  className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${getSeverityColor(details.severity)}`}
                >
                  {details.severity.charAt(0).toUpperCase() + details.severity.slice(1)}
                </span>
                <span
                  className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${getStatusColor(details.status)}`}
                >
                  {details.status.charAt(0).toUpperCase() + details.status.slice(1)}
                </span>
              </div>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 gap-4 border-t border-gray-200 pt-4">
              <div>
                <p className="text-sm text-gray-500">Agent</p>
                <p className="font-medium text-gray-900">{formatActor(details.actor)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Created</p>
                <p className="font-medium text-gray-900">
                  {new Date(details.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Evidence */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              Evidence ({details.evidence.length})
            </h2>
            <EvidenceList evidence={details.evidence} />
          </div>

          {/* Acknowledge */}
          {details.status === 'open' && (
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="mb-4 text-lg font-bold text-gray-900">Actions</h2>
              <AcknowledgeButton
                alert={details}
                onSuccess={handleAcknowledgeSuccess}
              />
            </div>
          )}

          {details.status === 'acknowledged' && (
            <div className="rounded-lg bg-gray-50 p-4 text-center">
              <p className="text-gray-600">This alert has been acknowledged.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
