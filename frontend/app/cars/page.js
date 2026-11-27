import { Suspense } from 'react';
import Browse from '@/components/Browse';

export const metadata = { title: 'Browse Cars — Aurex Motors' };
export default function Page() {
  return <Suspense fallback={<div className="container-x py-24">Loading…</div>}><Browse title="Browse cars" sub="Search and filter our new and pre-owned inventory." /></Suspense>;
}
