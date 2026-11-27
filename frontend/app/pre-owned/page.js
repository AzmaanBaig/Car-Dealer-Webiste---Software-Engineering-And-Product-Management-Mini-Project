import { Suspense } from 'react';
import Browse from '@/components/Browse';

export const metadata = { title: 'Pre-Owned Cars — Aurex Motors' };
export default function Page() {
  return <Suspense fallback={null}><Browse title="Pre-owned cars" sub="Carefully selected second-hand vehicles. Details are supplied by the dealership." fixed={{ condition: 'Pre-Owned' }} /></Suspense>;
}
