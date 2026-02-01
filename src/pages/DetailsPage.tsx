import React from 'react';
import { useParams, Link } from 'react-router-dom';

export const DetailsPage = () => {
    const { id } = useParams<{ id: string }>();

    return (
        <div className="p-4">
            <Link to="/alerts" className="text-blue-500 hover:underline mb-4 block">&larr; Back to Inbox</Link>
            <h1 className="text-2xl font-bold">Alert Details</h1>
            <p>Viewing alert ID: {id}</p>
        </div>
    );
};
