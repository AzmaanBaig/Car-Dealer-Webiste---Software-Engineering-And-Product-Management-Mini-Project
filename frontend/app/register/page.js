'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { errorText } from '@/lib/api';
import { Notice } from '@/components/ui';

export default function Register() {
  const { register } = useAuth();
  const router = useRouter();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await register(f); router.replace('/account'); } catch (x) { setErr(errorText(x)); setBusy(false); }
  };
  return (
    <div className="container-x py-20">
      <form onSubmit={submit} className="mx-auto max-w-md">
        <h1 className="mb-6 text-4xl">Create account</h1>
        <label className="label" htmlFor="rn">Full name</label><input id="rn" required className="input" value={f.name} onChange={on('name')} />
        <label className="label" htmlFor="re">Email</label><input id="re" type="email" required className="input" value={f.email} onChange={on('email')} />
        <label className="label" htmlFor="rp">Mobile (10 digits)</label><input id="rp" required pattern="[6-9][0-9]{9}" inputMode="numeric" className="input" value={f.phone} onChange={on('phone')} />
        <label className="label" htmlFor="rw">Password (8+ characters, letters and a number)</label><input id="rw" type="password" required minLength={8} autoComplete="new-password" className="input" value={f.password} onChange={on('password')} />
        <Notice type="error">{err}</Notice>
        <button className="btn btn-primary mt-6" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
        <p className="mt-6 text-sm text-neutral-500">Already registered? <Link className="underline" href="/login">Login</Link></p>
      </form>
    </div>
  );
}
