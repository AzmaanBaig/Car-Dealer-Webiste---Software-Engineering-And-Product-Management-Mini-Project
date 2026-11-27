'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import Protected from '@/components/Protected';
import { useAuth } from '@/components/AuthProvider';
import { api, errorText } from '@/lib/api';
import { date, inr, vehicleName } from '@/lib/format';
import { Notice, PageTitle } from '@/components/ui';

function Account() {
  const { user, setUser } = useAuth();
  const [bookings, setBookings] = useState(null);
  const [inquiries, setInquiries] = useState(null);
  const [f, setF] = useState({ name: user.name, phone: user.phone, currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState({ ok: '', err: '' });

  const load = useCallback(() => {
    api.get('/test-drives/my-bookings').then((d) => setBookings(d.data)).catch(() => setBookings([]));
    api.get('/inquiries/my-inquiries').then((d) => setInquiries(d.data)).catch(() => setInquiries([]));
  }, []);
  useEffect(load, [load]);

  const save = async (e) => {
    e.preventDefault(); setMsg({ ok: '', err: '' });
    try {
      const body = { name: f.name, phone: f.phone };
      if (f.newPassword) { body.currentPassword = f.currentPassword; body.newPassword = f.newPassword; }
      const d = await api.patch('/auth/me', body);
      setUser(d.user); setF({ ...f, currentPassword: '', newPassword: '' }); setMsg({ ok: 'Profile updated.', err: '' });
    } catch (x) { setMsg({ ok: '', err: errorText(x) }); }
  };
  const cancel = async (id) => { try { await api.patch(`/test-drives/${id}/cancel`); load(); } catch (x) { setMsg({ ok: '', err: errorText(x) }); } };

  return (
    <div className="container-x py-12">
      <PageTitle sub={`${user.email} · ${user.role}`}>{user.name}</PageTitle>
      <div className="grid gap-16 lg:grid-cols-[1fr_1.6fr]">
        <form onSubmit={save}>
          <h2 className="mb-2 text-2xl">Profile</h2>
          <label className="label" htmlFor="an">Name</label><input id="an" className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <label className="label" htmlFor="ap">Mobile</label><input id="ap" className="input" required pattern="[6-9][0-9]{9}" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
          <label className="label" htmlFor="ac">Current password (to change it)</label><input id="ac" type="password" className="input" value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} />
          <label className="label" htmlFor="aw">New password</label><input id="aw" type="password" minLength={8} className="input" value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} />
          <Notice type="ok">{msg.ok}</Notice><Notice type="error">{msg.err}</Notice>
          <button className="btn btn-primary mt-6">Save changes</button>
        </form>
        <div>
          <h2 className="mb-4 text-2xl">My test drives</h2>
          {bookings === null ? <p className="text-neutral-500">Loading…</p> : bookings.length === 0 ? <p className="text-sm text-neutral-500">No test-drive requests yet. <Link href="/cars" className="underline">Browse cars</Link></p> : (
            <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Ref</th><th className="th">Vehicle</th><th className="th">Slot</th><th className="th">Status</th><th /></tr></thead><tbody>
              {bookings.map((b) => <tr key={b._id}><td className="td">{b.reference}</td><td className="td">{vehicleName(b.vehicle)}</td><td className="td">{date(b.preferredDate)} {b.preferredTime}</td><td className="td">{b.status}{b.status === 'Pending' && <span className="block text-xs text-neutral-500">Awaiting approval</span>}{b.staffNotes && <span className="block text-xs text-neutral-500">{b.staffNotes}</span>}</td><td className="td">{['Pending', 'Approved', 'Rescheduled'].includes(b.status) && <button className="text-xs underline" onClick={() => cancel(b._id)}>Cancel</button>}</td></tr>)}
            </tbody></table></div>)}
          <h2 className="mb-4 mt-12 text-2xl">My enquiries and offers</h2>
          {inquiries === null ? <p className="text-neutral-500">Loading…</p> : inquiries.length === 0 ? <p className="text-sm text-neutral-500">No enquiries yet.</p> : (
            <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Ref</th><th className="th">Vehicle</th><th className="th">Type</th><th className="th">Status</th></tr></thead><tbody>
              {inquiries.map((i) => <tr key={i._id}><td className="td">{i.reference}</td><td className="td">{vehicleName(i.vehicle)}</td><td className="td">{i.type}{i.offerAmount ? ` · ${inr(i.offerAmount)}` : ''}</td><td className="td">{i.status}</td></tr>)}
            </tbody></table></div>)}
        </div>
      </div>
    </div>
  );
}
export default function Page() { return <Protected><Account /></Protected>; }
