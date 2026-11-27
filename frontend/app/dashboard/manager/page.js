'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import Protected from '@/components/Protected';
import { api, errorText } from '@/lib/api';
import { date, inr, vehicleName } from '@/lib/format';
import { Notice, PageTitle, Tabs } from '@/components/ui';

const VSTATUS = ['Available', 'Reserved', 'Sold', 'Unpublished', 'Archived'];
const TSTATUS = ['Pending', 'Approved', 'Rescheduled', 'Rejected', 'Cancelled'];
const ISTATUS = ['New', 'In Progress', 'Responded', 'Accepted', 'Rejected', 'Closed'];
const Sel = ({ value, options, onChange }) => <select className="input !py-1" value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select>;

function RescheduleCell({ onGo }) {
  const [d, setD] = useState(''); const [t, setT] = useState('10:00');
  return <div className="mt-2 flex gap-1"><input type="date" className="input !py-1" value={d} onChange={(e) => setD(e.target.value)} aria-label="New date" /><input type="time" className="input !py-1" value={t} onChange={(e) => setT(e.target.value)} aria-label="New time" /><button className="btn btn-sm" disabled={!d} onClick={() => onGo(d, t)}>Move</button></div>;
}

function Dashboard() {
  const [tab, setTab] = useState('inventory');
  const [vehicles, setVehicles] = useState([]);
  const [tds, setTds] = useState([]);
  const [ens, setEns] = useState([]);
  const [msg, setMsg] = useState({ ok: '', err: '' });

  const load = useCallback(() => {
    api.get('/vehicles?all=true&limit=48&sort=newest').then((d) => setVehicles(d.data)).catch((e) => setMsg({ ok: '', err: errorText(e) }));
    api.get('/test-drives').then((d) => setTds(d.data)).catch(() => {});
    api.get('/inquiries').then((d) => setEns(d.data)).catch(() => {});
  }, []);
  useEffect(load, [load]);

  const act = async (fn, ok) => { setMsg({ ok: '', err: '' }); try { await fn(); setMsg({ ok, err: '' }); load(); } catch (x) { setMsg({ ok: '', err: errorText(x) }); } };
  const pending = tds.filter((t) => t.status === 'Pending').length;
  const fresh = ens.filter((i) => i.status === 'New').length;

  return (
    <div className="container-x py-12">
      <PageTitle sub="Manage inventory, test-drive requests and customer enquiries.">Sales dashboard</PageTitle>
      <Tabs value={tab} onChange={setTab} tabs={[['inventory', `Inventory (${vehicles.length})`], ['drives', `Test drives (${pending} pending)`], ['enquiries', `Enquiries (${fresh} new)`]]} />
      <Notice type="ok">{msg.ok}</Notice><Notice type="error">{msg.err}</Notice>

      {tab === 'inventory' && <>
        <Link href="/dashboard/manager/vehicles/new" className="btn btn-primary btn-sm mb-6">Add vehicle</Link>
        <div className="overflow-x-auto"><table className="w-full min-w-[720px]"><thead><tr><th className="th">ID</th><th className="th">Vehicle</th><th className="th">Type</th><th className="th">Price</th><th className="th">Status</th><th /></tr></thead><tbody>
          {vehicles.map((v) => <tr key={v._id}><td className="td">{v.listingId}</td><td className="td">{vehicleName(v)} <span className="text-neutral-500">{v.variant}</span></td><td className="td">{v.condition}</td><td className="td">{inr(v.price)}</td>
            <td className="td w-40"><Sel value={v.status} options={VSTATUS} onChange={(s) => act(() => api.patch(`/vehicles/${v._id}`, { status: s }), `${v.listingId} set to ${s}.`)} /></td>
            <td className="td whitespace-nowrap"><Link className="underline" href={`/dashboard/manager/vehicles/${v._id}`}>Edit</Link>{v.status !== 'Archived' && <button className="ml-4 underline" onClick={() => confirm('Remove this listing from the public site?') && act(() => api.del(`/vehicles/${v._id}`), 'Listing removed (archived).')}>Remove</button>}</td></tr>)}
        </tbody></table></div></>}

      {tab === 'drives' && <div className="overflow-x-auto"><table className="w-full min-w-[760px]"><thead><tr><th className="th">Ref</th><th className="th">Vehicle</th><th className="th">Customer</th><th className="th">Requested slot</th><th className="th">Status</th></tr></thead><tbody>
        {tds.length === 0 && <tr><td className="td" colSpan={5}>No requests yet.</td></tr>}
        {tds.map((t) => <tr key={t._id}><td className="td">{t.reference}</td><td className="td">{vehicleName(t.vehicle)}<br /><span className="text-xs text-neutral-500">{t.vehicle?.status}</span></td><td className="td">{t.name}<br /><span className="text-xs text-neutral-500">{t.phone} · {t.email}</span>{t.message && <span className="block text-xs">“{t.message}”</span>}</td><td className="td">{date(t.preferredDate)} {t.preferredTime}</td>
          <td className="td w-72"><Sel value={t.status} options={TSTATUS.filter((s) => s !== 'Rescheduled' || t.status === 'Rescheduled')} onChange={(s) => act(() => api.patch(`/test-drives/${t._id}/status`, { status: s }), `${t.reference} marked ${s}.`)} />
            {['Pending', 'Approved', 'Rescheduled'].includes(t.status) && <RescheduleCell onGo={(d, tm) => act(() => api.patch(`/test-drives/${t._id}/status`, { status: 'Rescheduled', preferredDate: d, preferredTime: tm }), `${t.reference} rescheduled.`)} />}</td></tr>)}
      </tbody></table></div>}

      {tab === 'enquiries' && <div className="overflow-x-auto"><table className="w-full min-w-[760px]"><thead><tr><th className="th">Ref</th><th className="th">Vehicle</th><th className="th">Customer</th><th className="th">Details</th><th className="th">Status / notes</th></tr></thead><tbody>
        {ens.length === 0 && <tr><td className="td" colSpan={5}>No enquiries yet.</td></tr>}
        {ens.map((i) => <tr key={i._id}><td className="td">{i.reference}</td><td className="td">{vehicleName(i.vehicle)}</td><td className="td">{i.name}<br /><span className="text-xs text-neutral-500">{i.phone} · {i.email}</span></td><td className="td"><b className="font-normal">{i.type}</b>{i.offerAmount ? ` · ${inr(i.offerAmount)}` : ''}<br /><span className="text-xs">{i.message}</span></td>
          <td className="td w-64"><Sel value={i.status} options={ISTATUS} onChange={(s) => act(() => api.patch(`/inquiries/${i._id}/status`, { status: s }), `${i.reference} marked ${s}.`)} />
            <input className="input mt-2 !py-1 text-xs" placeholder="Staff note (press Enter)" defaultValue={i.staffNotes || ''} onKeyDown={(e) => e.key === 'Enter' && act(() => api.patch(`/inquiries/${i._id}/status`, { staffNotes: e.target.value }), 'Note saved.')} /></td></tr>)}
      </tbody></table></div>}
    </div>
  );
}
export default function Page() { return <Protected roles={['manager']}><Dashboard /></Protected>; }
