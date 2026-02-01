import { render, screen, fireEvent } from '@testing-library/react';
import { SuppressionRuleForm } from './SuppressionRuleForm';
import type { Alert } from '../types/alerts';
import '@testing-library/jest-dom';

const mockAlert: Alert = {
    id: 'test-id',
    title: 'Test Alert',
    severity: 'high',
    status: 'open',
    createdAt: '2023-01-01T00:00:00Z',
    actor: {
        agentName: 'test-agent',
        environment: 'prod',
    },
    summary: 'Test summary',
    evidenceCount: 0,
};

describe('SuppressionRuleForm', () => {
    it('renders correctly with pre-filled values', () => {
        render(<SuppressionRuleForm initialData={mockAlert} />);

        expect(screen.getByText('Draft Suppression Rule')).toBeInTheDocument();

        // Check pre-filled values
        expect(screen.getByDisplayValue('prod')).toBeInTheDocument(); // Environment
        expect(screen.getByDisplayValue('High (2)')).toBeInTheDocument(); // Severity
        expect(screen.getByDisplayValue('test-agent')).toBeInTheDocument(); // Agent Name
        expect(screen.getByDisplayValue('30')).toBeInTheDocument(); // Default expiry
    });

    it('validates rule name requirement', () => {
        render(<SuppressionRuleForm initialData={mockAlert} />);

        const ruleNameInput = screen.getByPlaceholderText('e.g., Suppress frequent dev warnings');
        const submitButton = screen.getByRole('button');

        // Initially disabled (rule name empty)
        expect(submitButton).toBeDisabled();

        // Type invalid name (<3 chars)
        fireEvent.change(ruleNameInput, { target: { value: 'ab' } });
        fireEvent.blur(ruleNameInput);

        expect(screen.getByText('Rule name must be at least 3 characters')).toBeInTheDocument();
        expect(submitButton).toBeDisabled();

        // Type valid name
        fireEvent.change(ruleNameInput, { target: { value: 'Valid Rule Name' } });
        expect(screen.queryByText('Rule name must be at least 3 characters')).not.toBeInTheDocument();
        expect(submitButton).toBeEnabled();
    });

    it('validates expiration days', () => {
        render(<SuppressionRuleForm initialData={mockAlert} />);

        const expiryInput = screen.getByDisplayValue('30');
        const ruleNameInput = screen.getByPlaceholderText('e.g., Suppress frequent dev warnings');

        // Make rule name valid first
        fireEvent.change(ruleNameInput, { target: { value: 'Valid Name' } });

        // Invalid max day (>90)
        fireEvent.change(expiryInput, { target: { value: '91' } });
        fireEvent.blur(expiryInput);
        expect(screen.getByText('Expiration cannot exceed 90 days')).toBeInTheDocument();
        expect(screen.getByRole('button')).toBeDisabled();

        // Invalid min day (<1)
        fireEvent.change(expiryInput, { target: { value: '0' } });
        fireEvent.blur(expiryInput);
        expect(screen.getByText('Expiration must be at least 1 day')).toBeInTheDocument();
        expect(screen.getByRole('button')).toBeDisabled();

        // Valid day
        fireEvent.change(expiryInput, { target: { value: '45' } });
        expect(screen.getByRole('button')).toBeEnabled();
    });

    it('updates JSON preview on change', () => {
        render(<SuppressionRuleForm initialData={mockAlert} />);

        const ruleNameInput = screen.getByPlaceholderText('e.g., Suppress frequent dev warnings');
        fireEvent.change(ruleNameInput, { target: { value: 'My New Rule' } });

        // Check if JSON preview contains the new string
        const preview = screen.getByText((content) => content.includes('"ruleName": "My New Rule"'));
        expect(preview).toBeInTheDocument();
    });
});
