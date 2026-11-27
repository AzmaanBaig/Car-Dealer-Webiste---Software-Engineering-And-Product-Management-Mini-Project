'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, errorText } from '@/lib/api';
import useMeta from '@/hooks/useMeta';
import VehicleImage from './VehicleImage';
import { Notice, Select } from './ui';

const EMPTY = { manufacturer: '', model: '', variant: '', year: new Date().getFullYear(), condition: 'New', bodyType: '', price: '', onRoadPrice: '', fuelType: 'Petrol', transmission: 'Manual', kmDriven: 0, owners: 0, seats: 5, engine: '', colours: '', inspectionStatus: '', description: '', status: 'Unpublished' };

// Create / edit a listing, then upload photographs. Publishing needs at least one image (enforced by the API).
export default function VehicleForm({ id }) {
  const meta = useMeta();
  const router = useRouter();
  const fileRef = useRef(null);
  const [f, setF] = useState(EMPTY);
  const [images, setImages] = useState([]);
  const [msg, setMsg] = useState({ ok: '', err: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(`/vehicles/${id}`).then(({ vehicle: v }) => {
      setF({ ...EMPTY, ...v, manufacturer: v.manufacturer._id, colours: (v.colours || []).join(', '), onRoadPrice: v.onRoadPrice || '', inspectionStatus: v.inspectionStatus || '', description: v.description || '', engine: v.engine || '' });
      setImages(v.images || []);
    }).catch((e) => setMsg({ ok: '', err: errorText(e) }));
  }, [id]);

  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const payload = () => {
    const b = { ...f, price: +f.price, year: +f.year, kmDriven: +f.kmDriven || 0, owners: +f.owners || 0, seats: +f.seats || undefined, colours: String(f.colours).split(',').map((s) => s.trim()).filter(Boolean) };
    if (f.condition !== 'New' || !f.onRoadPrice) delete b.onRoadPrice; else b.onRoadPrice = +f.onRoadPrice;
    ['_id', 'images', 'listingId', 'createdAt', 'updatedAt', '__v', 'createdBy', 'updatedBy', 'specifications'].forEach((k) => delete b[k]);
    return b;
  };
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setMsg({ ok: '', err: '' });
    try {
      if (id) { await api.put(`/vehicles/${id}`, payload()); setMsg({ ok: 'Saved.', err: '' }); }
      else { const d = await api.post('/vehicles', payload()); router.replace(`/dashboard/manager/vehicles/${d.vehicle._id}`); }
    } catch (x) { setMsg({ ok: '', err: errorText(x) }); }
    setBusy(false);
  };
  const upload = async () => {
    const files = fileRef.current.files;
    if (!files.length) return;
    const fd = new FormData();
    [...files].forEach((x) => fd.append('images', x));
    try { const d = await api.upload(`/vehicles/${id}/images`, fd); setImages(d.vehicle.images); fileRef.current.value = ''; setMsg({ ok: 'Photographs uploaded.', err: '' }); }
    catch (x) { setMsg({ ok: '', err: errorText(x) }); }
  };
  const removeImage = async (imgId) => {
    try { const d = await api.del(`/vehicles/${id}/images/${imgId}`); setImages(d.vehicle.images); } catch (x) { setMsg({ ok: '', err: errorText(x) }); }
  };

  const m = meta?.manufacturers || [];
  const num = (k, label, extra = {}) => <div><label className="label" htmlFor={k}>{label}</label><input id={k} type="number" className="input" value={f[k]} onChange={on(k)} {...extra} /></div>;
  return (
    <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
      <form onSubmit={save}>
        <div className="grid gap-x-6 sm:grid-cols-2">
          <div><label className="label">Manufacturer</label><Select value={f.manufacturer} onChange={(v) => setF({ ...f, manufacturer: v })} options={[['', 'Select…'], ...m.map((x) => [x._id, x.name])]} /></div>
          <div><label className="label" htmlFor="model">Model</label><input id="model" required className="input" value={f.model} onChange={on('model')} /></div>
          <div><label className="label" htmlFor="variant">Variant</label><input id="variant" className="input" value={f.variant} onChange={on('variant')} /></div>
          {num('year', 'Manufacturing year', { min: 1990, required: true })}
          <div><label className="label">Condition</label><Select value={f.condition} onChange={(v) => setF({ ...f, condition: v })} options={['New', 'Pre-Owned']} /></div>
          <div><label className="label">Body type</label><Select value={f.bodyType} onChange={(v) => setF({ ...f, bodyType: v })} options={[['', 'Select…'], ...(meta?.categories || []).map((c) => c.name)]} /></div>
          {num('price', f.condition === 'New' ? 'Ex-showroom price (₹)' : 'Listed price (₹)', { min: 1, required: true })}
          {f.condition === 'New' && num('onRoadPrice', 'On-road price (₹, blank = auto estimate)', { min: 0 })}
          <div><label className="label">Fuel</label><Select value={f.fuelType} onChange={(v) => setF({ ...f, fuelType: v })} options={meta?.options.fuels || ['Petrol']} /></div>
          <div><label className="label">Transmission</label><Select value={f.transmission} onChange={(v) => setF({ ...f, transmission: v })} options={meta?.options.transmissions || ['Manual']} /></div>
          {f.condition !== 'New' && <>{num('kmDriven', 'Kilometres driven', { min: 0 })}{num('owners', 'Previous owners', { min: 0 })}<div className="sm:col-span-2"><label className="label" htmlFor="insp">Inspection status (leave blank if none)</label><input id="insp" className="input" value={f.inspectionStatus} onChange={on('inspectionStatus')} /></div></>}
          {num('seats', 'Seats', { min: 1, max: 12 })}
          <div><label className="label" htmlFor="engine">Engine</label><input id="engine" className="input" value={f.engine} onChange={on('engine')} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="colours">Colours (comma separated)</label><input id="colours" className="input" value={f.colours} onChange={on('colours')} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="desc">Description</label><textarea id="desc" rows={3} className="input" value={f.description} onChange={on('description')} /></div>
          <div><label className="label">Status</label><Select value={f.status} onChange={(v) => setF({ ...f, status: v })} options={['Available', 'Reserved', 'Sold', 'Unpublished', 'Archived']} /></div>
        </div>
        <Notice type="ok">{msg.ok}</Notice><Notice type="error">{msg.err}</Notice>
        <button className="btn btn-primary mt-6" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Create listing'}</button>
      </form>
      <div>
        <h2 className="mb-2 text-2xl">Photographs</h2>
        {!id ? <p className="text-sm text-neutral-500">Create the listing first, then upload photographs. A listing must have at least one photograph before it can be published.</p> : (
          <>
            <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp" className="text-sm" aria-label="Choose photographs" />
            <button className="btn btn-sm mt-3 block" onClick={upload}>Upload selected</button>
            <p className="mt-2 text-xs text-neutral-500">JPEG, PNG or WebP, up to 5 MB each, 10 at a time.</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {images.map((im) => <div key={im._id}><VehicleImage src={im.url} alt={im.alt} className="aspect-[16/10] w-full" /><button className="mt-1 text-xs underline" onClick={() => removeImage(im._id)}>Remove</button></div>)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
