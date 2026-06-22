import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { FundsListPage } from '@/routes/FundsListPage';
import { BestFundsPage } from '@/routes/BestFundsPage';
import { NotFound } from '@/routes/NotFound';

// Detail and compare pages pull in Recharts; load them on demand.
const FundDetailPage = lazy(() =>
  import('@/routes/FundDetailPage').then((m) => ({ default: m.FundDetailPage }))
);
const ComparePage = lazy(() =>
  import('@/routes/ComparePage').then((m) => ({ default: m.ComparePage }))
);

const fallback = <div className="container page" />;

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/funds" replace /> },
      { path: 'funds', element: <FundsListPage /> },
      { path: 'best', element: <BestFundsPage /> },
      {
        path: 'funds/:listingCode',
        element: (
          <Suspense fallback={fallback}>
            <FundDetailPage />
          </Suspense>
        ),
      },
      {
        path: 'compare',
        element: (
          <Suspense fallback={fallback}>
            <ComparePage />
          </Suspense>
        ),
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
