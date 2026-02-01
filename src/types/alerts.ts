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
  kind: string;
  snippet: string;
  timestamp: string; // ISO 8601
}

export interface AlertDetails extends Alert {
  evidence: Evidence[];
}

// API Service Types
export interface APIError {
  code: string;
  message: string;
}

export interface IAlertService {
  /**
   * Fetch all alerts
   * @throws APIError with code 'INTERNAL_ERROR'
   */
  getAlerts(): Promise<Alert[]>;

  /**
   * Fetch alert details by ID including evidence
   * @throws APIError with code 'NOT_FOUND' if alert doesn't exist
   * @throws APIError with code 'INTERNAL_ERROR'
   */
  getAlertDetails(id: string): Promise<AlertDetails>;

  /**
   * Acknowledge an alert (change status to "acknowledged")
   * @throws APIError with code 'NOT_FOUND' if alert doesn't exist
   * @throws APIError with code 'BAD_REQUEST' if already acknowledged
   * @throws APIError with code 'INTERNAL_ERROR'
   */
  acknowledgeAlert(id: string): Promise<Alert>;

  /**
   * Enable/disable error simulation for testing
   * @param enabled - Whether to simulate errors
   * @param code - Error code to simulate (NOT_FOUND, BAD_REQUEST, INTERNAL_ERROR)
   */
  setErrorSimulation(enabled: boolean, code?: string): void;
}
