/**
 * Central export point for the API service
 * Easy to switch implementations (mock → real API)
 */
export { alertService, MockAlertService } from './mockAlertService';
export { mockAlerts, mockAlertDetails } from './mockData';
// Types exported from ../types/alerts - import directly from there
