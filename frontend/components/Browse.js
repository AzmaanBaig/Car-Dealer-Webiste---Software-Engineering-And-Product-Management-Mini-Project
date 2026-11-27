'use client';
import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { api, qs, errorText } from '@/lib/api';
import useMeta from '@/hooks/useMeta';
import VehicleCard from './VehicleCard';
import { Notice, PageTitle } from './ui';

const SORTS = [['newest', 'Newest listings'], ['price-asc', 'Price: Low to High'], ['price-desc', 'Price: High to Low'], ['year-desc', 'Year: Newest first']];
const KEYS = ['q', 'manufacturer', 'condition', 'bodyType', 'fuelType', 'transmission', 'minPrice', 'maxPrice', 'minYear', 'sort', 'page'];

// Browse/search page. `fixed` forces filters (e.g. condition on /new-cars, manufacturer on a brand page).
export default function Browse({ title, sub, fixed = {} }) {
  const meta = useMeta();
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [state, setState] = useState({ loading: true, data: [], pagination: null, error: '' });
  const [panel, setPanel] = useState(false);
  const [search, setSearch] = useState(sp.get('q') || '');

  const params = useMemo(() => Object.fromEntries(KEYS.map((k) => [k, sp.get(k) || ''])), [sp]);
  const set = (k, v) => {
    const n = new URLSearchParams(sp.toString());
    v ? n.set(k, v) : n.delete(k);
    if (k !== 'page') n.delete('page');
    router.replace(`${path}?${n.toString()}`, { scroll: false });
  };

  useEffect(() => { const t = setTimeout(() => search !== params.q && set('q', search), 400); return () => clearTimeout(t); }, [search]); // eslint-disable-line
  useEffect(() => setSearch(params.q), [params.q]);

  const query = JSON.stringify({ ...params, ...fixed });
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: '' }));
    api.get('/vehicles?' + qs({ ...params, ...fixed, limit: 12 }))
      .then((d) => live && setState({ loading: false, data: d.data, pagination: d.pagination, error: '' }))
      .catch((e) => live && setState({ loading: false, data: [], pagination: null, error: errorText(e) }));
    return () => { live = false; };
  }, [query]); // eslint-disable-line

  const sel = (k, label, opts) => fixed[k] ? null : (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <select id={k} className="input" value={params[k]} onChange={(e) => set(k, e.target.value)}>
        <option value="">All</option>
        {opts.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>))}
      </select>
    </div>
  );

  const filters = (
    <div>
      <label className="label" htmlFor="q">Search make, model or ID</label>
      <input id="q" className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. Creta" />
      {sel('condition', 'Condition', meta?.options.conditions || ['New', 'Pre-Owned'])}
      {sel('manufacturer', 'Manufacturer', (meta?.manufacturers || []).map((m) => [m.slug, m.name]))}
      {sel('bodyType', 'Body type', (meta?.categories || []).map((c) => c.name))}
      {sel('fuelType', 'Fuel type', meta?.options.fuels || [])}
      {sel('transmission', 'Transmission', meta?.options.transmissions || [])}
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label" htmlFor="minPrice">Min price (₹)</label><input id="minPrice" type="number" min="0" step="50000" className="input" defaultValue={params.minPrice} key={'a' + params.minPrice} onBlur={(e) => set('minPrice', e.target.value)} /></div>
        <div><label className="label" htmlFor="maxPrice">Max price (₹)</label><input id="maxPrice" type="number" min="0" step="50000" className="input" defaultValue={params.maxPrice} key={'b' + params.maxPrice} onBlur={(e) => set('maxPrice', e.target.value)} /></div>
      </div>
      <label className="label" htmlFor="minYear">Manufacturing year (from)</label>
      <input id="minYear" type="number" min="1990" max="2100" className="input" defaultValue={params.minYear} key={'c' + params.minYear} onBlur={(e) => set('minYear', e.target.value)} />
      <label className="label" htmlFor="sort">Sort by</label>
      <select id="sort" className="input" value={params.sort || 'newest'} onChange={(e) => set('sort', e.target.value)}>{SORTS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
      <button className="mt-6 text-sm text-neutral-500 underline" onClick={() => { setSearch(''); router.replace(path); }}>Reset filters</button>
    </div>
  );

  const { loading, data, pagination, error } = state;
  return (
    <div className="container-x py-12">
      <PageTitle sub={sub}>{title}</PageTitle>
      <button className="btn btn-sm mb-6 md:hidden" onClick={() => setPanel((p) => !p)} aria-expanded={panel}>{panel ? 'Hide filters' : 'Filters & sorting'}</button>
      <div className="grid gap-12 md:grid-cols-[260px_1fr]">
        <aside className={`${panel ? 'block' : 'hidden'} md:block`}>{filters}</aside>
        <section aria-live="polite">
          <p className="mb-6 text-sm text-neutral-500">{loading ? 'Loading vehicles…' : pagination ? `${pagination.total} vehicle${pagination.total === 1 ? '' : 's'}` : ''}</p>
          <Notice type="error">{error}</Notice>
          {!loading && !error && data.length === 0 && <div className="border border-line p-10 text-center text-neutral-500">No vehicles match your search. Try widening the filters or resetting them.</div>}
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">{data.map((v) => <VehicleCard key={v._id} v={v} />)}</div>
          {pagination?.pages > 1 && (
            <div className="mt-12 flex items-center justify-between text-sm">
              <button className="btn btn-sm" disabled={pagination.page <= 1} onClick={() => set('page', String(pagination.page - 1))}>Previous</button>
              <span>Page {pagination.page} of {pagination.pages}</span>
              <button className="btn btn-sm" disabled={pagination.page >= pagination.pages} onClick={() => set('page', String(pagination.page + 1))}>Next</button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
