'use client';
import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { errorText } from '@/lib/api';
import { Notice } from '@/components/ui';

function Form() {
  const { login } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get('next');
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const u = await login(f.email, f.password);
      router.replace(next?.startsWith('/') ? next : u.role === 'admin' ? '/dashboard/admin' : u.role === 'manager' ? '/dashboard/manager' : '/account');
    } catch (x) { setErr(errorText(x)); setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="mx-auto max-w-md">
      <h1 className="mb-6 text-4xl">Login</h1>
      <label className="label" htmlFor="le">Email</label><input id="le" type="email" required autoComplete="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      <label className="label" htmlFor="lp">Password</label><input id="lp" type="password" required autoComplete="current-password" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
      <Notice type="error">{err}</Notice>
      <button className="btn btn-primary mt-6" disabled={busy}>{busy ? 'Signing in…' : 'Login'}</button>
      <p className="mt-6 text-sm text-neutral-500">No account? <Link className="underline" href="/register">Register</Link></p>
    </form>
  );
}
export default function LoginPage() { return <div className="container-x py-20"><Suspense fallback={null}><Form /></Suspense></div>; }
