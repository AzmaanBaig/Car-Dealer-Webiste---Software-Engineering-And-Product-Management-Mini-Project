'use client';
import Link from 'next/link';
import useMeta from '@/hooks/useMeta';
import { PageTitle } from '@/components/ui';

export default function Brands() {
  const meta = useMeta();
  const group = (title, list) => (
    <section className="mb-14"><h2 className="mb-6 text-2xl">{title}</h2>
      <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {list.map((m) => <Link key={m._id} href={`/brands/${m.slug}`} className="block bg-ink p-6 transition hover:bg-soft"><span className="text-lg">{m.name}</span><br /><span className="text-xs text-neutral-500">{m.country}</span></Link>)}
      </div></section>
  );
  const list = meta?.manufacturers || [];
  return (
    <div className="container-x py-12"><PageTitle sub="Select a manufacturer to see its available vehicles.">Manufacturers</PageTitle>
      {!meta ? <p className="text-neutral-500">Loading…</p> : <>{group('Popular brands', list.filter((m) => !m.isPremium))}{group('Premium and luxury', list.filter((m) => m.isPremium))}</>}
    </div>
  );
}
