'use client';
import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import Browse from '@/components/Browse';
import useMeta from '@/hooks/useMeta';

export default function BrandPage() {
  const { slug } = useParams();
  const meta = useMeta();
  const name = meta?.manufacturers.find((m) => m.slug === slug)?.name || 'Manufacturer';
  return <Suspense fallback={null}><Browse title={name} sub={`Available ${name} vehicles.`} fixed={{ manufacturer: slug }} /></Suspense>;
}
