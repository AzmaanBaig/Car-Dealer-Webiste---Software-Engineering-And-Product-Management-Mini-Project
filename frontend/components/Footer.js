'use client';
import Link from 'next/link';
import useMeta from '@/hooks/useMeta';

export default function Footer() {
  const meta = useMeta();
  const s = meta?.site;
  return (
    <footer className="mt-24 border-t border-line bg-soft py-16 text-sm text-neutral-400">
      <div className="container-x grid gap-10 md:grid-cols-4">
        <div><h3 className="mb-4 text-[10px] uppercase tracking-[.22em] text-accent">{s?.dealershipName || 'Aurex Motors'}</h3><p>{s?.address || 'Demo dealership'}</p><p className="mt-2 text-xs">Demonstration website. Vehicles, prices and contact details are demo data.</p></div>
        <div><h3 className="mb-4 text-[10px] uppercase tracking-[.22em] text-accent">Quick links</h3>{[['Browse Cars', '/cars'], ['New Cars', '/new-cars'], ['Pre-Owned', '/pre-owned'], ['Brands', '/brands'], ['My Account', '/account']].map(([t, h]) => <Link key={h} href={h} className="block py-0.5 hover:text-bone">{t}</Link>)}</div>
        <div><h3 className="mb-4 text-[10px] uppercase tracking-[.22em] text-accent">Customer support</h3><p>{s?.phone}</p><p>{s?.email}</p><p>{s?.hours}</p></div>
        <div><h3 className="mb-4 text-[10px] uppercase tracking-[.22em] text-accent">Legal</h3><Link href="/legal/terms" className="block py-0.5 hover:text-bone">Terms and conditions</Link><Link href="/legal/privacy" className="block py-0.5 hover:text-bone">Privacy policy</Link><p className="mt-3">Instagram · YouTube · LinkedIn (demo)</p></div>
      </div>
    </footer>
  );
}
