'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api, errorText } from '@/lib/api';
import { inr, km, vehicleName } from '@/lib/format';
import Gallery from '@/components/Gallery';
import EmiCalculator from '@/components/EmiCalculator';
import { TestDriveForm, InquiryForm } from '@/components/RequestForms';
import { Notice } from '@/components/ui';

const Row = ({ k, v }) => v ? <div className="flex justify-between border-b border-line py-2.5 text-sm"><span className="text-neutral-500">{k}</span><span>{v}</span></div> : null;

export default function CarPage() {
  const { id } = useParams();
  const [v, setV] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.get(`/vehicles/${id}`).then((d) => setV(d.vehicle)).catch((e) => setErr(errorText(e))); }, [id]);

  if (err) return <div className="container-x py-24"><h1 className="text-3xl">Vehicle not found</h1><Notice type="error">{err}</Notice><Link href="/cars" className="underline">Back to all cars</Link></div>;
  if (!v) return <div className="container-x py-24 text-neutral-500">Loading…</div>;

  const used = v.condition !== 'New';
  const basis = used ? v.price : v.onRoadPrice || v.price;
  const specs = Object.entries(v.specifications || {});
  return (
    <div className="container-x py-10">
      <Link href="/cars" className="text-sm text-neutral-500 hover:text-bone">← Back to results</Link>
      <div className="mt-6 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <Gallery images={v.images} title={vehicleName(v)} body={v.bodyType} />
        <div>
          <p className="tag">{v.condition} · Listing {v.listingId}{v.status !== 'Available' && <span className="text-neutral-500"> · {v.status}</span>}</p>
          <h1 className="mt-2 text-4xl">{vehicleName(v)}</h1>
          <p className="mb-6 text-neutral-500">{v.variant}</p>
          {v.status === 'Sold' && <Notice type="error">This vehicle has been sold. Test drives and offers are unavailable.</Notice>}
          {v.status === 'Reserved' && <Notice>This vehicle is currently reserved. Test drives are paused; you may still send an enquiry.</Notice>}
          <Row k="Manufacturing year" v={v.year} /><Row k="Body type" v={v.bodyType} /><Row k="Fuel" v={v.fuelType} /><Row k="Transmission" v={v.transmission} />
          {used && <><Row k="Kilometres driven" v={km(v.kmDriven)} /><Row k="Previous owners" v={v.owners} /><Row k="Inspection" v={v.inspectionStatus || 'Not provided'} /></>}
          <Row k="Engine" v={v.engine} /><Row k="Seating capacity" v={v.seats && `${v.seats} seats`} />
          {specs.filter(([k]) => !['Engine', 'Seating'].includes(k)).map(([k, x]) => <Row key={k} k={k} v={x} />)}
          {v.colours?.length > 0 && <Row k="Available colours" v={v.colours.join(', ')} />}
          <div className="mt-8">
            <Row k={used ? 'Listed price' : 'Ex-showroom price'} v={<b className="text-2xl font-normal">{inr(v.price)}</b>} />
            {!used && <Row k="Estimated on-road price (estimate)" v={inr(v.onRoadPrice || v.price)} />}
            <p className="mt-2 text-xs text-neutral-500">{used ? 'Listed price set by the dealership. Transfer, insurance and other ownership costs are extra and vary.' : 'On-road price is an estimate including typical RTO, insurance and other charges. Confirm the final figure with the dealership.'}</p>
          </div>
          {v.description && <p className="mt-6 text-sm text-neutral-600">{v.description}</p>}
        </div>
      </div>

      <section className="mt-20 border-t border-line pt-14">
        <h2 className="mb-8 text-3xl">EMI &amp; down-payment calculator</h2>
        <p className="mb-6 text-sm text-neutral-500">Calculated on the {used ? 'listed price' : 'estimated on-road price'} of {inr(basis)}.</p>
        <EmiCalculator price={basis} defaultRate={used ? 12 : 9.5} />
      </section>

      <section className="mt-20 grid gap-8 border-t border-line pt-14 md:grid-cols-2">
        {v.status === 'Available' ? <TestDriveForm vehicle={v} /> : <div className="bg-soft p-7"><h3 className="text-xl">Test drive</h3><p className="mt-2 text-sm text-neutral-500">Test drives are not available for a {v.status.toLowerCase()} vehicle.</p></div>}
        <InquiryForm vehicle={v} />
      </section>
    </div>
  );
}
