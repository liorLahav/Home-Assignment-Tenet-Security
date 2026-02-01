import React, { useState, useMemo } from 'react';
import type { Alert, Severity } from '../types/alerts';
import { SEVERITY_CONFIG } from '../utils/alerts';
import { AlertTriangle, CheckCircle, Code } from 'lucide-react';

interface SuppressionRuleFormProps {
    initialData: Alert;
}

interface RuleFormState {
    ruleName: string;
    environment: 'dev' | 'staging' | 'prod';
    agentName: string;
    severityAtMost: Severity;
    titleContains: string;
    expiresInDays: number;
}

export const SuppressionRuleForm: React.FC<SuppressionRuleFormProps> = ({ initialData }) => {
    // Initial state pre-filled from alert
    const [formData, setFormData] = useState<RuleFormState>({
        ruleName: '',
        environment: initialData.actor.environment,
        agentName: initialData.actor.agentName,
        severityAtMost: initialData.severity,
        titleContains: '',
        expiresInDays: 30,
    });

    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [submitted, setSubmitted] = useState(false);

    const [isExpanded, setIsExpanded] = useState(false);

    // Validation Logic
    const errors = useMemo(() => {
        const errs: Record<string, string> = {};

        if (!formData.ruleName) {
            errs.ruleName = 'Rule name is required';
        } else if (formData.ruleName.length < 3) {
            errs.ruleName = 'Rule name must be at least 3 characters';
        } else if (formData.ruleName.length > 40) {
            errs.ruleName = 'Rule name must be less than 40 characters';
        }

        if (formData.expiresInDays < 1) {
            errs.expiresInDays = 'Expiration must be at least 1 day';
        } else if (formData.expiresInDays > 90) {
            errs.expiresInDays = 'Expiration cannot exceed 90 days';
        }

        return errs;
    }, [formData]);

    const isValid = Object.keys(errors).length === 0;

    // Handlers
    const handleChange = (field: keyof RuleFormState, value: string | number | Severity) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleBlur = (field: keyof RuleFormState) => {
        setTouched(prev => ({ ...prev, [field]: true }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isValid) {
            console.log('Suppression Rule Created:', JSON.stringify(formData, null, 2));
            setSubmitted(true);
            // Reset success state after 3 seconds
            setTimeout(() => setSubmitted(false), 3000);
        }
    };

    return (
        <div className="rounded-lg bg-card shadow-lg shadow-black/20 border border-border mt-8 overflow-hidden transition-all duration-300">
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between p-6 hover:bg-muted/5 transition-colors"
                type="button"
            >
                <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                    <h2 className="text-xl font-bold text-foreground">Draft Suppression Rule</h2>
                </div>
                <div className={`transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-muted-foreground"
                    >
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                </div>
            </button>

            {isExpanded && (
                <div className="p-6 pt-0 border-t border-border animate-in slide-in-from-top-2 duration-200">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6">
                        {/* Form Section */}
                        <form onSubmit={handleSubmit} className="space-y-4">

                            {/* Rule Name */}
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">
                                    Rule Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.ruleName}
                                    onChange={(e) => handleChange('ruleName', e.target.value)}
                                    onBlur={() => handleBlur('ruleName')}
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                    placeholder="e.g., Suppress frequent dev warnings"
                                />
                                {touched.ruleName && errors.ruleName && (
                                    <p className="text-xs text-red-400 mt-1">{errors.ruleName}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {/* Environment */}
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">
                                        Environment <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={formData.environment}
                                        onChange={(e) => handleChange('environment', e.target.value)}
                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    >
                                        <option value="dev">dev</option>
                                        <option value="staging">staging</option>
                                        <option value="prod">prod</option>
                                    </select>
                                </div>

                                {/* Severity At Most */}
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">
                                        Severity (At Most) <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={formData.severityAtMost}
                                        onChange={(e) => handleChange('severityAtMost', e.target.value)}
                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    >
                                        {Object.entries(SEVERITY_CONFIG).map(([key, config]) => (
                                            <option key={key} value={key}>
                                                {config.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Agent Name */}
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">
                                    Match Agent Name (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={formData.agentName}
                                    onChange={(e) => handleChange('agentName', e.target.value)}
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                />
                            </div>

                            {/* Title Contains */}
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">
                                    Match Title Contains (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={formData.titleContains}
                                    onChange={(e) => handleChange('titleContains', e.target.value)}
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    placeholder="e.g., Timeout"
                                />
                            </div>

                            {/* Expires In */}
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">
                                    Expires In (Days) <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    min={1}
                                    max={90}
                                    value={formData.expiresInDays}
                                    onChange={(e) => handleChange('expiresInDays', parseInt(e.target.value) || 0)}
                                    onBlur={() => handleBlur('expiresInDays')}
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring no-spin"
                                />
                                {touched.expiresInDays && errors.expiresInDays && (
                                    <p className="text-xs text-red-400 mt-1">{errors.expiresInDays}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={!isValid}
                                className={`w-full flex items-center justify-center gap-2 py-2 px-4 rounded-md font-medium transition-colors ${!isValid
                                    ? 'bg-muted cursor-not-allowed text-muted-foreground'
                                    : 'bg-primary text-primary-foreground hover:bg-primary/90'
                                    }`}
                            >
                                {submitted ? <CheckCircle className="h-4 w-4" /> : null}
                                {submitted ? 'Rule Verified' : 'Simulate Rule Creation'}
                            </button>

                            {submitted && (
                                <p className="text-sm text-green-400 text-center animate-in fade-in">
                                    Rule submitted successfully
                                </p>
                            )}
                        </form>

                        {/* Live Preview Section */}
                        <div className="rounded-md bg-muted/30 p-4 border border-border flex flex-col h-full">
                            <div className="flex items-center gap-2 mb-3 text-muted-foreground">
                                <Code className="h-4 w-4" />
                                <span className="text-sm font-medium">Rule JSON Preview</span>
                            </div>
                            <pre className="flex-1 overflow-auto rounded bg-slate-950 p-4 text-xs font-mono text-green-400 border border-slate-800">
                                {JSON.stringify(formData, null, 2)}
                            </pre>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
