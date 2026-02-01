import React from 'react';
import { NotFoundState } from '../components/StateMessages';

export const NotFoundPage: React.FC = () => {
    return (
        <div className="flex min-h-screen items-center justify-center p-4">
            <div className="w-full max-w-md rounded-lg border border-border bg-card p-8 shadow-xl shadow-black/20">
                <NotFoundState
                    title="Page Not Found"
                    message="The page you are looking for does not exist."
                />
            </div>
        </div>
    );
};
