import React from 'react';
import type { Alert } from '../types/alerts';
import { formatTimestamp, getSeverityColor, getStatusColor } from '../utils/alerts';
import { Monitor, Shield, Calendar, ChevronRight } from 'lucide-react';

interface AlertsListProps {
    alerts: Alert[];
    onRowClick: (alertId: string) => void;
}

const getSeverityStripColor = (severity: string) => {
    switch (severity) {
        case 'critical': return 'bg-red-500';
        case 'high': return 'bg-orange-500';
        case 'medium': return 'bg-yellow-500';
        case 'low': return 'bg-blue-500';
        default: return 'bg-gray-500';
    }
};

export const AlertsList: React.FC<AlertsListProps> = ({
    alerts,
    onRowClick,
}) => {
    return (
        <div className="grid gap-4">
            {alerts.map((alert) => (
                <div
                    key={alert.id}
                    onClick={() => onRowClick(alert.id)}
                    className="group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border border-border bg-card shadow-md transition-all duration-200 hover:shadow-lg hover:shadow-primary/5 hover:border-primary/50"
                >
                    {/* Severity Strip */}
                    <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${getSeverityStripColor(alert.severity)}`} />

                    <div className="flex flex-col gap-3 p-5 pl-7">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-4">
                            <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                                {alert.title}
                            </h3>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground whitespace-nowrap">
                                <Calendar className="h-3.5 w-3.5" />
                                {formatTimestamp(alert.createdAt)}
                            </div>
                        </div>

                        {/* Summary */}
                        <p className="text-sm text-muted-foreground line-clamp-2">
                            {alert.summary}
                        </p>

                        {/* Footer / Metadata */}
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                            {/* Severity Badge */}
                            <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-semibold ${getSeverityColor(alert.severity)}`}
                            >
                                {alert.severity.toUpperCase()}
                            </span>

                            {/* Status Badge */}
                            <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-semibold ${getStatusColor(alert.status)}`}
                            >
                                {alert.status.charAt(0).toUpperCase() + alert.status.slice(1)}
                            </span>

                            {/* Separator */}
                            <div className="h-1 w-1 rounded-full bg-border" />

                            {/* Agent */}
                            <div className="flex items-center gap-1.5 text-foreground">
                                <Shield className="h-3.5 w-3.5 text-primary" />
                                <span className="font-medium">{alert.actor.agentName}</span>
                            </div>

                            {/* Environment */}
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                                <span className="text-border">/</span>
                                <Monitor className="h-3.5 w-3.5" />
                                <span>{alert.actor.environment}</span>
                            </div>

                            {/* Arrow Icon (Visual cue) */}
                            <div className="ml-auto opacity-0 -translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0">
                                <ChevronRight className="h-5 w-5 text-primary" />
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};
