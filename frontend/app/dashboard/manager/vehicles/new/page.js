'use client';
import Link from 'next/link';
import Protected from '@/components/Protected';
import VehicleForm from '@/components/VehicleForm';
import { PageTitle } from '@/components/ui';

export default function NewVehicle() {
  return <Protected roles={['manager', 'admin']}><div className="container-x py-12"><Link href="/dashboard/manager" className="text-sm text-neutral-500">← Dashboard</Link><div className="mt-4"><PageTitle>Add vehicle</PageTitle></div><VehicleForm /></div></Protected>;
}
