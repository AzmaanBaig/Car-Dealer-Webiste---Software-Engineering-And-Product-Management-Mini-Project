'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from './AuthProvider';

const LINKS = [['Home', '/'], ['Browse Cars', '/cars'], ['New Cars', '/new-cars'], ['Pre-Owned', '/pre-owned'], ['Brands', '/brands'], ['Contact', '/contact']];

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [searching, setSearching] = useState(false);

  const search = (e) => {
    e.preventDefault();
    router.push(`/cars?q=${encodeURIComponent(q.trim())}`);
    setSearching(false); setOpen(false);
  };
  const dash = user?.role === 'admin' ? '/dashboard/admin' : user?.role === 'manager' ? '/dashboard/manager' : null;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur">
      <div className="container-x flex h-16 items-center gap-8">
        <Link href="/" className="font-serif text-lg font-semibold tracking-logo">AUREX<span className="text-accent">.</span></Link>
        <nav className={`${open ? 'flex' : 'hidden'} absolute left-0 right-0 top-16 flex-col gap-4 border-b border-line bg-ink px-5 py-5 text-[11px] uppercase tracking-[.18em] md:static md:ml-auto md:flex md:flex-row md:items-center md:gap-7 md:border-0 md:p-0`} onClick={() => setOpen(false)}>
          {LINKS.map(([t, h]) => (
            <Link key={h} href={h} className={`hover:text-accent ${path === h ? 'text-accent' : ''}`}>{t}</Link>
          ))}
          {!loading && (user ? (
            <>
              {dash && <Link href={dash} className="hover:text-accent">Dashboard</Link>}
              <Link href="/account" className="hover:text-accent">Account</Link>
              <button onClick={logout} className="text-left hover:text-accent">Logout</button>
            </>
          ) : <Link href="/login" className="hover:text-accent">Login</Link>)}
        </nav>
        <button aria-label="Search" onClick={() => setSearching((s) => !s)} className="ml-auto text-[11px] uppercase tracking-[.18em] hover:text-accent md:ml-0">Search</button>
        <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="text-[11px] uppercase tracking-[.18em] md:hidden">{open ? 'Close' : 'Menu'}</button>
      </div>
      {searching && (
        <form onSubmit={search} className="container-x flex gap-4 border-t border-line py-3">
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search make, model or listing ID" className="input" aria-label="Search cars" />
          <button className="btn btn-sm">Search</button>
        </form>
      )}
    </header>
  );
}
