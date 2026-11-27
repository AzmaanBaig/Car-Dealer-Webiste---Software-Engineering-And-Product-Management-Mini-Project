'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';

// Client-side guard for UX only. The Express API enforces the real role checks on every request.
export default function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [loading, user, router, path]);
  if (loading || !user) return <div className="container-x py-24 text-neutral-500">Loading…</div>;
  if (roles && !roles.includes(user.role))
    return <div className="container-x py-24"><h1 className="text-3xl">Access denied</h1><p className="mt-2 text-neutral-500">Your account does not have permission to view this page.</p></div>;
  return children;
}
