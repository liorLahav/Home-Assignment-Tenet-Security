import React from 'react';
import type { Evidence } from '../types/alerts';
import { formatTimestamp } from '../utils/alerts';
import { FileText } from 'lucide-react';

interface EvidenceListProps {
  evidence: Evidence[];
}

export const EvidenceList: React.FC<EvidenceListProps> = ({ evidence }) => {
  if (evidence.length === 0) {
    return (
      <div className="rounded-lg bg-gray-50 p-6 text-center">
        <FileText className="mx-auto mb-3 h-8 w-8 text-gray-400" />
        <p className="text-gray-600">No evidence available for this alert</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {evidence.map((item) => (
        <div key={item.id} className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
              {item.kind}
            </span>
            <span className="text-xs text-gray-500">{formatTimestamp(item.timestamp)}</span>
          </div>
          <pre className="overflow-x-auto rounded bg-gray-100 p-3 text-xs text-gray-800">
            <code>{item.snippet}</code>
          </pre>
        </div>
      ))}
    </div>
  );
};
