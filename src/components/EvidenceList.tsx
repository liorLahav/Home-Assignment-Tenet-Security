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
      <div className="rounded-lg bg-muted/30 p-6 text-center border border-border">
        <FileText className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
        <p className="text-muted-foreground">No evidence available for this alert</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {evidence.map((item) => (
        <div key={item.id} className="rounded-lg border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-block rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400 ring-1 ring-blue-500/20">
              {item.kind}
            </span>
            <span className="text-xs text-muted-foreground">{formatTimestamp(item.timestamp)}</span>
          </div>
          <pre className="overflow-x-auto rounded bg-muted/50 p-3 text-xs text-foreground font-mono">
            <code>{item.snippet}</code>
          </pre>
        </div>
      ))}
    </div>
  );
};
