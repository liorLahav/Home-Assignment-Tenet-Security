import React from 'react';
import type { Severity, AlertStatus } from '../types/alerts';
import { getSeverityColor, getStatusColor } from '../utils/alerts';
import { twMerge } from 'tailwind-merge';

interface BadgeProps {
    children: React.ReactNode;
    className?: string;
    colorClass: string;
}

const BaseBadge: React.FC<BadgeProps> = ({ children, className, colorClass }) => {
    return (
        <span
            className={twMerge(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
                colorClass,
                className
            )}
        >
            {children}
        </span>
    );
};

export const SeverityBadge: React.FC<{ severity: Severity; className?: string }> = ({
    severity,
    className,
}) => (
    <BaseBadge colorClass={getSeverityColor(severity)} className={className}>
        {severity.toUpperCase()}
    </BaseBadge>
);

export const StatusBadge: React.FC<{ status: AlertStatus; className?: string }> = ({
    status,
    className,
}) => (
    <BaseBadge colorClass={getStatusColor(status)} className={className}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
    </BaseBadge>
);
