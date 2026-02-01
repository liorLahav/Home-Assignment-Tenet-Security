import React from 'react';
import type { Alert } from '../types/alerts';
import { formatTimestamp, getSeverityColor, getStatusColor } from '../utils/alerts';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface AlertsTableProps {
  alerts: Alert[];
  sort: 'createdAt' | 'severity';
  order: 'asc' | 'desc';
  onSortChange: (sort: 'createdAt' | 'severity', order: 'asc' | 'desc') => void;
  onRowClick: (alertId: string) => void;
}

export const AlertsTable: React.FC<AlertsTableProps> = ({
  alerts,
  sort,
  order,
  onSortChange,
  onRowClick,
}) => {
  const toggleSort = (newSort: 'createdAt' | 'severity') => {
    if (sort === newSort) {
      // Toggle order
      onSortChange(newSort, order === 'asc' ? 'desc' : 'asc');
    } else {
      // Change sort column, default to desc
      onSortChange(newSort, 'desc');
    }
  };

  const SortIndicator: React.FC<{ columnSort: 'createdAt' | 'severity' }> = ({
    columnSort,
  }) => {
    if (sort !== columnSort) return null;
    return order === 'desc' ? (
      <ChevronDown className="ml-1 inline h-4 w-4" />
    ) : (
      <ChevronUp className="ml-1 inline h-4 w-4" />
    );
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b-2 border-gray-200 bg-gray-50">
            <th className="px-4 py-3 font-semibold text-gray-700">Severity</th>
            <th className="px-4 py-3 font-semibold text-gray-700">Title</th>
            <th className="px-4 py-3 font-semibold text-gray-700">Status</th>
            <th className="px-4 py-3 font-semibold text-gray-700">Agent</th>
            <th className="px-4 py-3 font-semibold text-gray-700">Environment</th>
            <th
              className="cursor-pointer px-4 py-3 font-semibold text-gray-700 hover:bg-gray-100"
              onClick={() => toggleSort('createdAt')}
            >
              Created
              <SortIndicator columnSort="createdAt" />
            </th>
          </tr>
        </thead>
        <tbody>
          {alerts.map((alert) => (
            <tr
              key={alert.id}
              className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => onRowClick(alert.id)}
            >
              <td className="px-4 py-3">
                <span
                  className={`inline-block rounded-full px-2 py-1 text-xs font-semibold ${getSeverityColor(alert.severity)}`}
                >
                  {alert.severity.charAt(0).toUpperCase() + alert.severity.slice(1)}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="max-w-xs">
                  <p className="font-medium text-gray-900">{alert.title}</p>
                  <p className="truncate text-xs text-gray-500">{alert.summary}</p>
                </div>
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-block rounded-full px-2 py-1 text-xs font-semibold ${getStatusColor(alert.status)}`}
                >
                  {alert.status.charAt(0).toUpperCase() + alert.status.slice(1)}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-700">{alert.actor.agentName}</td>
              <td className="px-4 py-3 text-gray-700">
                <span className="inline-block rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                  {alert.actor.environment}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-600">{formatTimestamp(alert.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
