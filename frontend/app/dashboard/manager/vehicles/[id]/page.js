'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Protected from '@/components/Protected';
import VehicleForm from '@/components/VehicleForm';
import { PageTitle } from '@/components/ui';

export default function EditVehicle() {
  const { id } = useParams();
  return <Protected roles={['manager', 'admin']}><div className="container-x py-12"><Link href="/dashboard/manager" className="text-sm text-neutral-500">← Dashboard</Link><div className="mt-4"><PageTitle>Edit vehicle</PageTitle></div><VehicleForm id={id} /></div></Protected>;
}
