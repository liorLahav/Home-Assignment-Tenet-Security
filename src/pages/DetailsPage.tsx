import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
import { toast } from 'sonner';
import { alertService } from '../api';

export const DetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { details, loading, error, refetch } = useAlertDetails(id);
  const [isAcknowledging, setIsAcknowledging] = React.useState(false);

  if (!id) {
    return <NotFoundState />;
  }

  const handleBack = () => {
    navigate('/alerts');
  };

  const handleAcknowledge = async () => {
    if (!id) return;
    setIsAcknowledging(true);
    try {
      await alertService.acknowledgeAlert(id);
      toast.success(`Alert ${id} acknowledged`);
      navigate('/alerts');
    } catch (err: any) {
      toast.error(err.message || 'Failed to acknowledge alert');
      setIsAcknowledging(false);
    }
  };

  const isNotFound = error?.code === 'NOT_FOUND' || (!loading && !details && !error);

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {/* Back Button */}
      {!isNotFound && (
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Alerts
        </button>
      )}

      {/* Content */}
      {loading ? (
        <LoadingState message="Loading alert details..." />
      ) : isNotFound ? (
        <NotFoundState alertId={id} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : details ? (
        <div className="space-y-6">
          {/* Header */}
          <div className="rounded-lg bg-card p-6 shadow-lg shadow-black/20 border border-border">
            <div className="mb-4 flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-foreground text-glow">{details.title}</h1>
                <p className="mt-2 text-muted-foreground">{details.summary}</p>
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
            <div className="grid grid-cols-2 gap-4 border-t border-border pt-4">
              <div>
                <p className="text-sm text-muted-foreground">Agent</p>
                <p className="font-medium text-foreground">{formatActor(details.actor)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="font-medium text-foreground">
                  {new Date(details.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Evidence */}
          <div className="rounded-lg bg-card p-6 shadow-lg shadow-black/20 border border-border">
            <h2 className="mb-4 text-xl font-bold text-foreground">
              Evidence ({details.evidence.length})
            </h2>
            <EvidenceList evidence={details.evidence} />
          </div>

          {/* Acknowledge */}
          {details.status === 'open' && (
            <div className="rounded-lg bg-card p-6 shadow-lg shadow-black/20 border border-border">
              <h2 className="mb-4 text-lg font-bold text-foreground">Actions</h2>
              <AcknowledgeButton
                alert={details}
                onAcknowledge={handleAcknowledge}
                isLoading={isAcknowledging}
              />
            </div>
          )}

          {details.status === 'acknowledged' && (
            <div className="rounded-lg bg-muted/30 p-4 text-center border border-border">
              <p className="text-muted-foreground">This alert has been acknowledged.</p>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
