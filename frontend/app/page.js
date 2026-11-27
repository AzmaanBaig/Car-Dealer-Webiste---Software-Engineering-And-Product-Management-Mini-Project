'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import useMeta from '@/hooks/useMeta';
import Reveal from '@/components/Reveal';
import VehicleCard from '@/components/VehicleCard';
import VehicleImage from '@/components/VehicleImage';

const Section = ({ title, children, action }) => (
  <Reveal as="section" className="border-t border-line py-24">
    <div className="container-x">
      <div className="mb-10 flex items-end justify-between"><h2 className="text-4xl md:text-5xl">{title}</h2>{action}</div>
      {children}
    </div>
  </Reveal>
);
const Grid = ({ list }) => <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">{list.map((v) => <VehicleCard key={v._id} v={v} />)}</div>;

export default function Home() {
  const meta = useMeta();
  const [d, setD] = useState({ featured: [], arrivals: [], used: [], all: [] });
  useEffect(() => {
    Promise.all([
      api.get('/vehicles?condition=New&sort=price-desc&limit=8'),
      api.get('/vehicles?sort=newest&limit=4'),
      api.get('/vehicles?condition=Pre-Owned&availability=Available&limit=4'),
      api.get('/vehicles?limit=48'),
    ]).then(([f, a, u, all]) => setD({ featured: f.data.slice(2, 6), arrivals: a.data, used: u.data, all: all.data })).catch(() => {});
  }, []);

  return (
    <>
      <section className="relative flex min-h-[88vh] items-end overflow-hidden border-b border-line bg-ink">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(70% 60% at 72% 30%, rgba(184,155,94,.22), transparent 70%), radial-gradient(50% 50% at 10% 100%, rgba(120,40,30,.18), transparent 70%)' }} aria-hidden="true" />
        <svg className="absolute bottom-0 right-0 w-[130%] max-w-[1100px] opacity-90 md:w-[70%]" style={{ animation: 'drift 14s ease-in-out infinite alternate' }} viewBox="0 0 400 170" aria-hidden="true">
          <defs>
            <linearGradient id="hb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b2823" /><stop offset=".6" stopColor="#12110e" /><stop offset="1" stopColor="#0a0908" /></linearGradient>
            <linearGradient id="hs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#b89b5e" stopOpacity="0" /><stop offset=".5" stopColor="#e3cd96" /><stop offset="1" stopColor="#b89b5e" stopOpacity="0" /></linearGradient>
          </defs>
          <ellipse cx="200" cy="132" rx="170" ry="8" fill="#000" opacity=".7" />
          <path d="M16 122 L22 110 Q30 102 56 100 L132 94 Q168 66 214 62 Q256 62 292 88 L364 98 Q384 102 386 114 L386 122 Z" fill="url(#hb)" stroke="#3a352c" />
          <path d="M16 122 L22 110 Q30 102 56 100 L132 94 Q168 66 214 62 Q256 62 292 88 L364 98 Q384 102 386 114 L386 122 Z" fill="none" stroke="url(#hs)" strokeWidth="1.4" transform="translate(0 -1)" />
          {[100, 304].map((x) => <g key={x}><circle cx={x} cy="122" r="23" fill="#050505" stroke="#2a2620" /><circle cx={x} cy="122" r="12" fill="#17150f" stroke="#b89b5e" strokeOpacity=".6" /></g>)}
        </svg>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/60" aria-hidden="true" />
        <div className="container-x relative pb-20 md:pb-28">
          <p className="tag fade-in mb-5">New &amp; certified pre-owned</p>
          <h1 className="fade-in max-w-3xl text-5xl leading-[1.02] md:text-7xl">{meta?.site.tagline || 'Drive something unforgettable.'}</h1>
          <p className="mt-6 max-w-md text-neutral-400">A considered collection of new and pre-owned cars. Explore, calculate your EMI, and book a test drive.</p>
          <div className="mt-9 flex flex-wrap gap-4"><Link href="/cars" className="btn btn-primary">Browse cars</Link><Link href="/pre-owned" className="btn">Pre-owned</Link></div>
        </div>
      </section>

      <Section title="Explore our collection">
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {(meta?.categories || []).map((c) => {
            const v = d.all.find((x) => x.bodyType === c.name);
            const im = v?.images?.[0];
            return (
              <Link key={c._id} href={`/cars?bodyType=${encodeURIComponent(c.name)}`} className="group relative block aspect-[16/10] overflow-hidden bg-ink">
                <VehicleImage src={im?.url} body={c.name} alt={`${c.name} collection`} className="h-full w-full opacity-80 transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent p-5 text-white"><p className="font-serif text-2xl">{c.name}s</p><p className="text-xs text-neutral-300">{d.all.filter((x) => x.bodyType === c.name).length} available</p></div>
              </Link>
            );
          })}
        </div>
      </Section>

      <Section title="Manufacturers" action={<Link href="/brands" className="tag border-b border-accent/40 pb-1 hover:border-accent">All brands</Link>}>
        <div className="flex flex-wrap gap-x-9 gap-y-4 font-serif text-2xl text-neutral-400">{(meta?.manufacturers || []).map((m) => <Link key={m._id} href={`/brands/${m.slug}`} className="border-b border-transparent hover:border-accent hover:text-bone">{m.name}</Link>)}</div>
      </Section>

      <Section title="Featured vehicles" action={<Link href="/new-cars" className="tag border-b border-accent/40 pb-1 hover:border-accent">All new cars</Link>}><Grid list={d.featured} /></Section>
      <Section title="New arrivals"><Grid list={d.arrivals} /></Section>
      <Section title="Pre-owned collection" action={<Link href="/pre-owned" className="tag border-b border-accent/40 pb-1 hover:border-accent">All pre-owned</Link>}>
        <p className="mb-8 max-w-xl text-sm text-neutral-500">Pre-owned details are supplied by the dealership. Inspection status is shown only where provided.</p>
        <Grid list={d.used} />
      </Section>
    </>
  );
}
