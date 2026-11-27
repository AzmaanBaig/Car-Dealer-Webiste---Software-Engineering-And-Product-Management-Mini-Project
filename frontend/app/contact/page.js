'use client';
import useMeta from '@/hooks/useMeta';
import { PageTitle } from '@/components/ui';

export default function Contact() {
  const s = useMeta()?.site;
  return (
    <div className="container-x py-12"><PageTitle sub="Demonstration contact details.">Contact</PageTitle>
      {s && <div className="grid gap-10 md:grid-cols-3 text-sm"><div><p className="tag">Showroom</p><p className="mt-2">{s.address}</p></div><div><p className="tag">Call or email</p><p className="mt-2">{s.phone}<br />{s.email}</p></div><div><p className="tag">Hours</p><p className="mt-2">{s.hours}</p></div></div>}
      {s?.about && <p className="mt-12 max-w-2xl text-neutral-600">{s.about}</p>}
    </div>
  );
}
