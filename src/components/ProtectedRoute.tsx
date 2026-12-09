import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireManager?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireManager = false,
}) => {
  const { isAuthenticated, isManager, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-300 border-t-[#C2593F]" />
          <p className="text-sm text-[#5A606D]">Restoring your session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireManager && !isManager) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C2593F]">
            Access Restricted
          </p>
          <h1 className="font-display mt-2 text-2xl font-semibold text-[#141619]">
            Hotel Manager Role Required
          </h1>
          <p className="mt-2 text-sm text-[#5A606D]">
            Your account does not have the <code className="font-mono-code">HOTEL_MANAGER</code>{' '}
            role required to manage properties, rooms, or inventory.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
