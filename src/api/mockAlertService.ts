import type { Alert, AlertDetails } from '../types/alerts';
import type { IAlertService, APIError } from './interface';
import { mockAlerts, mockAlertDetails } from './mockData';

const NETWORK_DELAY = 300; // milliseconds

/**
 * Mock implementation of IAlertService
 * Serves static data with simulated network delay
 * Supports error simulation for testing
 */
export class MockAlertService implements IAlertService {
  private simulateError = false; // Revert global error
  private errorCode: string | null = null;

  // ...

  async getAlerts(): Promise<Alert[]> {
    return this._withNetworkDelay(async () => {
      if (this.simulateError) {
        throw this._createError(this.errorCode || 'INTERNAL_ERROR');
      }
      return this._deepCopy(mockAlerts);
    });
  }

  async getAlertDetails(id: string): Promise<AlertDetails> {
    return this._withNetworkDelay(async () => {
      if (this.simulateError) {
        throw this._createError(this.errorCode || 'INTERNAL_ERROR');
      }

      const details = mockAlertDetails[id];
      if (!details) {
        throw this._createError('NOT_FOUND', `Alert ${id} not found`);
      }

      return this._deepCopy(details);
    });
  }

  async acknowledgeAlert(id: string): Promise<Alert> {
    return this._withNetworkDelay(async () => {
      if (this.simulateError) {
        throw this._createError(this.errorCode || 'INTERNAL_ERROR');
      }

      const alert = mockAlerts.find((a) => a.id === id);
      if (!alert) {
        throw this._createError('NOT_FOUND', `Alert ${id} not found`);
      }

      if (alert.status !== 'open') {
        throw this._createError(
          'BAD_REQUEST',
          'Alert is already acknowledged'
        );
      }

      // Mutate in-memory state
      alert.status = 'acknowledged';

      // Also update the details view which is a separate object in mock data
      if (mockAlertDetails[id]) {
        mockAlertDetails[id].status = 'acknowledged';
      }

      return this._deepCopy(alert);
    });
  }

  setErrorSimulation(enabled: boolean, code?: string): void {
    this.simulateError = enabled;
    this.errorCode = code || null;
  }

  // Private methods

  private async _withNetworkDelay<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      setTimeout(async () => {
        try {
          const result = await fn();
          resolve(result);
        } catch (err) {
          reject(err);
        }
      }, NETWORK_DELAY);
    });
  }

  private _deepCopy<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
  }

  private _createError(code: string, message?: string): APIError {
    const defaultMessages: Record<string, string> = {
      NOT_FOUND: 'Alert not found',
      BAD_REQUEST: 'Invalid request',
      INTERNAL_ERROR: 'Internal server error',
    };

    return {
      code,
      message: message || defaultMessages[code] || 'Unknown error',
    };
  }
}

// Export singleton instance
export const alertService = new MockAlertService();
