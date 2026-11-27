import Link from 'next/link';
import VehicleImage from './VehicleImage';
import { inr, km, vehicleName } from '@/lib/format';

export default function VehicleCard({ v }) {
  const img = [...(v.images || [])].sort((a, b) => a.order - b.order)[0];
  const used = v.condition !== 'New';
  return (
    <Link href={`/cars/${v._id}`} className="group block">
      <div className="aspect-[16/10] overflow-hidden border border-line bg-neutral-900 transition group-hover:border-accent/60">
        <VehicleImage src={img?.url} body={v.bodyType} alt={img?.alt || vehicleName(v)} className="h-full w-full transition duration-700 group-hover:scale-105" />
      </div>
      <div className="pt-4">
        <p className="tag">
          {v.condition} {v.status !== 'Available' && <span className="text-neutral-500">· {v.status}</span>}
        </p>
        <h3 className="mt-1 text-2xl">{vehicleName(v)}</h3>
        <p className="text-sm text-neutral-500">
          {v.variant} · {v.year} · {v.fuelType} · {v.transmission}
          {used && ` · ${km(v.kmDriven)} · ${v.owners} owner${v.owners === 1 ? '' : 's'}`}
        </p>
        <p className="mt-3 font-serif text-xl text-bone">
          {inr(v.price)} <span className="font-sans text-[11px] text-neutral-500">{used ? 'listed price' : 'ex-showroom'}</span>
        </p>
        <span className="mt-3 inline-block border-b border-transparent text-[11px] uppercase tracking-[.18em] text-neutral-400 transition group-hover:border-accent group-hover:text-bone">View details →</span>
      </div>
    </Link>
  );
}
