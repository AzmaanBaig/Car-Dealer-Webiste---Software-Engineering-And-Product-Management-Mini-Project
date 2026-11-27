'use client';
import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { api, errorText } from '@/lib/api';
import { useAuth } from './AuthProvider';
import useMeta from '@/hooks/useMeta';
import { Notice } from './ui';

const tomorrow = () => new Date(Date.now() + 864e5 + 5.5 * 3600e3).toISOString().slice(0, 10);

function LoginPrompt({ what }) {
  const path = usePathname();
  return <div className="bg-soft p-7"><h3 className="mb-2 text-xl">{what}</h3><p className="text-sm text-neutral-500">Please sign in so we can track your request.</p><Link className="btn btn-primary mt-5" href={`/login?next=${encodeURIComponent(path)}`}>Login or register</Link></div>;
}

function useForm(vehicle, endpoint, extra) {
  const { user } = useAuth();
  const [f, setF] = useState({});
  const [res, setRes] = useState({ ok: '', error: '', busy: false });
  const val = (k, d = '') => f[k] ?? (k === 'name' ? user?.name : k === 'email' ? user?.email : k === 'phone' ? user?.phone : undefined) ?? d;
  const submit = async (e) => {
    e.preventDefault();
    setRes({ ok: '', error: '', busy: true });
    try {
      const body = { vehicle: vehicle._id, name: val('name'), email: val('email'), phone: val('phone'), message: val('message'), ...extra(val) };
      const d = await api.post(endpoint, body);
      setRes({ ok: `${d.message} Reference: ${(d.testDrive || d.inquiry).reference}`, error: '', busy: false });
    } catch (err) {
      setRes({ ok: '', error: errorText(err), busy: false }); // never show success unless the server confirmed
    }
  };
  return { user, val, set: (k, v) => setF((s) => ({ ...s, [k]: v })), res, submit };
}

const Contact = ({ val, set }) => (
  <>
    <label className="label" htmlFor="n">Name</label><input id="n" required className="input" value={val('name')} onChange={(e) => set('name', e.target.value)} />
    <label className="label" htmlFor="e">Email</label><input id="e" type="email" required className="input" value={val('email')} onChange={(e) => set('email', e.target.value)} />
    <label className="label" htmlFor="p">Mobile (10 digits)</label><input id="p" required inputMode="numeric" pattern="[6-9][0-9]{9}" className="input" value={val('phone')} onChange={(e) => set('phone', e.target.value)} />
  </>
);

export function TestDriveForm({ vehicle }) {
  const meta = useMeta();
  const form = useForm(vehicle, '/test-drives', (val) => ({ preferredDate: val('date'), preferredTime: val('time', meta?.bookingRules.slots[0] || '10:00') }));
  if (!form.user) return <LoginPrompt what="Schedule a test drive" />;
  const { val, set, res } = form;
  return (
    <form onSubmit={form.submit} className="bg-soft p-7">
      <h3 className="text-xl">Schedule a test drive</h3>
      <p className="text-sm text-neutral-500">{vehicle.manufacturer?.name} {vehicle.model} {vehicle.variant}</p>
      <Contact val={val} set={set} />
      <label className="label" htmlFor="d">Preferred date</label><input id="d" type="date" required min={tomorrow()} className="input" value={val('date')} onChange={(e) => set('date', e.target.value)} />
      <label className="label" htmlFor="t">Preferred time</label>
      <select id="t" className="input" value={val('time', meta?.bookingRules.slots[0] || '10:00')} onChange={(e) => set('time', e.target.value)}>{(meta?.bookingRules.slots || ['10:00']).map((s) => <option key={s}>{s}</option>)}</select>
      <label className="label" htmlFor="m">Message (optional)</label><textarea id="m" rows={2} maxLength={1000} className="input" value={val('message')} onChange={(e) => set('message', e.target.value)} />
      <p className="mt-4 text-xs text-neutral-500">Your request is not confirmed until the dealership approves it. Closed on Sundays.</p>
      <button className="btn btn-primary mt-4" disabled={res.busy}>{res.busy ? 'Sending…' : 'Request test drive'}</button>
      <Notice type="ok">{res.ok}</Notice><Notice type="error">{res.error}</Notice>
    </form>
  );
}

export function InquiryForm({ vehicle }) {
  const meta = useMeta();
  const sold = vehicle.status === 'Sold';
  const form = useForm(vehicle, '/inquiries', (val) => ({ type: val('type', 'General Enquiry'), offerAmount: val('offer') || undefined }));
  if (!form.user) return <LoginPrompt what="Enquire or make an offer" />;
  const { val, set, res } = form;
  const types = (meta?.options.inquiryTypes || ['General Enquiry', 'Price Offer']).filter((t) => !(sold && t === 'Price Offer'));
  return (
    <form onSubmit={form.submit} className="bg-soft p-7">
      <h3 className="text-xl">Enquire or make an offer</h3>
      {sold && <Notice>This vehicle has been sold. Offers are no longer accepted.</Notice>}
      <Contact val={val} set={set} />
      <label className="label" htmlFor="it">Enquiry type</label>
      <select id="it" className="input" value={val('type', 'General Enquiry')} onChange={(e) => set('type', e.target.value)}>{types.map((t) => <option key={t}>{t}</option>)}</select>
      {!sold && <><label className="label" htmlFor="o">Offer amount in ₹ (optional)</label><input id="o" type="number" min="1" className="input" value={val('offer')} onChange={(e) => set('offer', e.target.value)} /></>}
      <label className="label" htmlFor="im">Message</label><textarea id="im" rows={3} required maxLength={2000} className="input" value={val('message')} onChange={(e) => set('message', e.target.value)} />
      <button className="btn btn-primary mt-5" disabled={res.busy}>{res.busy ? 'Sending…' : 'Send enquiry'}</button>
      <Notice type="ok">{res.ok}</Notice><Notice type="error">{res.error}</Notice>
    </form>
  );
}
