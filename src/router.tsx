import { createBrowserRouter, Navigate } from 'react-router-dom';
import { InboxPage } from './pages/InboxPage';
import { DetailsPage } from './pages/DetailsPage';

export const router = createBrowserRouter([
    {
        path: "/",
        element: <Navigate to="/alerts" replace />,
    },
    {
        path: "/alerts",
        element: <InboxPage />,
    },
    {
        path: "/alerts/:id",
        element: <DetailsPage />,
    },
]);
