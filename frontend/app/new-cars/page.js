import { Suspense } from 'react';
import Browse from '@/components/Browse';

export const metadata = { title: 'New Cars — Aurex Motors' };
export default function Page() {
  return <Suspense fallback={null}><Browse title="New cars" sub="Brand-new vehicles. Prices shown are ex-showroom; on-road prices are estimates." fixed={{ condition: 'New' }} /></Suspense>;
}
