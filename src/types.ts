export type Severity = "low" | "medium" | "high" | "critical";
export type AlertStatus = "open" | "acknowledged";

export interface Actor {
    agentName: string;
    environment: "dev" | "staging" | "prod";
}

export interface Alert {
    id: string;
    title: string;
    severity: Severity;
    status: AlertStatus;
    createdAt: string; 
    actor: Actor;
    summary: string;
    evidenceCount: number;
}

export type EvidenceKind = "tool_call" | "http" | "file";

export interface Evidence {
    id: string;
    kind: EvidenceKind;
    snippet: string;
    timestamp: string;
}

export interface AlertDetails extends Alert {
    evidence: Evidence[];
}
