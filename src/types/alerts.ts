// Domain Types
export type Severity = 'low' | 'medium' | 'high' | 'critical';
export type AlertStatus = 'open' | 'acknowledged';

export interface Actor {
  agentName: string;
  environment: 'dev' | 'staging' | 'prod';
}

export interface Alert {
  id: string;
  title: string;
  severity: Severity;
  status: AlertStatus;
  createdAt: string; // ISO 8601
  actor: Actor;
  summary: string;
  evidenceCount: number;
}

export interface Evidence {
  id: string;
  kind: 'tool_call' | 'http' | 'file' | 'log-entry' | 'firewall-rule' | 'metric' | 'process-info' | 'trace' | 'recommendation' | 'certificate-info' | 'query' | 'explain-plan';
  snippet: string;
  timestamp: string; // ISO 8601
}

export interface AlertDetails extends Alert {
  evidence: Evidence[];
}

export interface FilterState {
  severity: Severity[];
  status: 'all' | 'open' | 'acknowledged';
  q: string;
}


