'use client';
import { useParams } from 'next/navigation';

const DOCS = {
  terms: ['Terms and conditions', 'This is a demonstration website. Listings, prices and availability are illustrative. A test-drive request is not confirmed until approved by the dealership, and no purchase or payment can be made online. EMI figures are estimates only.'],
  privacy: ['Privacy policy', 'We store the contact details you submit (name, email, phone) only to handle your test-drive requests and enquiries. Access is limited to authorised dealership staff. Replace this text with the dealership’s real policy before going live.'],
};
export default function Legal() {
  const { doc } = useParams();
  const [t, body] = DOCS[doc] || ['Not found', 'This page does not exist.'];
  return <div className="container-x max-w-2xl py-16"><h1 className="mb-6 text-4xl">{t}</h1><p className="text-neutral-600">{body}</p></div>;
}
