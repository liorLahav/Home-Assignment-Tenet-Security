import type { Alert, AlertDetails } from '../types/alerts';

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
