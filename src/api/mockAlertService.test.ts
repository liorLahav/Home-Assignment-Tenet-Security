import { MockAlertService } from './mockAlertService';
import { mockAlerts, mockAlertDetails } from './mockData';

describe('MockAlertService', () => {
    let service: MockAlertService;

    beforeEach(() => {
        service = new MockAlertService();
    });

    describe('getAlerts', () => {
        it('returns all alerts from mock data', async () => {
            const alerts = await service.getAlerts();
            expect(alerts).toEqual(mockAlerts);
        });

        it('simulates error when enabled', async () => {
            service.setErrorSimulation(true, 'INTERNAL_ERROR');
            await expect(service.getAlerts()).rejects.toMatchObject({
                code: 'INTERNAL_ERROR',
            });
        });
    });

    describe('getAlertDetails', () => {
        it('returns details for existing alert', async () => {
            const id = 'ALT-001';
            const details = await service.getAlertDetails(id);
            expect(details).toEqual(mockAlertDetails[id]);
        });

        it('throws NOT_FOUND for non-existent id', async () => {
            await expect(service.getAlertDetails('non-existent')).rejects.toMatchObject({
                code: 'NOT_FOUND',
            });
        });

        it('simulates error when enabled', async () => {
            service.setErrorSimulation(true, 'INTERNAL_ERROR');
            await expect(service.getAlertDetails('ALT-001')).rejects.toMatchObject({
                code: 'INTERNAL_ERROR',
            });
        });
    });

    describe('acknowledgeAlert', () => {
        it('updates alert status to acknowledged', async () => {
            const id = 'ALT-001'; // Starts as 'open'

            const alert = await service.acknowledgeAlert(id);
            expect(alert.status).toBe('acknowledged');
        });

        it('throws BAD_REQUEST if already acknowledged', async () => {
            const id = 'ALT-003'; // Starts as 'acknowledged'
            await expect(service.acknowledgeAlert(id)).rejects.toMatchObject({
                code: 'BAD_REQUEST',
            });
        });

        it('throws NOT_FOUND for non-existent id', async () => {
            await expect(service.acknowledgeAlert('non-existent')).rejects.toMatchObject({
                code: 'NOT_FOUND',
            });
        });
    });
});
