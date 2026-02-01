import React from 'react';
import type { Evidence } from '../types/alerts';
import { formatTimestamp } from '../utils/alerts';
import { FileText, Terminal, Globe, FileCode } from 'lucide-react';

interface EvidenceListProps {
  evidence: Evidence[];
}

const getEvidenceIcon = (kind: string) => {
  switch (kind) {
    case 'tool_call':
      return <Terminal className="h-4 w-4" />;
    case 'http':
      return <Globe className="h-4 w-4" />;
    case 'file':
      return <FileCode className="h-4 w-4" />;
    default:
      return <FileText className="h-4 w-4" />;
  }
};

const getEvidenceColor = (kind: string) => {
  switch (kind) {
    case 'tool_call':
      return 'bg-purple-500/20 text-purple-300 ring-purple-500/50';
    case 'http':
      return 'bg-blue-500/20 text-blue-300 ring-blue-500/50';
    case 'file':
      return 'bg-emerald-500/20 text-emerald-300 ring-emerald-500/50';
    default:
      return 'bg-gray-500/20 text-gray-300 ring-gray-500/50';
  }
};

const getEvidenceLabel = (kind: string) => {
  switch (kind) {
    case 'tool_call':
      return 'Tool Call';
    case 'http':
      return 'HTTP Request';
    case 'file':
      return 'File Access';
    default:
      return kind;
  }
};

export const EvidenceList: React.FC<EvidenceListProps> = ({ evidence }) => {
  if (evidence.length === 0) {
    return (
      <div className="rounded-lg bg-muted/30 p-6 text-center border border-border mt-4">
        <FileText className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
        <p className="text-muted-foreground">No evidence available for this alert</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 mt-4">
      {evidence.map((item) => (
        <div key={item.id} className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${getEvidenceColor(
                  item.kind
                )}`}
              >
                {getEvidenceIcon(item.kind)}
                {getEvidenceLabel(item.kind)}
              </span>
              <span className="text-xs text-muted-foreground font-mono">ID: {item.id}</span>
            </div>
            <span className="text-xs text-muted-foreground">{formatTimestamp(item.timestamp)}</span>
          </div>
          <div className="p-4 bg-muted/50">
            <pre className="overflow-x-auto rounded-md bg-black/50 p-4 text-xs text-gray-300 font-mono border border-white/5 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
              <code>{item.snippet}</code>
            </pre>
          </div>
        </div>
      ))}
    </div>
  );
};
