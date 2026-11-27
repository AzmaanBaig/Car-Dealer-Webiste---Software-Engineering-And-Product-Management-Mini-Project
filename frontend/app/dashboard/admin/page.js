'use client';
import { useCallback, useEffect, useState } from 'react';
import Protected from '@/components/Protected';
import { useAuth } from '@/components/AuthProvider';
import { api, errorText } from '@/lib/api';
import { resetMeta } from '@/hooks/useMeta';
import { inr, vehicleName } from '@/lib/format';
import { Notice, PageTitle, Tabs } from '@/components/ui';

const Stat = ({ k, v }) => <div className="border border-line p-5"><p className="text-3xl">{v ?? 0}</p><p className="text-xs uppercase tracking-[.1em] text-neutral-500">{k}</p></div>;
const sum = (o = {}) => Object.values(o).reduce((a, b) => a + b, 0);

function Admin() {
  const { user: me } = useAuth();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [cat, setCat] = useState({ manufacturers: [], categories: [] });
  const [vehicles, setVehicles] = useState([]);
  const [logs, setLogs] = useState([]);
  const [site, setSite] = useState(null);
  const [nu, setNu] = useState({ name: '', email: '', phone: '', password: '', role: 'manager' });
  const [nm, setNm] = useState({ name: '', country: '' });
  const [nc, setNc] = useState('');
  const [msg, setMsg] = useState({ ok: '', err: '' });

  const load = useCallback(() => {
    api.get('/admin/dashboard').then(setStats).catch((e) => setMsg({ ok: '', err: errorText(e) }));
    api.get('/admin/users').then((d) => setUsers(d.data)).catch(() => {});
    api.get('/admin/catalogue').then(setCat).catch(() => {});
    api.get('/vehicles?all=true&limit=48').then((d) => setVehicles(d.data)).catch(() => {});
    api.get('/admin/audit-logs').then((d) => setLogs(d.data)).catch(() => {});
    api.get('/meta').then((d) => setSite(d.site)).catch(() => {});
  }, []);
  useEffect(load, [load]);

  const act = async (fn, ok) => { setMsg({ ok: '', err: '' }); try { await fn(); resetMeta(); setMsg({ ok, err: '' }); load(); } catch (x) { setMsg({ ok: '', err: errorText(x) }); } };

  return (
    <div className="container-x py-12">
      <PageTitle sub="Manage users, roles, catalogue data and website content.">Administrator dashboard</PageTitle>
      <Tabs value={tab} onChange={setTab} tabs={[['overview', 'Overview'], ['users', 'Users & roles'], ['catalogue', 'Manufacturers & categories'], ['site', 'Website content'], ['inventory', 'Inventory'], ['audit', 'Audit log']]} />
      <Notice type="ok">{msg.ok}</Notice><Notice type="error">{msg.err}</Notice>

      {tab === 'overview' && stats && <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat k="Users" v={sum(stats.users)} /><Stat k="Sales managers" v={stats.users.manager} /><Stat k="Vehicles" v={sum(stats.vehiclesByStatus)} /><Stat k="Available" v={stats.vehiclesByStatus.Available} />
        <Stat k="Sold" v={stats.vehiclesByStatus.Sold} /><Stat k="Test drives" v={sum(stats.testDrives)} /><Stat k="Pending test drives" v={stats.testDrives.Pending} /><Stat k="New enquiries" v={stats.inquiries.New} /></div>}

      {tab === 'users' && <>
        <form className="mb-10 grid gap-x-5 sm:grid-cols-5" onSubmit={(e) => { e.preventDefault(); act(async () => { await api.post('/admin/users', nu); setNu({ ...nu, name: '', email: '', phone: '', password: '' }); }, 'Account created.'); }}>
          {['name', 'email', 'phone', 'password'].map((k) => <div key={k}><label className="label" htmlFor={'nu' + k}>{k}</label><input id={'nu' + k} required type={k === 'password' ? 'password' : 'text'} className="input" value={nu[k]} onChange={(e) => setNu({ ...nu, [k]: e.target.value })} /></div>)}
          <div><label className="label" htmlFor="nur">role</label><select id="nur" className="input" value={nu.role} onChange={(e) => setNu({ ...nu, role: e.target.value })}><option>customer</option><option>manager</option><option>admin</option></select></div>
          <button className="btn btn-primary btn-sm mt-4 sm:col-span-5 sm:w-fit">Create account</button>
        </form>
        <div className="overflow-x-auto"><table className="w-full min-w-[640px]"><thead><tr><th className="th">Name</th><th className="th">Email</th><th className="th">Role</th><th className="th">Account</th></tr></thead><tbody>
          {users.map((u) => { const self = u._id === me._id; return <tr key={u._id}><td className="td">{u.name}</td><td className="td">{u.email}</td>
            <td className="td w-40"><select disabled={self} className="input !py-1" value={u.role} onChange={(e) => act(() => api.patch(`/admin/users/${u._id}`, { role: e.target.value }), 'Role updated.')}><option>customer</option><option>manager</option><option>admin</option></select></td>
            <td className="td"><button disabled={self} className="underline disabled:no-underline disabled:opacity-40" onClick={() => act(() => api.patch(`/admin/users/${u._id}`, { isActive: !u.isActive }), u.isActive ? 'Account deactivated.' : 'Account reactivated.')}>{u.isActive ? 'Deactivate' : 'Reactivate'}</button>{!u.isActive && <span className="ml-2 text-xs text-accent">Deactivated</span>}</td></tr>; })}
        </tbody></table></div></>}

      {tab === 'catalogue' && <div className="grid gap-14 md:grid-cols-2">
        <div><h2 className="mb-3 text-2xl">Manufacturers</h2>
          <form className="mb-5 flex gap-3" onSubmit={(e) => { e.preventDefault(); act(async () => { await api.post('/admin/manufacturers', nm); setNm({ name: '', country: '' }); }, 'Manufacturer added.'); }}>
            <input required placeholder="Name" aria-label="Manufacturer name" className="input" value={nm.name} onChange={(e) => setNm({ ...nm, name: e.target.value })} /><input placeholder="Country" aria-label="Country" className="input" value={nm.country} onChange={(e) => setNm({ ...nm, country: e.target.value })} /><button className="btn btn-sm">Add</button></form>
          {cat.manufacturers.map((m) => <div key={m._id} className="flex items-center justify-between border-t border-line py-2 text-sm"><span className={m.isActive ? '' : 'text-neutral-400 line-through'}>{m.name}</span>
            <span className="space-x-4"><button className="underline" onClick={() => act(() => api.patch(`/admin/manufacturers/${m._id}`, { isActive: !m.isActive }), 'Updated.')}>{m.isActive ? 'Deactivate' : 'Activate'}</button><button className="underline" onClick={() => confirm(`Delete ${m.name}?`) && act(() => api.del(`/admin/manufacturers/${m._id}`), 'Deleted.')}>Delete</button></span></div>)}</div>
        <div><h2 className="mb-3 text-2xl">Categories</h2>
          <form className="mb-5 flex gap-3" onSubmit={(e) => { e.preventDefault(); act(async () => { await api.post('/admin/categories', { name: nc }); setNc(''); }, 'Category added.'); }}>
            <input required placeholder="Category name" aria-label="Category name" className="input" value={nc} onChange={(e) => setNc(e.target.value)} /><button className="btn btn-sm">Add</button></form>
          {cat.categories.map((c) => <div key={c._id} className="flex items-center justify-between border-t border-line py-2 text-sm"><span className={c.isActive ? '' : 'text-neutral-400 line-through'}>{c.name}</span>
            <span className="space-x-4"><button className="underline" onClick={() => act(() => api.patch(`/admin/categories/${c._id}`, { isActive: !c.isActive }), 'Updated.')}>{c.isActive ? 'Deactivate' : 'Activate'}</button><button className="underline" onClick={() => confirm(`Delete ${c.name}?`) && act(() => api.del(`/admin/categories/${c._id}`), 'Deleted.')}>Delete</button></span></div>)}</div></div>}

      {tab === 'site' && site && <form className="max-w-xl" onSubmit={(e) => { e.preventDefault(); act(() => api.put('/admin/site', site), 'Website content saved.'); }}>
        {[['dealershipName', 'Dealership name'], ['tagline', 'Homepage headline'], ['address', 'Address'], ['phone', 'Phone'], ['email', 'Email'], ['hours', 'Opening hours']].map(([k, l]) => <div key={k}><label className="label" htmlFor={'s' + k}>{l}</label><input id={'s' + k} className="input" value={site[k] || ''} onChange={(e) => setSite({ ...site, [k]: e.target.value })} /></div>)}
        <label className="label" htmlFor="sab">About text</label><textarea id="sab" rows={4} className="input" value={site.about || ''} onChange={(e) => setSite({ ...site, about: e.target.value })} />
        <button className="btn btn-primary mt-6">Save</button></form>}

      {tab === 'inventory' && <div className="overflow-x-auto"><table className="w-full min-w-[600px]"><thead><tr><th className="th">ID</th><th className="th">Vehicle</th><th className="th">Condition</th><th className="th">Price</th><th className="th">Status</th></tr></thead><tbody>
        {vehicles.map((v) => <tr key={v._id}><td className="td">{v.listingId}</td><td className="td">{vehicleName(v)} {v.variant}</td><td className="td">{v.condition}</td><td className="td">{inr(v.price)}</td><td className="td">{v.status}</td></tr>)}</tbody></table>
        <p className="mt-4 text-xs text-neutral-500">Inventory is edited by Sales Managers. Administrators have read-only oversight here.</p></div>}

      {tab === 'audit' && <div className="overflow-x-auto"><table className="w-full min-w-[600px]"><thead><tr><th className="th">When</th><th className="th">User</th><th className="th">Action</th><th className="th">Summary</th></tr></thead><tbody>
        {logs.map((l) => <tr key={l._id}><td className="td whitespace-nowrap">{new Date(l.createdAt).toLocaleString('en-IN')}</td><td className="td">{l.user?.email || '—'}</td><td className="td">{l.action}</td><td className="td">{l.summary}</td></tr>)}</tbody></table></div>}
    </div>
  );
}
export default function Page() { return <Protected roles={['admin']}><Admin /></Protected>; }
